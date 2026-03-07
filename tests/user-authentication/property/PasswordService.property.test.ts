/**
 * Property-based tests for PasswordService
 * 
 * Tests universal properties that should hold for all valid inputs
 * using fast-check for comprehensive input coverage.
 */

import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import { PasswordServiceImpl } from '../../../src/user-authentication/services/PasswordService';

describe('PasswordService - Property-Based Tests', () => {
  const passwordService = new PasswordServiceImpl();

  // Generator for valid passwords that meet all security requirements
  const validPasswordArbitrary = fc.string({ minLength: 8, maxLength: 128 })
    .chain(base => {
      // Ensure the password has at least one uppercase, lowercase, and number
      const uppercase = fc.constantFrom('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z');
      const lowercase = fc.constantFrom('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z');
      const number = fc.constantFrom('0', '1', '2', '3', '4', '5', '6', '7', '8', '9');
      
      return fc.tuple(uppercase, lowercase, number).map(([u, l, n]) => {
        // Insert required characters at random positions
        const chars = base.split('');
        if (chars.length < 8) {
          // If base is too short, pad it
          while (chars.length < 5) {
            chars.push('x');
          }
        }
        
        // Replace or insert required characters
        const positions = [
          Math.floor(Math.random() * chars.length),
          Math.floor(Math.random() * chars.length),
          Math.floor(Math.random() * chars.length)
        ];
        
        chars[positions[0]] = u;
        chars[positions[1]] = l;
        chars[positions[2]] = n;
        
        return chars.join('');
      });
    });

  // Feature: user-authentication, Property 21: Valid passwords pass validation
  test('valid passwords pass validation and hash/verify round-trip', async () => {
    await fc.assert(
      fc.asyncProperty(
        validPasswordArbitrary,
        async (password) => {
          // Property 1: Valid passwords pass validation
          const validationResult = passwordService.validatePassword(password);
          expect(validationResult.isSuccess).toBe(true);
          
          // Property 2: Hashed passwords can be verified with original password
          const hashedPassword = await passwordService.hashPassword(password);
          const verifyResult = await passwordService.verifyPassword(password, hashedPassword);
          expect(verifyResult).toBe(true);
          
          // Property 3: Hash should be different from original password
          expect(hashedPassword).not.toBe(password);
          
          // Property 4: Hash should be non-empty
          expect(hashedPassword.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  }, 60000); // 60 second timeout for bcrypt operations

  test('hashed password verification fails with wrong password', async () => {
    await fc.assert(
      fc.asyncProperty(
        validPasswordArbitrary,
        validPasswordArbitrary,
        async (password1, password2) => {
          // Skip if passwords are the same
          fc.pre(password1 !== password2);
          
          const hashedPassword = await passwordService.hashPassword(password1);
          const verifyResult = await passwordService.verifyPassword(password2, hashedPassword);
          
          // Wrong password should not verify
          expect(verifyResult).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  }, 60000); // 60 second timeout for bcrypt operations

  test('same password hashed twice produces different hashes', async () => {
    await fc.assert(
      fc.asyncProperty(
        validPasswordArbitrary,
        async (password) => {
          const hash1 = await passwordService.hashPassword(password);
          const hash2 = await passwordService.hashPassword(password);
          
          // Hashes should be different due to different salts
          expect(hash1).not.toBe(hash2);
          
          // But both should verify with the original password
          expect(await passwordService.verifyPassword(password, hash1)).toBe(true);
          expect(await passwordService.verifyPassword(password, hash2)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  }, 120000); // 120 second timeout for multiple bcrypt operations
});
