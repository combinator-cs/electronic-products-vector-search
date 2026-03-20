export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'SUPABASE_ERROR'
  | 'EMBEDDING_ERROR'
  | 'INTERNAL_ERROR'
  | 'SERVICE_UNAVAILABLE';

type ApiErrorOptions = {
  cause?: unknown;
};

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;

  constructor(message: string, code: ErrorCode, statusCode: number, options?: ApiErrorOptions) {
    super(message, options);
    this.code = code;
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

export function validationError(message: string): ApiError {
  return new ApiError(message, 'VALIDATION_ERROR', 400);
}

export function supabaseError(message: string, cause?: unknown): ApiError {
  return new ApiError(message, 'SUPABASE_ERROR', 502, { cause });
}

export function embeddingError(message: string, cause?: unknown): ApiError {
  return new ApiError(message, 'EMBEDDING_ERROR', 500, { cause });
}

export function serviceUnavailableError(message: string, cause?: unknown): ApiError {
  return new ApiError(message, 'SERVICE_UNAVAILABLE', 503, { cause });
}
