import {
  expandRange,
  expandRangeMatrix,
  numberToColumn,
  parseCellCoords,
  parseNumericText,
  resolveFunctionName,
  stripAccentsUpper,
  type CanonicalFunctionName,
} from "./normalize";
import type { ASTNode } from "./parser";
import { ExcelEvalError, type ExcelScalar } from "./types";

export interface EvalContext {
  evalScalarNode: (node: ASTNode) => ExcelScalar;
  evalCellAddress: (address: string) => ExcelScalar;
}

export function formatEngineNumber(value: number): string {
  const normalized = Object.is(value, -0) ? 0 : Number(value.toPrecision(12));
  return String(normalized);
}

export function scalarToText(value: ExcelScalar): string {
  if (value === null) {
    return "";
  }
  if (typeof value === "number") {
    return formatEngineNumber(value);
  }
  if (typeof value === "boolean") {
    return value ? "VERDADEIRO" : "FALSO";
  }
  return value;
}

export function scalarToNumber(value: ExcelScalar): number {
  if (value === null) {
    return 0;
  }
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }
  const trimmed = value.trim();
  if (trimmed === "") {
    return 0;
  }
  // Aceita representação numérica textual simples (inclusive decimal com vírgula)
  const parsed = parseNumericText(trimmed);
  if (parsed !== null) {
    return parsed;
  }
  throw new ExcelEvalError(
    "#VALOR!",
    `Não foi possível usar o texto "${value}" como número nesta operação matemática.`,
  );
}

export function scalarToBoolean(value: ExcelScalar): boolean {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "number") {
    return value !== 0;
  }
  if (value === null || value.trim() === "") {
    return false;
  }
  const upper = stripAccentsUpper(value.trim());
  if (upper === "VERDADEIRO" || upper === "TRUE") {
    return true;
  }
  if (upper === "FALSO" || upper === "FALSE") {
    return false;
  }
  throw new ExcelEvalError(
    "#VALOR!",
    `A condição precisa resultar em verdadeiro ou falso (recebeu "${value}").`,
  );
}

