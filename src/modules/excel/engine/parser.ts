import type { Token } from "./tokenizer";
import { ExcelEvalError } from "./types";

export type ASTNode =
  | { type: "number"; value: number }
  | { type: "string"; value: string }
  | { type: "boolean"; value: boolean }
  | { type: "cell"; address: string; hasDollar: boolean }
  | {
      type: "range";
      start: string;
      end: string;
      hasDollar: boolean;
    }
  | { type: "unary"; operator: "+" | "-"; operand: ASTNode }
  | { type: "percent"; operand: ASTNode }
  | {
      type: "binary";
      operator:
        | "+"
        | "-"
        | "*"
        | "/"
        | "&"
        | "="
        | "<>"
        | "<"
        | "<="
        | ">"
        | ">=";
      left: ASTNode;
      right: ASTNode;
    }
  | { type: "call"; rawName: string; args: ASTNode[] };

const MAX_AST_DEPTH = 32;

class Parser {
  private readonly tokens: Token[];
  private pos = 0;
  private depth = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private withDepth<T>(fn: () => T): T {
    this.depth++;
    if (this.depth > MAX_AST_DEPTH) {
      throw new ExcelEvalError(
        "#VALOR!",
        "A fórmula tem aninhamento de parênteses ou operações fundo demais.",
      );
    }
    try {
      return fn();
    } finally {
      this.depth--;
    }
  }

  private peek(): Token {
    return this.tokens[this.pos] ?? { type: "EOF", value: "", position: -1 };
  }

  private advance(): Token {
    const token = this.peek();
    if (this.pos < this.tokens.length) {
      this.pos++;
    }
    return token;
  }

  private matchOp(operators: readonly string[]): string | null {
    const token = this.peek();
    if (token.type === "OP" && operators.includes(token.value)) {
      this.advance();
      return token.value;
    }
    return null;
  }

  parseRoot(): ASTNode {
    if (this.peek().type === "EOF") {
      throw new ExcelEvalError(
        "#VALOR!",
        "Digite uma expressão após o sinal = (ex.: =SOMA(B2:B5)).",
      );
    }

    const expr = this.parseComparison();
    const trailing = this.peek();

    if (trailing.type === "RPAREN") {
      throw new ExcelEvalError(
        "#ERRO!",
        'Parênteses desbalanceados: há um ")" fechado sem abertura "(" correspondente.',
      );
    }

    if (trailing.type !== "EOF") {
      throw new ExcelEvalError(
        "#VALOR!",
        `Parte inesperada na fórmula próximo a "${trailing.value}". Verifique operadores e separadores.`,
      );
    }

    return expr;
  }

  private parseComparison(): ASTNode {
    return this.withDepth(() => {
      let left = this.parseConcat();
      let op = this.matchOp(["=", "<>", "<", "<=", ">", ">="]);

      while (op !== null) {
        const right = this.parseConcat();
        left = {
          type: "binary",
          operator: op as "=" | "<>" | "<" | "<=" | ">" | ">=",
          left,
          right,
        };
        op = this.matchOp(["=", "<>", "<", "<=", ">", ">="]);
      }

      return left;
    });
  }

  private parseConcat(): ASTNode {
    let left = this.parseAddSub();
    while (this.matchOp(["&"]) !== null) {
      const right = this.parseAddSub();
      left = {
        type: "binary",
        operator: "&",
        left,
        right,
      };
    }
    return left;
  }

  private parseAddSub(): ASTNode {
    let left = this.parseMulDiv();
    let op = this.matchOp(["+", "-"]);

    while (op !== null) {
      const right = this.parseMulDiv();
      left = {
        type: "binary",
        operator: op as "+" | "-",
        left,
        right,
      };
      op = this.matchOp(["+", "-"]);
    }

    return left;
  }

  private parseMulDiv(): ASTNode {
    let left = this.parseUnary();
    let op = this.matchOp(["*", "/"]);

    while (op !== null) {
      const right = this.parseUnary();
      left = {
        type: "binary",
        operator: op as "*" | "/",
        left,
        right,
      };
      op = this.matchOp(["*", "/"]);
    }

    return left;
  }

