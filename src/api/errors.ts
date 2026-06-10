import type { Request, Response, NextFunction } from "express";

type ErrorCode = 400 | 401 | 403 | 404 | 409 | 500;

export class ApiError extends Error {
  code: ErrorCode;

  constructor(message: string, code: ErrorCode) {
    super(message);
    this.code = code;
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

function sendErrorResponse(res: Response, code: ErrorCode, message: string) {
  res.status(code).json({ message });
}

function isJsonParseError(err: Error) {
  return err instanceof SyntaxError && "status" in err && err.status === 400;
}

function isPostgresError(err: Error): err is Error & { code: string } {
  return "code" in err && typeof err.code === "string";
}

export class badInput extends ApiError {
  constructor(message: string, code: ErrorCode) {
    super(message, code);
  }
}

export class unregisteredUser extends ApiError {
  constructor(message: string, code: ErrorCode) {
    super(message, code);
  }
}

export class nonSafeEnviornment extends ApiError {
  constructor(message: string, code: ErrorCode) {
    super(message, code);
  }
}

export class jwtError extends ApiError {
  constructor(message: string, code: ErrorCode) {
    super(message, code);
  }
}

export class apiKeyError extends ApiError {
  constructor(message: string, code: ErrorCode) {
    super(message, code);
  }
}


export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (err instanceof ApiError) {
    sendErrorResponse(res, err.code, err.message);
  } else if (isJsonParseError(err)) {
    sendErrorResponse(res, 400, "Invalid JSON body.");
  } else if (isPostgresError(err) && err.code === "23505") {
    sendErrorResponse(res, 409, "A record with that value already exists.");
  } else if (isPostgresError(err) && ["23502", "23514"].includes(err.code)) {
    sendErrorResponse(res, 400, "Request violates a database constraint.");
  } else {
    console.error(err);
    sendErrorResponse(res, 500, "Internal server error");
  }
}

export const errorHandeler = errorHandler;
