export type ExcelErrorCode =
  | "#NOME?"
  | "#VALOR!"
  | "#REF!"
  | "#DIV/0!"
  | "#N/D"
  | "#ERRO!";

export type ExcelScalar = number | string | boolean | null;

export interface EvaluatedCell {
  displayValue: string;
  numericValue?: number;
  errorCode?: ExcelErrorCode;
  errorHintPtBR?: string;
}

export type ChallengeStatus =
  | "IDLE"
  | "HARDCODED_VALUE"
  | "WRONG_RESULT"
  | "ERROR"
  | "COMPLETED";

export interface EvaluateSpreadsheetResult {
  evaluatedCells: Record<string, EvaluatedCell>;
  challengeStatus: ChallengeStatus;
  feedbackMessage: string;
}

export class ExcelEvalError extends Error {
  readonly code: ExcelErrorCode;
  readonly hintPtBR: string;

  constructor(code: ExcelErrorCode, hintPtBR: string) {
    super(`${code}: ${hintPtBR}`);
    this.name = "ExcelEvalError";
    this.code = code;
    this.hintPtBR = hintPtBR;
  }
}
