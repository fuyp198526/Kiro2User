/**
 * Error types for the authentication system
 */

import { ValidationError } from './types';

// Base authentication error
export abstract class AuthError extends Error {
  abstract readonly code: string;
  abstract readonly statusCode: number;
  readonly details: string[];

  constructor(message: string, details: string[] = []) {
    super(message);
    this.name = this.constructor.name;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        details: this.details
      }
    };
  }
}

// Authentication errors (401)
export class InvalidCredentialsError extends AuthError {
  readonly code = 'InvalidCredentials';
  readonly statusCode = 401;

  constructor() {
    super('Invalid username or password');
  }
}

export class SessionExpiredError extends AuthError {
  readonly code = 'SessionExpired';
  readonly statusCode = 401;

  constructor() {
    super('Your session has expired. Please log in again');
  }
}

export class InvalidTokenError extends AuthError {
  readonly code = 'InvalidToken';
  readonly statusCode = 401;

  constructor() {
    super('Invalid or malformed authentication token');
  }
}

// Authorization errors (403)
export class AccountLockedError extends AuthError {
  readonly code = 'AccountLocked';
  readonly statusCode = 403;

  constructor(minutesRemaining: number) {
    super(`Account temporarily locked due to multiple failed login attempts. Try again in ${minutesRemaining} minutes`);
  }
}

export class RateLimitExceededError extends AuthError {
  readonly code = 'RateLimitExceeded';
  readonly statusCode = 403;

  constructor() {
    super('Too many requests. Please try again later');
  }
}

// Validation errors (400)
export class PasswordValidationFailedError extends AuthError {
  readonly code = 'PasswordValidationFailed';
  readonly statusCode = 400;

  constructor(validationErrors: ValidationError[]) {
    const details = validationErrors.map(e => e.message);
    super('Password does not meet security requirements', details);
  }
}

export class InvalidResetTokenError extends AuthError {
  readonly code = 'InvalidResetToken';
  readonly statusCode = 400;

  constructor() {
    super('Password reset token is invalid or has expired');
  }
}

// Session-specific errors
export type SessionError = SessionExpiredError | InvalidTokenError;

// Token-specific errors
export type TokenError = InvalidTokenError | InvalidResetTokenError;
