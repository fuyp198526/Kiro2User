# Design Document: User Authentication

## Overview

The user authentication system provides secure credential-based authentication with session management and password reset capabilities. The design follows a token-based authentication pattern where successful login generates a session token that authorizes subsequent requests.

The system implements defense-in-depth security principles including:
- Rate limiting to prevent brute force attacks
- Secure password hashing using industry-standard algorithms
- Time-limited tokens for sessions and password resets
- Comprehensive security logging for audit trails
- Timing-safe comparisons to prevent timing attacks

The architecture separates concerns into distinct layers: authentication logic, session storage, token management, and security logging. This separation enables independent scaling, testing, and security hardening of each component.

## Architecture

The system follows a layered architecture with clear separation between components:

```mermaid
graph TD
    Client[Client Application]
    API[Authentication API Layer]
    Auth[Authentication Service]
    Session[Session Manager]
    Token[Token Manager]
    Password[Password Service]
    Logger[Security Logger]
    UserDB[(User Database)]
    SessionStore[(Session Store)]
    
    Client -->|HTTP Requests| API
    API --> Auth
    Auth --> Password
    Auth --> Session
    Auth --> Token
    Auth --> Logger
    Session --> SessionStore
    Auth --> UserDB
    Password --> UserDB
    Logger -->|Audit Events| LogStore[(Log Store)]
```

### Layer Responsibilities

**API Layer**: Handles HTTP requests, input validation, and response formatting. Translates between HTTP semantics and domain operations.

**Authentication Service**: Core business logic for login, logout, and credential verification. Orchestrates interactions between other services.

**Session Manager**: Manages session lifecycle including creation, validation, expiration, and invalidation. Abstracts session storage implementation.

**Token Manager**: Generates and validates cryptographically secure tokens for sessions and password resets. Handles token expiration logic.

**Password Service**: Handles password hashing, verification, validation against security requirements, and secure comparison operations.

**Security Logger**: Records all authentication-related events with structured data for audit and security monitoring.

## Components and Interfaces

### Authentication Service

```typescript
interface AuthenticationService {
  // Login with credentials, returns session token on success
  login(credentials: Credentials): Result<SessionToken, AuthError>
  
  // Validate session token and return user context
  validateSession(token: SessionToken): Result<UserContext, AuthError>
  
  // Invalidate session and end user access
  logout(token: SessionToken): Result<void, AuthError>
  
  // Initiate password reset flow
  requestPasswordReset(email: EmailAddress): Result<void, AuthError>
  
  // Complete password reset with token and new password
  resetPassword(token: ResetToken, newPassword: Password): Result<void, AuthError>
}

interface Credentials {
  username: string
  password: string
}

type AuthError = 
  | InvalidCredentials
  | AccountLocked
  | SessionExpired
  | InvalidToken
  | PasswordValidationFailed
  | RateLimitExceeded
```

### Session Manager

```typescript
interface SessionManager {
  // Create new session with 24-hour expiration
  createSession(userId: UserId): SessionToken
  
  // Validate session token and check expiration
  validateSession(token: SessionToken): Result<Session, SessionError>
  
  // Invalidate specific session
  invalidateSession(token: SessionToken): void
  
  // Invalidate all sessions for a user
  invalidateAllUserSessions(userId: UserId): void
  
  // Remove expired sessions from storage
  cleanupExpiredSessions(): void
}

interface Session {
  token: SessionToken
  userId: UserId
  createdAt: Timestamp
  expiresAt: Timestamp
}
```

### Token Manager

```typescript
interface TokenManager {
  // Generate cryptographically secure session token
  generateSessionToken(): SessionToken
  
  // Generate password reset token with 1-hour expiration
  generateResetToken(userId: UserId): ResetToken
  
  // Validate reset token and check expiration
  validateResetToken(token: ResetToken): Result<UserId, TokenError>
  
  // Invalidate reset token after use
  invalidateResetToken(token: ResetToken): void
}
```

### Password Service

```typescript
interface PasswordService {
  // Hash password using secure algorithm (bcrypt/argon2)
  hashPassword(password: Password): HashedPassword
  
  // Verify password against hash using timing-safe comparison
  verifyPassword(password: Password, hash: HashedPassword): boolean
  
  // Validate password meets security requirements
  validatePassword(password: Password): Result<void, ValidationError[]>
}

interface ValidationError {
  requirement: string
  message: string
}
```

### Rate Limiter

