/**
 * Result type for functional error handling
 */

export type Result<T, E extends Error> = Success<T> | Failure<E>;

export class Success<T> {
  readonly isSuccess = true;
  readonly isFailure = false;

  constructor(readonly value: T) {}

  map<U>(fn: (value: T) => U): Result<U, never> {
    return new Success(fn(this.value));
  }

  flatMap<U, E extends Error>(fn: (value: T) => Result<U, E>): Result<U, E> {
    return fn(this.value);
  }
}

export class Failure<E extends Error> {
  readonly isSuccess = false;
  readonly isFailure = true;

  constructor(readonly error: E) {}

  map<U>(_fn: (value: never) => U): Result<U, E> {
    return this as any;
  }

  flatMap<U, E2 extends Error>(_fn: (value: never) => Result<U, E2>): Result<U, E> {
    return this as any;
  }
}

// Helper functions
export const success = <T>(value: T): Success<T> => new Success(value);
export const failure = <E extends Error>(error: E): Failure<E> => new Failure(error);