export function scalarsEqual(a: ExcelScalar, b: ExcelScalar): boolean {
  if (a === null && b === null) {
    return true;
  }
  if (a === null || b === null) {
    return (a ?? "") === (b ?? "");
  }
  if (typeof a === "number" && typeof b === "number") {
    return Math.abs(a - b) < 1e-12;
  }
  if (typeof a === "string" && typeof b === "string") {
    return a.trim().toLowerCase() === b.trim().toLowerCase();
  }
  if (typeof a === "boolean" && typeof b === "boolean") {
    return a === b;
  }
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

export function compareScalars(a: ExcelScalar, b: ExcelScalar): number {
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  if (typeof a === "string" && typeof b === "string") {
    return a.toLowerCase().localeCompare(b.toLowerCase(), "pt-BR");
  }
  if (typeof a === "boolean" && typeof b === "boolean") {
    return Number(a) - Number(b);
  }
  const aVal = a === null ? 0 : a;
  const bVal = b === null ? 0 : b;
  if (typeof aVal === "number" && typeof bVal === "number") {
    return aVal - bVal;
  }
  return String(aVal).localeCompare(String(bVal), "pt-BR");
}

function collectRangeScalars(
  node: Extract<ASTNode, { type: "range" }>,
  ctx: EvalContext,
): ExcelScalar[] {
  const addresses = expandRange(node.start, node.end);
  return addresses.map((addr) => ctx.evalCellAddress(addr));
}

function collectNumericArgs(args: ASTNode[], ctx: EvalContext): number[] {
  const numbers: number[] = [];

  for (const arg of args) {
    if (arg.type === "range") {
      const cells = collectRangeScalars(arg, ctx);
      for (const cellVal of cells) {
        if (typeof cellVal === "number") {
          numbers.push(cellVal);
        }
      }
      continue;
    }

    if (arg.type === "cell") {
      const cellVal = ctx.evalCellAddress(arg.address);
      if (typeof cellVal === "number") {
        numbers.push(cellVal);
      }
      continue;
    }

    const scalar = ctx.evalScalarNode(arg);
    if (scalar !== null) {
      numbers.push(scalarToNumber(scalar));
    }
  }

  return numbers;
}

function matchesCriteria(value: ExcelScalar, criteria: ExcelScalar): boolean {
  if (criteria === null || criteria === "") {
    return value === null || value === "";
  }

  if (typeof criteria === "number") {
    return typeof value === "number"
      ? Math.abs(value - criteria) < 1e-12
      : false;
  }

  if (typeof criteria === "boolean") {
    return typeof value === "boolean" && value === criteria;
  }

  const criteriaStr = criteria.trim();
  const opMatch = /^(>=|<=|<>|>|<|=)(.*)$/.exec(criteriaStr);

  if (opMatch) {
    const op = opMatch[1]!;
    const rhsRaw = opMatch[2]!.trim();
    const rhsAsNum = parseNumericText(rhsRaw);

    if (rhsAsNum !== null && typeof value === "number") {
      switch (op) {
        case ">":
          return value > rhsAsNum;
        case ">=":
          return value >= rhsAsNum;
        case "<":
          return value < rhsAsNum;
        case "<=":
          return value <= rhsAsNum;
        case "<>":
          return Math.abs(value - rhsAsNum) >= 1e-12;
        case "=":
          return Math.abs(value - rhsAsNum) < 1e-12;
      }
    }

    if (rhsAsNum !== null && typeof value !== "number") {
      return op === "<>";
    }

    const lhsText = scalarToText(value).toLowerCase();
    const rhsText = rhsRaw.toLowerCase();
    if (op === "=") {
      return lhsText === rhsText;
    }
    if (op === "<>") {
      return lhsText !== rhsText;
    }
    return false;
  }

  if (typeof value === "number") {
    const parsed = parseNumericText(criteriaStr);
    if (parsed !== null) {
      return Math.abs(value - parsed) < 1e-12;
    }
  }

  return scalarToText(value).toLowerCase() === criteriaStr.toLowerCase();
}

function getRangeAddressesForCriteria(
  node: ASTNode,
  funcName: string,
): { start: string; end: string; matrix: string[][] } {
  if (node.type === "range") {
    return {
      start: node.start,
      end: node.end,
      matrix: expandRangeMatrix(node.start, node.end),
    };
  }
  if (node.type === "cell") {
    return {
      start: node.address,
      end: node.address,
      matrix: [[node.address]],
    };
  }
  throw new ExcelEvalError(
    "#VALOR!",
    `A função ${funcName} espera um intervalo de células (ex.: A2:A5) nesse argumento.`,
  );
}

function assertMinArgs(
  args: ASTNode[],
  min: number,
  max: number | null,
  rawName: string,
): void {
  if (args.length < min || (max !== null && args.length > max)) {
    throw new ExcelEvalError(
      "#VALOR!",
      `Quantidade de argumentos inválida na função ${rawName.toUpperCase()}.`,
    );
  }
}

export function evaluateFunctionCall(
  rawName: string,
  args: ASTNode[],
  ctx: EvalContext,
): { canonical: CanonicalFunctionName; value: ExcelScalar } {
  const canonical = resolveFunctionName(rawName);

  switch (canonical) {
    case "SUM": {
      assertMinArgs(args, 1, null, rawName);
      const nums = collectNumericArgs(args, ctx);
      const sum = nums.reduce((acc, n) => acc + n, 0);
      return { canonical, value: sum };
    }

    case "AVERAGE": {
      assertMinArgs(args, 1, null, rawName);
      const nums = collectNumericArgs(args, ctx);
      if (nums.length === 0) {
        throw new ExcelEvalError(
          "#DIV/0!",
          "Não foi possível calcular a média porque nenhuma célula do intervalo contém números.",
        );
      }
      const sum = nums.reduce((acc, n) => acc + n, 0);
      return { canonical, value: sum / nums.length };
    }

    case "MAX": {
      assertMinArgs(args, 1, null, rawName);
      const nums = collectNumericArgs(args, ctx);
      return {
        canonical,
        value: nums.length === 0 ? 0 : Math.max(...nums),
      };
    }

    case "MIN": {
      assertMinArgs(args, 1, null, rawName);
      const nums = collectNumericArgs(args, ctx);
      return {
        canonical,
        value: nums.length === 0 ? 0 : Math.min(...nums),
      };
    }

    case "COUNT": {
      assertMinArgs(args, 1, null, rawName);
      const nums = collectNumericArgs(args, ctx);
      return { canonical, value: nums.length };
    }

    case "COUNTA": {
      assertMinArgs(args, 1, null, rawName);
      let count = 0;
      for (const arg of args) {
        if (arg.type === "range") {
          const vals = collectRangeScalars(arg, ctx);
          for (const val of vals) {
            if (val !== null && val !== "") {
              count++;
            }
          }
        } else if (arg.type === "cell") {
          const val = ctx.evalCellAddress(arg.address);
          if (val !== null && val !== "") {
            count++;
          }
        } else {
          const val = ctx.evalScalarNode(arg);
          if (val !== null && val !== "") {
            count++;
          }
        }
      }
      return { canonical, value: count };
    }

    case "IF": {
      assertMinArgs(args, 2, 3, rawName);
      const condition = scalarToBoolean(ctx.evalScalarNode(args[0]!));
      if (condition) {
        return { canonical, value: ctx.evalScalarNode(args[1]!) };
      }
      if (args[2]) {
        return { canonical, value: ctx.evalScalarNode(args[2]) };
      }
      return { canonical, value: false };
    }

    case "COUNTIF": {
      assertMinArgs(args, 2, 2, rawName);
      const rangeInfo = getRangeAddressesForCriteria(args[0]!, rawName);
      const criteria = ctx.evalScalarNode(args[1]!);
      let count = 0;

      for (const row of rangeInfo.matrix) {
        for (const addr of row) {
          const val = ctx.evalCellAddress(addr);
          if (matchesCriteria(val, criteria)) {
            count++;
          }
        }
      }

      return { canonical, value: count };
    }

    case "SUMIF": {
      assertMinArgs(args, 2, 3, rawName);
      const criteriaRange = getRangeAddressesForCriteria(args[0]!, rawName);
      const criteria = ctx.evalScalarNode(args[1]!);
      const sumOrigin = args[2]
        ? parseCellCoords(
            getRangeAddressesForCriteria(args[2], rawName).matrix[0]![0]!,
          )
        : null;

      let total = 0;
      const baseCoords = parseCellCoords(criteriaRange.matrix[0]![0]!);

      for (let r = 0; r < criteriaRange.matrix.length; r++) {
        const row = criteriaRange.matrix[r]!;
        for (let c = 0; c < row.length; c++) {
          const criteriaAddr = row[c]!;
          const criteriaVal = ctx.evalCellAddress(criteriaAddr);

          if (!matchesCriteria(criteriaVal, criteria)) {
            continue;
          }

          let targetVal: ExcelScalar;
          if (sumOrigin) {
            const cCoords = parseCellCoords(criteriaAddr);
            const rowOffset = cCoords.row - baseCoords.row;
            const colOffset = cCoords.col - baseCoords.col;
            const sumAddr = `${numberToColumn(sumOrigin.col + colOffset)}${sumOrigin.row + rowOffset}`;
            targetVal = ctx.evalCellAddress(sumAddr);
          } else {
            targetVal = criteriaVal;
          }

          if (typeof targetVal === "number") {
            total += targetVal;
          }
        }
      }

      return { canonical, value: total };
    }

    case "VLOOKUP": {
      assertMinArgs(args, 3, 4, rawName);
      const lookupVal = ctx.evalScalarNode(args[0]!);
      const tableInfo = getRangeAddressesForCriteria(args[1]!, rawName);
      const colIndexRaw = scalarToNumber(ctx.evalScalarNode(args[2]!));
      const colIndex = Math.trunc(colIndexRaw);

      if (colIndex < 1) {
        throw new ExcelEvalError(
          "#VALOR!",
          "O número da coluna no PROCV/VLOOKUP deve ser 1 ou maior.",
        );
      }

      const numCols = tableInfo.matrix[0]?.length ?? 0;
      if (colIndex > numCols) {
        throw new ExcelEvalError(
          "#REF!",
          `A coluna ${colIndex} não existe na tabela selecionada (ela possui apenas ${numCols} coluna(s)).`,
        );
      }

      const rangeLookupArg = args[3]
        ? ctx.evalScalarNode(args[3])
        : false;
      const approximateMatch =
        rangeLookupArg === true || rangeLookupArg === 1;

      if (!approximateMatch) {
        for (const row of tableInfo.matrix) {
          const firstCellVal = ctx.evalCellAddress(row[0]!);
          if (scalarsEqual(firstCellVal, lookupVal)) {
            return {
              canonical,
              value: ctx.evalCellAddress(row[colIndex - 1]!),
            };
          }
        }
        throw new ExcelEvalError(
          "#N/D",
          `O valor "${scalarToText(lookupVal)}" não foi encontrado na primeira coluna da tabela.`,
        );
      }

      // Correspondência aproximada (tabela ordenada)
      let matchedRow: string[] | null = null;
      for (const row of tableInfo.matrix) {
        const firstCellVal = ctx.evalCellAddress(row[0]!);
        if (compareScalars(firstCellVal, lookupVal) <= 0) {
          matchedRow = row;
        } else {
          break;
        }
      }
      if (!matchedRow) {
        throw new ExcelEvalError(
          "#N/D",
          `Nenhum valor compatível encontrado para "${scalarToText(lookupVal)}".`,
        );
      }
      return {
        canonical,
        value: ctx.evalCellAddress(matchedRow[colIndex - 1]!),
      };
    }

    case "XLOOKUP": {
      assertMinArgs(args, 3, 4, rawName);
      const lookupVal = ctx.evalScalarNode(args[0]!);
      const lookupAddresses = getRangeAddressesForCriteria(
        args[1]!,
        rawName,
      ).matrix.flat();
      const returnAddresses = getRangeAddressesForCriteria(
        args[2]!,
        rawName,
      ).matrix.flat();

      if (lookupAddresses.length !== returnAddresses.length) {
        throw new ExcelEvalError(
          "#VALOR!",
          "No PROCX/XLOOKUP, o intervalo de busca e o intervalo de retorno devem ter o mesmo tamanho.",
        );
      }

      for (let i = 0; i < lookupAddresses.length; i++) {
        const candidate = ctx.evalCellAddress(lookupAddresses[i]!);
        if (scalarsEqual(candidate, lookupVal)) {
          return {
            canonical,
            value: ctx.evalCellAddress(returnAddresses[i]!),
          };
        }
      }

      if (args[3]) {
        return { canonical, value: ctx.evalScalarNode(args[3]) };
      }

      throw new ExcelEvalError(
        "#N/D",
        `O valor "${scalarToText(lookupVal)}" não foi encontrado no intervalo de busca.`,
      );
    }

    case "CONCAT": {
      assertMinArgs(args, 1, null, rawName);
      let output = "";
      for (const arg of args) {
        if (arg.type === "range") {
          const vals = collectRangeScalars(arg, ctx);
          for (const val of vals) {
            output += scalarToText(val);
          }
        } else if (arg.type === "cell") {
          output += scalarToText(ctx.evalCellAddress(arg.address));
        } else {
          output += scalarToText(ctx.evalScalarNode(arg));
        }
      }
      return { canonical, value: output };
    }
  }
}