```typescript
interface RateLimiter {
  // Record failed login attempt
  recordFailedAttempt(identifier: string): void
  
  // Check if identifier is locked due to rate limiting
  isLocked(identifier: string): boolean
  
  // Get remaining attempts before lockout
  getRemainingAttempts(identifier: string): number
  
  // Record password reset request
  recordResetRequest(email: EmailAddress): void
  
  // Check if reset requests exceeded for email
  canRequestReset(email: EmailAddress): boolean
}
```

### Security Logger

```typescript
interface SecurityLogger {
  logLoginAttempt(event: LoginAttemptEvent): void
  logPasswordResetRequest(event: ResetRequestEvent): void
  logPasswordResetComplete(event: ResetCompleteEvent): void
  logSessionCreated(event: SessionCreatedEvent): void
  logLogout(event: LogoutEvent): void
}

interface LoginAttemptEvent {
  timestamp: Timestamp
  username: string
  sourceIp: IpAddress
  success: boolean
  failureReason?: string
}
```

## Data Models

### User

```typescript
interface User {
  id: UserId
  username: string
  email: EmailAddress
  passwordHash: HashedPassword
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

### Session

```typescript
interface Session {
  token: SessionToken
  userId: UserId
  createdAt: Timestamp
  expiresAt: Timestamp  // 24 hours from creation
}
```

### Password Reset Token

```typescript
interface PasswordResetToken {
  token: ResetToken
  userId: UserId
  createdAt: Timestamp
  expiresAt: Timestamp  // 1 hour from creation
  used: boolean
}
```

### Rate Limit Record

```typescript
interface RateLimitRecord {
  identifier: string  // username or email
  attempts: FailedAttempt[]
  lockUntil?: Timestamp
}

interface FailedAttempt {
  timestamp: Timestamp
  sourceIp: IpAddress
}
```

### Security Log Entry

```typescript
interface SecurityLogEntry {
  id: LogId
  timestamp: Timestamp
  eventType: SecurityEventType
  userId?: UserId
  username?: string
  email?: EmailAddress
  sourceIp: IpAddress
  sessionToken?: SessionToken
  success: boolean
  metadata: Record<string, any>
}

type SecurityEventType = 
  | 'login_attempt'
  | 'password_reset_request'
  | 'password_reset_complete'
  | 'session_created'
  | 'logout'