  private parseUnary(): ASTNode {
    return this.withDepth(() => {
      const op = this.matchOp(["+", "-"]);
      if (op !== null) {
        return {
          type: "unary",
          operator: op as "+" | "-",
          operand: this.parseUnary(),
        };
      }
      return this.parsePostfix();
    });
  }

  private parsePostfix(): ASTNode {
    let node = this.parsePrimary();
    while (this.peek().type === "PERCENT") {
      this.advance();
      node = { type: "percent", operand: node };
    }
    return node;
  }

  private parseFunctionCall(rawName: string): ASTNode {
    this.advance(); // consome '('
    const args: ASTNode[] = [];

    if (this.peek().type !== "RPAREN") {
      while (true) {
        const next = this.peek();
        if (next.type === "EOF") {
          throw new ExcelEvalError(
            "#ERRO!",
            `Parênteses desbalanceados na função ${rawName.toUpperCase()}: faltou fechar com ")".`,
          );
        }
        if (next.type === "ARG_SEP") {
          throw new ExcelEvalError(
            "#VALOR!",
            "Há um separador (; ou ,) sobrando ou argumento vazio na função.",
          );
        }
        args.push(this.parseComparison());
        if (this.peek().type === "ARG_SEP") {
          this.advance();
          const afterSep = this.peek();
          if (afterSep.type === "RPAREN" || afterSep.type === "ARG_SEP") {
            throw new ExcelEvalError(
              "#VALOR!",
              "Há um separador (; ou ,) sobrando ou argumento vazio na função.",
            );
          }
          continue;
        }
        break;
      }
    }

    if (this.peek().type !== "RPAREN") {
      throw new ExcelEvalError(
        "#ERRO!",
        `Parênteses desbalanceados na função ${rawName.toUpperCase()}: verifique se todos os parênteses estão fechados.`,
      );
    }
    this.advance(); // consome ')'

    return {
      type: "call",
      rawName,
      args,
    };
  }

  private parsePrimary(): ASTNode {
    return this.withDepth(() => {
      const token = this.peek();

      if (token.type === "NUMBER") {
        this.advance();
        return { type: "number", value: token.numericValue ?? 0 };
      }

      if (token.type === "STRING") {
        this.advance();
        return { type: "string", value: token.value };
      }

      if (token.type === "BOOLEAN") {
        this.advance();
        return { type: "boolean", value: token.booleanValue ?? false };
      }

      if (token.type === "CELL") {
        this.advance();
        if (this.peek().type === "COLON") {
          this.advance();
          const endToken = this.peek();
          if (endToken.type !== "CELL") {
            throw new ExcelEvalError(
              "#REF!",
              'Intervalo incompleto após ":". Informe a célula final (ex.: B2:B5).',
            );
          }
          this.advance();
          return {
            type: "range",
            start: token.value,
            end: endToken.value,
            hasDollar: Boolean(token.hasDollar || endToken.hasDollar),
          };
        }

        return {
          type: "cell",
          address: token.value,
          hasDollar: Boolean(token.hasDollar),
        };
      }

      if (token.type === "IDENT") {
        this.advance();
        if (this.peek().type === "LPAREN") {
          return this.parseFunctionCall(token.value);
        }

        throw new ExcelEvalError(
          "#NOME?",
          `Nome "${token.value}" não reconhecido. Se for uma função, abra parênteses em seguida (ex.: =SOMA(B2:B5)).`,
        );
      }

      if (token.type === "LPAREN") {
        this.advance();
        if (this.peek().type === "RPAREN") {
          throw new ExcelEvalError(
            "#VALOR!",
            "Parênteses vazios () não são válidos.",
          );
        }
        const inner = this.parseComparison();
        if (this.peek().type !== "RPAREN") {
          throw new ExcelEvalError(
            "#ERRO!",
            'Parênteses desbalanceados: verifique se todos os "(" possuem um ")" correspondente.',
          );
        }
        this.advance();
        return inner;
      }

      if (token.type === "RPAREN") {
        throw new ExcelEvalError(
          "#ERRO!",
          'Parênteses desbalanceados: há um ")" sem "(" correspondente.',
        );
      }

      throw new ExcelEvalError(
        "#VALOR!",
        "Fórmula incompleta ou com erro de sintaxe. Confira os argumentos e operadores.",
      );
    });
  }
}

export function parseTokens(tokens: Token[]): ASTNode {
  return new Parser(tokens).parseRoot();
}
