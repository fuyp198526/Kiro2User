/**
 * Core type definitions for the user authentication system
 */

// Branded types for type safety
export type UserId = string & { readonly __brand: 'UserId' };
export type SessionToken = string & { readonly __brand: 'SessionToken' };
export type ResetToken = string & { readonly __brand: 'ResetToken' };
export type HashedPassword = string & { readonly __brand: 'HashedPassword' };
export type EmailAddress = string & { readonly __brand: 'EmailAddress' };
export type IpAddress = string & { readonly __brand: 'IpAddress' };
export type LogId = string & { readonly __brand: 'LogId' };
export type Timestamp = number & { readonly __brand: 'Timestamp' };

// Helper functions to create branded types
export const UserId = (id: string): UserId => id as UserId;
export const SessionToken = (token: string): SessionToken => token as SessionToken;
export const ResetToken = (token: string): ResetToken => token as ResetToken;
export const HashedPassword = (hash: string): HashedPassword => hash as HashedPassword;
export const EmailAddress = (email: string): EmailAddress => email as EmailAddress;
export const IpAddress = (ip: string): IpAddress => ip as IpAddress;
export const LogId = (id: string): LogId => id as LogId;
export const Timestamp = (ts: number): Timestamp => ts as Timestamp;

// User model
export interface User {
  id: UserId;
  username: string;
  email: EmailAddress;
  passwordHash: HashedPassword;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Session model
export interface Session {
  token: SessionToken;
  userId: UserId;
  createdAt: Timestamp;
  expiresAt: Timestamp;
}

// Credentials for login
export interface Credentials {
  username: string;
  password: string;
}

// Password reset token model
export interface PasswordResetToken {
  token: ResetToken;
  userId: UserId;
  createdAt: Timestamp;
  expiresAt: Timestamp;
  used: boolean;
}

// Rate limiting models
export interface FailedAttempt {
  timestamp: Timestamp;
  sourceIp: IpAddress;
}

export interface RateLimitRecord {
  identifier: string;
  attempts: FailedAttempt[];
  lockUntil?: Timestamp;
}

// Password requirements
export interface PasswordRequirements {
  minLength: 8;
  requireUppercase: true;
  requireLowercase: true;
  requireNumber: true;
}

// Password validation error
export interface ValidationError {
  requirement: string;
  message: string;
}
// User context returned after session validation
export interface UserContext {
  userId: UserId;
  username: string;
  email: EmailAddress;
}

// Security logging models
export type SecurityEventType =
  | 'login_attempt'
  | 'password_reset_request'
  | 'password_reset_complete'
  | 'session_created'
  | 'logout';

export interface SecurityLogEntry {
  id: LogId;
  timestamp: Timestamp;
  eventType: SecurityEventType;
  userId?: UserId;
  username?: string;
  email?: EmailAddress;
  sourceIp: IpAddress;
  sessionToken?: SessionToken;
  success: boolean;
  metadata: Record<string, any>;
}

export interface LoginAttemptEvent {
  timestamp: Timestamp;
  username: string;
  sourceIp: IpAddress;
  success: boolean;
  failureReason?: string;
}

export interface ResetRequestEvent {
  timestamp: Timestamp;
  email: EmailAddress;
  sourceIp: IpAddress;
}

export interface ResetCompleteEvent {
  timestamp: Timestamp;
  userId: UserId;
}

export interface SessionCreatedEvent {
  timestamp: Timestamp;
  userId: UserId;
  sessionToken: SessionToken;
}

export interface LogoutEvent {
  timestamp: Timestamp;
  sessionToken: SessionToken;
}
