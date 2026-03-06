/**
 * Unit tests for PasswordService
 * Tests password hashing, verification, and validation
 */

import { describe, it, expect } from 'vitest';
import { PasswordServiceImpl } from '../../../src/user-authentication/services/PasswordService';

describe('PasswordService', () => {
  const passwordService = new PasswordServiceImpl();

  describe('hashPassword', () => {
    it('should hash a password', async () => {
      const password = 'TestPassword123';
      const hash = await passwordService.hashPassword(password);
      
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(0);
    });

    it('should produce different hashes for the same password (salt)', async () => {
      const password = 'TestPassword123';
      const hash1 = await passwordService.hashPassword(password);
      const hash2 = await passwordService.hashPassword(password);
      
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('verifyPassword', () => {
    it('should verify correct password', async () => {
      const password = 'TestPassword123';
      const hash = await passwordService.hashPassword(password);
      
      const isValid = await passwordService.verifyPassword(password, hash);
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const password = 'TestPassword123';
      const hash = await passwordService.hashPassword(password);
      
      const isValid = await passwordService.verifyPassword('WrongPassword123', hash);
      expect(isValid).toBe(false);
    });
  });

  describe('validatePassword', () => {
    it('should accept valid password', () => {
      const result = passwordService.validatePassword('ValidPass123');
      expect(result.isSuccess).toBe(true);
    });

    it('should reject password shorter than 8 characters', () => {
      const result = passwordService.validatePassword('Short1A');
      expect(result.isFailure).toBe(true);
      if (result.isFailure) {
        expect(result.error.details).toContain('Password must be at least 8 characters long');
      }
    });

    it('should reject password without uppercase letter', () => {
      const result = passwordService.validatePassword('lowercase123');
      expect(result.isFailure).toBe(true);
      if (result.isFailure) {
        expect(result.error.details).toContain('Password must contain at least one uppercase letter');
      }
    });

    it('should reject password without lowercase letter', () => {
      const result = passwordService.validatePassword('UPPERCASE123');
      expect(result.isFailure).toBe(true);
      if (result.isFailure) {
        expect(result.error.details).toContain('Password must contain at least one lowercase letter');
      }
    });

    it('should reject password without number', () => {
      const result = passwordService.validatePassword('NoNumbersHere');
      expect(result.isFailure).toBe(true);
      if (result.isFailure) {
        expect(result.error.details).toContain('Password must contain at least one number');
      }
    });

    it('should return multiple validation errors', () => {
      const result = passwordService.validatePassword('short');
      expect(result.isFailure).toBe(true);
      if (result.isFailure) {
        expect(result.error.details.length).toBeGreaterThan(1);
        expect(result.error.details).toContain('Password must be at least 8 characters long');
        expect(result.error.details).toContain('Password must contain at least one uppercase letter');
        expect(result.error.details).toContain('Password must contain at least one number');
      }
    });
  });
});
