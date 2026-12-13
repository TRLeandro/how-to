import {
  isStrictEnglishFunctionName,
  normalizeCellAddress,
  parseBooleanLiteral,
} from "./normalize";
import { ExcelEvalError } from "./types";

export type TokenType =
  | "NUMBER"
  | "STRING"
  | "BOOLEAN"
  | "CELL"
  | "IDENT"
  | "OP"
  | "PERCENT"
  | "LPAREN"
  | "RPAREN"
  | "COLON"
  | "ARG_SEP"
  | "EOF";

export interface Token {
  type: TokenType;
  value: string;
  numericValue?: number;
  booleanValue?: boolean;
  hasDollar?: boolean;
  position: number;
}

interface ParenContext {
  commaIsArgSep: boolean;
}

const LETTER_OR_START_REGEX = /[\p{L}_]/u;
const IDENT_CHAR_REGEX = /[\p{L}0-9_.$]/u;

function isDigit(ch: string | undefined): boolean {
  return ch !== undefined && ch >= "0" && ch <= "9";
}

function inspectFunctionCallCommaMode(
  source: string,
  openParenIndex: number,
  funcName: string,
): boolean {
  let depth = 0;
  let inString = false;
  let hasSemicolon = false;
  let hasNonDecimalComma = false;
  let hasChainedDigitComma = false;

  for (let i = openParenIndex + 1; i < source.length; i++) {
    const ch = source[i]!;

    if (inString) {
      if (ch === '"') {
        if (source[i + 1] === '"') {
          i++;
        } else {
          inString = false;
        }
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === "(") {
      depth++;
      continue;
    }

    if (ch === ")") {
      if (depth === 0) {
        break;
      }
      depth--;
      continue;
    }

    if (depth !== 0) {
      continue;
    }

    if (ch === ";") {
      hasSemicolon = true;
    } else if (ch === ",") {
      const prev = source[i - 1];
      const next = source[i + 1];
      if (!isDigit(prev) || !isDigit(next)) {
        hasNonDecimalComma = true;
      } else {
        // Verifica padrão como 10,1,0 (vírgulas encadeadas entre dígitos)
        let lookahead = i + 1;
        while (lookahead < source.length && isDigit(source[lookahead])) {
          lookahead++;
        }
        if (source[lookahead] === "," && isDigit(source[lookahead + 1])) {
          hasChainedDigitComma = true;
        }
      }
    }
  }

  if (hasSemicolon) {
    return false;
  }

  if (isStrictEnglishFunctionName(funcName)) {
    return true;
  }

  return hasNonDecimalComma || hasChainedDigitComma;
}

export function tokenizeFormula(rawFormula: string): Token[] {
  const source = rawFormula.trimStart().startsWith("=")
    ? rawFormula.trimStart().slice(1)
    : rawFormula;

  const MAX_FORMULA_LENGTH = 512;
  if (source.length > MAX_FORMULA_LENGTH) {
    throw new ExcelEvalError(
      "#VALOR!",
      "A fórmula está longa demais para o simulador (máximo de 512 caracteres).",
    );
  }

  const tokens: Token[] = [];
  const parenStack: ParenContext[] = [];
  let i = 0;

  while (i < source.length) {
    const ch = source[i]!;

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // String literal "..." com escape ""
    if (ch === '"') {
      const start = i;
      i++;
      let text = "";
      let closed = false;

      while (i < source.length) {
        const current = source[i]!;
        if (current === '"') {
          if (source[i + 1] === '"') {
            text += '"';
            i += 2;
          } else {
            closed = true;
            i++;
            break;
          }
        } else {
          text += current;
          i++;
        }
      }

      if (!closed) {
        throw new ExcelEvalError(
          "#VALOR!",
          'Há aspas (") abertas sem fechar na fórmula. Verifique o texto entre aspas.',
        );
      }

      tokens.push({ type: "STRING", value: text, position: start });
      continue;
    }

    const currentCommaIsArgSep =
      parenStack.length > 0
        ? parenStack[parenStack.length - 1]!.commaIsArgSep
        : false;

    // Números (suportando decimal . e decimal , PT-BR quando não for separador de argumento)
    if (isDigit(ch) || (ch === "." && isDigit(source[i + 1]))) {
      const start = i;
      let numStr = "";

      while (i < source.length && isDigit(source[i])) {
        numStr += source[i]!;
        i++;
      }

      if (source[i] === ".") {
        numStr += ".";
        i++;
        while (i < source.length && isDigit(source[i])) {
          numStr += source[i]!;
          i++;
        }
      } else if (
        source[i] === "," &&
        !currentCommaIsArgSep &&
        isDigit(source[i + 1])
      ) {
        numStr += ".";
        i++;
        while (i < source.length && isDigit(source[i])) {
          numStr += source[i]!;
          i++;
        }
      }

      const parsed = Number.parseFloat(numStr);
      if (Number.isNaN(parsed)) {
        throw new ExcelEvalError(
          "#VALOR!",
          `Número inválido próximo a "${source.slice(start, i)}".`,
        );
      }

      tokens.push({
        type: "NUMBER",
        value: numStr,
        numericValue: parsed,
        position: start,
      });
      continue;
    }

    // Referência absoluta começando com $ (ex.: $B$2, $B2)
    if (ch === "$") {
      const start = i;
      let word = "$";
      i++;
      while (i < source.length && IDENT_CHAR_REGEX.test(source[i]!)) {
        word += source[i]!;
        i++;
      }

      if (/^\$[A-Za-z]+\$?[1-9][0-9]*$/.test(word)) {
        tokens.push({
          type: "CELL",
          value: normalizeCellAddress(word),
          hasDollar: true,
          position: start,
        });
        continue;
      }

      throw new ExcelEvalError(
        "#REF!",
        `Referência absoluta inválida "${word}". Exemplo correto: $B$2.`,
      );
    }

    // Identificadores, funções, booleanos ou referências de célula
    if (LETTER_OR_START_REGEX.test(ch)) {
      const start = i;
      let word = "";
      while (i < source.length && IDENT_CHAR_REGEX.test(source[i]!)) {
        word += source[i]!;
        i++;
      }

      // Verifica se é chamada de função (seguida por '(' após espaços opcionais)
      let peek = i;
      while (peek < source.length && /\s/.test(source[peek]!)) {
        peek++;
      }

      if (source[peek] === "(") {
        tokens.push({ type: "IDENT", value: word, position: start });
        continue;
      }

      if (/^[A-Za-z]+\$?[1-9][0-9]*$/.test(word)) {
        tokens.push({
          type: "CELL",
          value: normalizeCellAddress(word),
          hasDollar: word.includes("$"),
          position: start,
        });
        continue;
      }

      if (/^[A-Za-z]+\$?0+$/.test(word)) {
        throw new ExcelEvalError(
          "#REF!",
          `Referência de célula inválida "${word}": as linhas da planilha começam em 1.`,
        );
      }

      const boolVal = parseBooleanLiteral(word);
      if (boolVal !== null) {
        tokens.push({
          type: "BOOLEAN",
          value: word,
          booleanValue: boolVal,
          position: start,
        });
        continue;
      }

      tokens.push({ type: "IDENT", value: word, position: start });
      continue;
    }

    // Parênteses
    if (ch === "(") {
      const prevToken = tokens[tokens.length - 1];
      const commaMode =
        prevToken?.type === "IDENT"
          ? inspectFunctionCallCommaMode(source, i, prevToken.value)
          : currentCommaIsArgSep;

      parenStack.push({ commaIsArgSep: commaMode });
      tokens.push({ type: "LPAREN", value: "(", position: i });
      i++;
      continue;
    }

    if (ch === ")") {
      if (parenStack.length > 0) {
        parenStack.pop();
      }
      tokens.push({ type: "RPAREN", value: ")", position: i });
      i++;
      continue;
    }

    // Separadores de argumento e dois-pontos
    if (ch === ";") {
      tokens.push({ type: "ARG_SEP", value: ";", position: i });
      i++;
      continue;
    }

    if (ch === ",") {
      if (currentCommaIsArgSep) {
        tokens.push({ type: "ARG_SEP", value: ",", position: i });
        i++;
        continue;
      }
      throw new ExcelEvalError(
        "#VALOR!",
        'Uso inesperado de vírgula (,). Use vírgula apenas para decimais (ex.: 10,5) ou ponto e vírgula (;) para separar argumentos.',
      );
    }

    if (ch === ":") {
      tokens.push({ type: "COLON", value: ":", position: i });
      i++;
      continue;
    }

    if (ch === "%") {
      tokens.push({ type: "PERCENT", value: "%", position: i });
      i++;
      continue;
    }

    // Operadores de comparação de 2 caracteres
    const twoChars = source.slice(i, i + 2);
    if (twoChars === "<>" || twoChars === ">=" || twoChars === "<=") {
      tokens.push({ type: "OP", value: twoChars, position: i });
      i += 2;
      continue;
    }

    // Operadores de 1 caractere
    if ("+-*/&=<>".includes(ch)) {
      tokens.push({ type: "OP", value: ch, position: i });
      i++;
      continue;
    }

    throw new ExcelEvalError(
      "#VALOR!",
      `Caractere não reconhecido na fórmula: "${ch}".`,
    );
  }

  tokens.push({ type: "EOF", value: "", position: source.length });
  return tokens;
}