```

### Password Requirements

```typescript
interface PasswordRequirements {
  minLength: 8
  requireUppercase: true
  requireLowercase: true
  requireNumber: true
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I identified several redundancies:

- **2.1 and 2.4** both test that valid sessions authorize requests (combined into Property 2)
- **3.1 and 3.4** both test logout invalidation (3.4 is a consequence of 3.1, combined into Property 7)
- **6.1-6.4** test individual password requirements (combined into Property 17 for comprehensive validation)
- **5.7** is covered by requirement 6 properties (no separate property needed)

The following properties provide comprehensive, non-redundant coverage of all testable requirements:

### Property 1: Valid credentials create sessions

*For any* user with valid credentials (correct username and password), calling login should return a session token and create an active session in storage.

**Validates: Requirements 1.1**

### Property 2: Valid session tokens authorize requests

*For any* valid, non-expired session token, requests to protected resources should be authorized successfully.

**Validates: Requirements 2.1, 2.4**

### Property 3: Invalid credentials are rejected

*For any* user with invalid credentials (incorrect password), calling login should reject the attempt and return an error.

**Validates: Requirements 1.2**

### Property 4: Non-existent accounts return same error as invalid credentials

*For any* non-existent username, the login error message should be identical to the error message for invalid credentials, preventing user enumeration.

**Validates: Requirements 1.3**

### Property 5: Failed attempts are logged

*For any* failed login attempt, the security log should contain an entry with timestamp, username, source IP, and failure indication.

**Validates: Requirements 1.4, 7.1**

### Property 6: Session expiration is 24 hours

*For any* created session, the expiration timestamp should be exactly 24 hours after the creation timestamp.

**Validates: Requirements 1.6**

### Property 7: Logout invalidates sessions

*For any* valid session token, calling logout should immediately invalidate the session such that subsequent requests with that token are rejected.

**Validates: Requirements 3.1, 3.4**

### Property 8: Logout is idempotent

*For any* session token (valid or invalid), calling logout multiple times should always return success without error.

**Validates: Requirements 3.2**

### Property 9: Session invalidation removes from storage

*For any* session that is invalidated (via logout or expiration), the session token should be removed from active storage and not retrievable.

**Validates: Requirements 3.3, 2.5**

### Property 10: Expired tokens are rejected

*For any* session token that has passed its expiration time, requests using that token should be rejected with an authentication error.

**Validates: Requirements 2.2**

### Property 11: Invalid tokens are rejected

*For any* malformed or non-existent session token, requests using that token should be rejected with an authentication error.

**Validates: Requirements 2.3**

### Property 12: Password reset generates token for registered emails

*For any* registered email address, requesting a password reset should generate a password reset token with 1-hour expiration.

**Validates: Requirements 4.1, 4.2**

### Property 13: Password reset returns success for unregistered emails

*For any* unregistered email address, requesting a password reset should return a success response without generating a token, preventing email enumeration.

**Validates: Requirements 4.3**

### Property 14: Password reset tokens are sent via email

*For any* generated password reset token, the system should invoke the email service to send the token to the user's registered email address.

**Validates: Requirements 4.4**

### Property 15: Valid reset token updates password

*For any* valid, non-expired password reset token and valid new password, completing the reset should update the user's password such that login with the new password succeeds.

**Validates: Requirements 5.1**

### Property 16: Expired reset tokens are rejected

*For any* password reset token that has passed its expiration time, attempting to use it should be rejected with an error.

**Validates: Requirements 5.2**

### Property 17: Invalid reset tokens are rejected

*For any* malformed or non-existent password reset token, attempting to use it should be rejected with an error.

**Validates: Requirements 5.3**

### Property 18: Reset tokens are single-use

*For any* password reset token that has been successfully used, attempting to use it again should be rejected, ensuring tokens cannot be reused.

**Validates: Requirements 5.4**

### Property 19: Password reset invalidates all sessions

*For any* user who successfully resets their password, all previously active session tokens for that user should be invalidated and reject subsequent requests.

**Validates: Requirements 5.5**

### Property 20: Password validation enforces all requirements

*For any* password that violates one or more security requirements (length < 8, no uppercase, no lowercase, no number), the validation should fail and return specific error messages indicating which requirements are not met.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**

### Property 21: Valid passwords pass validation

*For any* password that meets all security requirements (length >= 8, contains uppercase, lowercase, and number), the validation should succeed.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4**

### Property 22: Login attempts are logged

*For any* login attempt (successful or failed), the security log should contain an entry with timestamp, username, source IP, and result.

**Validates: Requirements 7.1**

### Property 23: Password reset requests are logged

*For any* password reset request, the security log should contain an entry with timestamp, email address, and source IP.

**Validates: Requirements 7.2**

### Property 24: Password reset completion is logged

*For any* successful password reset, the security log should contain an entry with timestamp and user identifier.

**Validates: Requirements 7.3**

### Property 25: Session creation is logged

*For any* created session, the security log should contain an entry with timestamp, user identifier, and session token identifier.

**Validates: Requirements 7.4**

### Property 26: Logout is logged

*For any* logout request, the security log should contain an entry with timestamp and session token identifier.

**Validates: Requirements 7.5**

## Error Handling

### Error Categories

The system defines clear error categories with specific HTTP status codes and error messages:

**Authentication Errors (401 Unauthorized)**:
- `InvalidCredentials`: "Invalid username or password" (used for both wrong password and non-existent user)
- `SessionExpired`: "Your session has expired. Please log in again"
- `InvalidToken`: "Invalid or malformed authentication token"

**Authorization Errors (403 Forbidden)**:
- `AccountLocked`: "Account temporarily locked due to multiple failed login attempts. Try again in X minutes"
- `RateLimitExceeded`: "Too many requests. Please try again later"

**Validation Errors (400 Bad Request)**:
- `PasswordValidationFailed`: Includes specific list of unmet requirements
- `InvalidResetToken`: "Password reset token is invalid or has expired"

### Error Handling Principles

**Timing-Safe Comparisons**: All password and token comparisons use constant-time algorithms to prevent timing attacks that could leak information about valid usernames or tokens.

**Consistent Error Messages**: Invalid credentials and non-existent accounts return identical error messages to prevent user enumeration attacks.

**Rate Limiting**: Failed login attempts and password reset requests are rate-limited per identifier (username/email) to prevent brute force and denial of service attacks.

**Graceful Degradation**: If external services (email, logging) fail, the core authentication operations should still complete. Email failures are logged but don't block password reset requests. Logging failures are captured but don't prevent authentication operations.

**Token Expiration**: Expired tokens are treated as invalid and removed from storage during validation. A background cleanup process periodically removes expired sessions and reset tokens.

### Error Response Format

All errors follow a consistent JSON structure:

```json
{
  "error": {
    "code": "InvalidCredentials",
    "message": "Invalid username or password",
    "details": []
  }
}
```

For validation errors with multiple issues:

```json
{
  "error": {
    "code": "PasswordValidationFailed",
    "message": "Password does not meet security requirements",
    "details": [
      "Password must be at least 8 characters long",
      "Password must contain at least one uppercase letter"
    ]
  }
}
```

## Testing Strategy

### Dual Testing Approach

The authentication system requires both unit tests and property-based tests for comprehensive coverage:

**Unit Tests** focus on:
- Specific examples of valid and invalid inputs
- Edge cases (empty strings, special characters, boundary values)
- Integration points between components (mocking external services)
- Error conditions and error message formatting
- Rate limiting thresholds (5 failed attempts, 3 reset requests)

**Property-Based Tests** focus on:
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Invariants that must be maintained (session expiration times, token uniqueness)
- Round-trip properties (password hashing/verification)
- State transitions (login → logout, reset request → reset complete)

### Property-Based Testing Configuration

**Framework**: Use `fast-check` for JavaScript/TypeScript or `hypothesis` for Python

**Test Configuration**:
- Minimum 100 iterations per property test (due to randomization)
- Each property test must include a comment tag referencing the design property
- Tag format: `// Feature: user-authentication, Property {number}: {property_text}`

**Example Property Test Structure**:

```typescript
// Feature: user-authentication, Property 1: Valid credentials create sessions
test('valid credentials create sessions', () => {
  fc.assert(
    fc.property(
      fc.record({
        username: fc.string({ minLength: 1 }),
        password: fc.string({ minLength: 8 })
      }),
      async (credentials) => {
        // Setup: Create user with credentials
        const user = await createTestUser(credentials);
        
        // Act: Login with valid credentials
        const result = await authService.login(credentials);
        
        // Assert: Session token returned and session exists
        expect(result.isSuccess()).toBe(true);
        const session = await sessionManager.validateSession(result.value);
        expect(session.userId).toBe(user.id);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Test Data Generators

Property tests require generators for:
- Valid usernames (alphanumeric, 3-50 characters)
- Valid passwords (meeting all security requirements)
- Invalid passwords (violating specific requirements)
- Email addresses (valid format)
- Session tokens (cryptographically secure random strings)
- Reset tokens (cryptographically secure random strings)
- Timestamps (for testing expiration)
- IP addresses (for logging)

### Unit Test Coverage

Unit tests should cover:

1. **Login Flow**:
   - Successful login with valid credentials
   - Failed login with wrong password
   - Failed login with non-existent user
   - Account lockout after 5 failed attempts
   - Account unlock after 15 minutes
   - Session token format and uniqueness

2. **Session Management**:
   - Session validation with valid token
   - Session rejection with expired token
   - Session rejection with invalid token
   - Session cleanup of expired sessions

3. **Logout Flow**:
   - Logout with valid session
   - Logout with invalid session (idempotency)
   - Session removal from storage

4. **Password Reset Flow**:
   - Reset request with registered email
   - Reset request with unregistered email
   - Reset completion with valid token
   - Reset rejection with expired token
   - Reset rejection with invalid token
   - Token invalidation after use
   - Session invalidation after reset
   - Rate limiting (3 requests per hour)

5. **Password Validation**:
   - Each individual requirement (length, uppercase, lowercase, number)
   - Multiple violations at once
   - Error message specificity

6. **Security Logging**:
   - All event types logged with required fields
   - Log entries contain correct data
   - Logging failures don't block operations

### Integration Testing

Integration tests should verify:
- End-to-end authentication flows
- Database persistence and retrieval
- Email service integration (with mocked SMTP)
- Rate limiter storage (Redis/in-memory)
- Security log storage and querying
- Concurrent session management
- Token collision handling (extremely rare but possible)

### Security Testing

Security-focused tests should verify:
- Timing-safe password comparison (no timing leaks)
- Password hashes are never logged or exposed
- Tokens are cryptographically secure (sufficient entropy)
- Rate limiting prevents brute force attacks
- User enumeration is prevented (consistent error messages)
- Session fixation is prevented (new token on login)
- CSRF protection (if using cookies)

### Performance Testing

Performance tests should verify:
- Login latency under normal load
- Session validation latency
- Database query performance with large user base
- Rate limiter performance under high load
- Log ingestion performance

### Test Environment

Tests should run against:
- In-memory database for unit tests (fast, isolated)
- Test database for integration tests (realistic, persistent)
- Mocked external services (email, logging) for unit tests
- Real external services for integration tests (with test accounts)

