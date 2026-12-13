import type { SpreadsheetChallenge } from "@/core/recipes/schema";
import {
  compareScalars,
  evaluateFunctionCall,
  formatEngineNumber,
  scalarsEqual,
  scalarToNumber,
  scalarToText,
} from "./functions";
import {
  normalizeCellAddress,
  parseBooleanLiteral,
  parseNumericText,
  resolveFunctionName,
  type CanonicalFunctionName,
} from "./normalize";
import { parseTokens, type ASTNode } from "./parser";
import { tokenizeFormula } from "./tokenizer";
import {
  ExcelEvalError,
  type EvaluateSpreadsheetResult,
  type EvaluatedCell,
  type ExcelScalar,
} from "./types";

interface CellAnalysis {
  usedFunctions: Set<CanonicalFunctionName>;
  usedOperators: Set<string>;
  hasAbsoluteRef: boolean;
}

function parsePlainCellValue(raw: string | number | undefined): ExcelScalar {
  if (raw === undefined) {
    return null;
  }
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? raw : null;
  }
  const trimmed = raw.trim();
  if (trimmed === "") {
    return null;
  }
  const boolLit = parseBooleanLiteral(trimmed);
  if (boolLit !== null) {
    return boolLit;
  }
  const parsed = parseNumericText(trimmed);
  if (parsed !== null) {
    return parsed;
  }
  return raw;
}

function collectAstMetadata(node: ASTNode, analysis: CellAnalysis): void {
  switch (node.type) {
    case "cell":
    case "range":
      if (node.hasDollar) {
        analysis.hasAbsoluteRef = true;
      }
      return;
    case "unary":
    case "percent":
      collectAstMetadata(node.operand, analysis);
      return;
    case "binary":
      if (node.operator === "&") {
        analysis.usedOperators.add("&");
      }
      collectAstMetadata(node.left, analysis);
      collectAstMetadata(node.right, analysis);
      return;
    case "call": {
      try {
        analysis.usedFunctions.add(resolveFunctionName(node.rawName));
      } catch {
        // Erros de nome serão reportados na avaliação da fórmula
      }
      for (const arg of node.args) {
        collectAstMetadata(arg, analysis);
      }
      return;
    }
    default:
      return;
  }
}

function toEvaluatedCell(value: ExcelScalar): EvaluatedCell {
  if (value === null) {
    return { displayValue: "" };
  }
  if (typeof value === "number") {
    return {
      displayValue: formatEngineNumber(value),
      numericValue: value,
    };
  }
  if (typeof value === "boolean") {
    return {
      displayValue: value ? "VERDADEIRO" : "FALSO",
    };
  }
  return {
    displayValue: value,
  };
}

