/**
 * Password Service
 * 
 * Handles password hashing, verification, and validation against security requirements.
 * Uses bcrypt for secure password hashing with timing-safe comparison.
 */

import * as bcrypt from 'bcrypt';
import { HashedPassword, ValidationError } from '../models/types';
import { Result, success, failure } from '../models/result';
import { PasswordValidationFailedError } from '../models/errors';

const SALT_ROUNDS = 12;

export interface PasswordService {
  /**
   * Hash a password using bcrypt with secure salt rounds
   * @param password - Plain text password to hash
   * @returns Hashed password
   */
  hashPassword(password: string): Promise<HashedPassword>;

  /**
   * Verify a password against a hash using timing-safe comparison
   * @param password - Plain text password to verify
   * @param hash - Hashed password to compare against
   * @returns True if password matches, false otherwise
   */
  verifyPassword(password: string, hash: HashedPassword): Promise<boolean>;

  /**
   * Validate password meets all security requirements
   * @param password - Password to validate
   * @returns Success if valid, Failure with validation errors if invalid
   */
  validatePassword(password: string): Result<void, PasswordValidationFailedError>;
}

export class PasswordServiceImpl implements PasswordService {
  async hashPassword(password: string): Promise<HashedPassword> {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    return hash as HashedPassword;
  }

  async verifyPassword(password: string, hash: HashedPassword): Promise<boolean> {
    // bcrypt.compare is timing-safe by default
    return await bcrypt.compare(password, hash);
  }

  validatePassword(password: string): Result<void, PasswordValidationFailedError> {
    const errors: ValidationError[] = [];

    // Requirement 6.1: Minimum 8 characters
    if (password.length < 8) {
      errors.push({
        requirement: 'minLength',
        message: 'Password must be at least 8 characters long'
      });
    }

    // Requirement 6.2: At least one uppercase letter
    if (!/[A-Z]/.test(password)) {
      errors.push({
        requirement: 'requireUppercase',
        message: 'Password must contain at least one uppercase letter'
      });
    }

    // Requirement 6.3: At least one lowercase letter
    if (!/[a-z]/.test(password)) {
      errors.push({
        requirement: 'requireLowercase',
        message: 'Password must contain at least one lowercase letter'
      });
    }

    // Requirement 6.4: At least one number
    if (!/[0-9]/.test(password)) {
      errors.push({
        requirement: 'requireNumber',
        message: 'Password must contain at least one number'
      });
    }

    // Requirement 6.5: Return specific error messages for unmet requirements
    if (errors.length > 0) {
      return failure(new PasswordValidationFailedError(errors));
    }

    return success(undefined);
  }
}