export function evaluateSpreadsheet(
  grid: Readonly<Record<string, string | number>>,
  editableAddresses: readonly string[] | ReadonlySet<string>,
  challenge: SpreadsheetChallenge,
): EvaluateSpreadsheetResult {
  const editableSet = new Set<string>();
  for (const addr of editableAddresses) {
    try {
      editableSet.add(normalizeCellAddress(addr));
    } catch {
      // Ignora endereços inválidos fornecidos fora do padrão
    }
  }

  const rawMap = new Map<string, string | number>();
  for (const cell of challenge.cells) {
    rawMap.set(normalizeCellAddress(cell.address), cell.raw);
  }

  // RN-10: aplica apenas edições em células explicitamente liberadas
  for (const [rawAddr, rawVal] of Object.entries(grid)) {
    let normAddr: string;
    try {
      normAddr = normalizeCellAddress(rawAddr);
    } catch {
      continue;
    }
    if (editableSet.has(normAddr)) {
      rawMap.set(normAddr, rawVal);
    }
  }

  const memo = new Map<string, EvaluatedCell>();
  const visiting = new Set<string>();
  const targetAddress = normalizeCellAddress(challenge.targetCell);
  let targetAnalysis: CellAnalysis = {
    usedFunctions: new Set(),
    usedOperators: new Set(),
    hasAbsoluteRef: false,
  };

  function evalAstNode(node: ASTNode): ExcelScalar {
    switch (node.type) {
      case "number":
        return node.value;
      case "string":
        return node.value;
      case "boolean":
        return node.value;
      case "cell":
        return evalCellScalar(node.address);
      case "range":
        throw new ExcelEvalError(
          "#VALOR!",
          `O intervalo ${node.start}:${node.end} precisa ser usado dentro de uma função (ex.: =SOMA(${node.start}:${node.end})).`,
        );
      case "unary": {
        const val = scalarToNumber(evalAstNode(node.operand));
        return node.operator === "-" ? -val : val;
      }
      case "percent": {
        const val = scalarToNumber(evalAstNode(node.operand));
        return val / 100;
      }
      case "binary": {
        if (node.operator === "&") {
          const left = scalarToText(evalAstNode(node.left));
          const right = scalarToText(evalAstNode(node.right));
          return `${left}${right}`;
        }

        if (node.operator === "=" || node.operator === "<>") {
          const isEqual = scalarsEqual(
            evalAstNode(node.left),
            evalAstNode(node.right),
          );
          return node.operator === "=" ? isEqual : !isEqual;
        }

        if (
          node.operator === "<" ||
          node.operator === "<=" ||
          node.operator === ">" ||
          node.operator === ">="
        ) {
          const left = evalAstNode(node.left);
          const right = evalAstNode(node.right);
          const cmp = compareScalars(left, right);
          switch (node.operator) {
            case "<":
              return cmp < 0;
            case "<=":
              return cmp <= 0;
            case ">":
              return cmp > 0;
            case ">=":
              return cmp >= 0;
          }
        }

        const leftNum = scalarToNumber(evalAstNode(node.left));
        const rightNum = scalarToNumber(evalAstNode(node.right));

        switch (node.operator) {
          case "+":
            return leftNum + rightNum;
          case "-":
            return leftNum - rightNum;
          case "*":
            return leftNum * rightNum;
          case "/":
            if (rightNum === 0) {
              throw new ExcelEvalError(
                "#DIV/0!",
                "Divisão por zero: o divisor da fórmula resultou em 0.",
              );
            }
            return leftNum / rightNum;
        }
      }
      case "call": {
        const result = evaluateFunctionCall(node.rawName, node.args, {
          evalScalarNode: evalAstNode,
          evalCellAddress: evalCellScalar,
        });
        return result.value;
      }
    }
  }

  function evalCell(address: string): EvaluatedCell {
    const cached = memo.get(address);
    if (cached) {
      return cached;
    }

    if (visiting.has(address)) {
      throw new ExcelEvalError(
        "#REF!",
        `Referência circular detectada na célula ${address}: uma fórmula não pode depender de si mesma.`,
      );
    }

    const rawValue = rawMap.get(address);
    if (typeof rawValue !== "string" || !rawValue.trimStart().startsWith("=")) {
      const evaluated = toEvaluatedCell(parsePlainCellValue(rawValue));
      memo.set(address, evaluated);
      return evaluated;
    }

    visiting.add(address);
    try {
      const tokens = tokenizeFormula(rawValue);
      const ast = parseTokens(tokens);
      if (address === targetAddress) {
        const analysis: CellAnalysis = {
          usedFunctions: new Set(),
          usedOperators: new Set(),
          hasAbsoluteRef: false,
        };
        collectAstMetadata(ast, analysis);
        targetAnalysis = analysis;
      }
      const value = evalAstNode(ast);
      const evaluated = toEvaluatedCell(value);
      memo.set(address, evaluated);
      return evaluated;
    } catch (error) {
      if (error instanceof ExcelEvalError) {
        const evaluated: EvaluatedCell = {
          displayValue: error.code,
          errorCode: error.code,
          errorHintPtBR: error.hintPtBR,
        };
        memo.set(address, evaluated);
        return evaluated;
      }
      const evaluated: EvaluatedCell = {
        displayValue: "#ERRO!",
        errorCode: "#ERRO!",
        errorHintPtBR: "Ocorreu um erro inesperado ao interpretar a fórmula.",
      };
      memo.set(address, evaluated);
      return evaluated;
    } finally {
      visiting.delete(address);
    }
  }

  function evalCellScalar(address: string): ExcelScalar {
    const evaluated = evalCell(address);
    if (evaluated.errorCode) {
      throw new ExcelEvalError(
        evaluated.errorCode,
        evaluated.errorHintPtBR ?? `Erro ${evaluated.errorCode} na célula ${address}.`,
      );
    }
    if (evaluated.numericValue !== undefined) {
      return evaluated.numericValue;
    }
    if (evaluated.displayValue === "VERDADEIRO") {
      return true;
    }
    if (evaluated.displayValue === "FALSO") {
      return false;
    }
    if (evaluated.displayValue === "") {
      return null;
    }
    return evaluated.displayValue;
  }

  const evaluatedCells: Record<string, EvaluatedCell> = {};
  for (const address of rawMap.keys()) {
    evaluatedCells[address] = evalCell(address);
  }
  if (!evaluatedCells[targetAddress]) {
    evaluatedCells[targetAddress] = evalCell(targetAddress);
  }

  // Validação pedagógica do desafio na célula alvo
  const targetRaw = rawMap.get(targetAddress);
  const targetRawText =
    targetRaw === undefined
      ? ""
      : typeof targetRaw === "string"
        ? targetRaw.trim()
        : String(targetRaw);

  if (targetRawText === "") {
    return {
      evaluatedCells,
      challengeStatus: "IDLE",
      feedbackMessage: `Digite sua resposta na célula ${targetAddress} para testar o desafio.`,
    };
  }

  const targetEval = evaluatedCells[targetAddress]!;
  if (targetEval.errorCode) {
    return {
      evaluatedCells,
      challengeStatus: "ERROR",
      feedbackMessage:
        targetEval.errorHintPtBR ??
        `A fórmula gerou o erro ${targetEval.errorCode}.`,
    };
  }

  const isFormula =
    typeof targetRaw === "string" && targetRaw.trimStart().startsWith("=");

  let matchesExpected = false;
  if (typeof challenge.expectedValue === "number") {
    const tolerance = challenge.numericTolerance ?? 0.01;
    matchesExpected =
      targetEval.numericValue !== undefined &&
      Math.abs(targetEval.numericValue - challenge.expectedValue) <= tolerance;
  } else {
    matchesExpected =
      targetEval.displayValue.trim().toLowerCase() ===
      challenge.expectedValue.trim().toLowerCase();
  }

  if (!isFormula) {
    if (challenge.requireFormula) {
      if (matchesExpected) {
        return {
          evaluatedCells,
          challengeStatus: "HARDCODED_VALUE",
          feedbackMessage:
            "O valor está certo, mas você digitou o número direto. Comece com = e use uma fórmula para que o Excel calcule automaticamente.",
        };
      }
      return {
        evaluatedCells,
        challengeStatus: "WRONG_RESULT",
        feedbackMessage:
          "Toda fórmula no Excel começa com =. Digite uma fórmula na barra acima e clique em Aplicar.",
      };
    }

    return matchesExpected
      ? {
          evaluatedCells,
          challengeStatus: "COMPLETED",
          feedbackMessage:
            "Muito bem! Você concluiu o desafio corretamente.",
        }
      : {
          evaluatedCells,
          challengeStatus: "WRONG_RESULT",
          feedbackMessage:
            "O valor digitado ainda não corresponde ao esperado pelo desafio.",
        };
  }

  if (!matchesExpected) {
    return {
      evaluatedCells,
      challengeStatus: "WRONG_RESULT",
      feedbackMessage:
        "A fórmula funcionou, mas o resultado ainda não é o esperado. Confira as células e a operação pedida no enunciado.",
    };
  }

  if (
    challenge.acceptedFunctions &&
    challenge.acceptedFunctions.length > 0
  ) {
    const acceptedSet = new Set(
      challenge.acceptedFunctions.map((fn) => fn.toUpperCase()),
    );
    const usedAccepted =
      Array.from(targetAnalysis.usedFunctions).some((fn) =>
        acceptedSet.has(fn),
      ) ||
      Array.from(targetAnalysis.usedOperators).some((op) =>
        acceptedSet.has(op),
      );
    if (!usedAccepted) {
      return {
        evaluatedCells,
        challengeStatus: "WRONG_RESULT",
        feedbackMessage: `O resultado bateu, mas este desafio pede o uso da função (${challenge.acceptedFunctions.join(" / ")}) em vez de conta manual.`,
      };
    }
  }

  if (challenge.requireAbsoluteReference && !targetAnalysis.hasAbsoluteRef) {
    return {
      evaluatedCells,
      challengeStatus: "WRONG_RESULT",
      feedbackMessage:
        "O resultado atual está certo, mas este desafio pede que você trave a célula fixa usando o cifrão ($), como em $D$2.",
    };
  }

  return {
    evaluatedCells,
    challengeStatus: "COMPLETED",
    feedbackMessage:
      "Parabéns! Sua fórmula calculou o resultado esperado corretamente.",
  };
}
