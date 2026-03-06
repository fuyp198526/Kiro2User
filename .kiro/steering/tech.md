# Technology Stack

## Language & Runtime

- **TypeScript**: Primary implementation language with strict type checking enabled
- **Node.js**: Runtime environment

## Testing Frameworks

- **Jest or Vitest**: Unit and integration testing
- **fast-check**: Property-based testing for JavaScript/TypeScript
- **hypothesis**: Alternative PBT framework for Python implementations

## Security & Cryptography

- **bcrypt or argon2**: Password hashing algorithms
- **crypto.randomBytes**: Cryptographically secure token generation
- Timing-safe comparison utilities for password/token verification

## Storage (Initial Implementation)

- **In-memory storage**: Used for MVP with Map data structures
- Can be replaced with Redis or database for production

## Common Commands

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode (manual only - not for automation)
npm test -- --watch

# Run specific test file
npm test path/to/test.spec.ts

# Run property-based tests with verbose output
npm test -- --verbose
```

### Build

```bash
# Compile TypeScript
npm run build

# Type checking only
npm run type-check
```

### Development

```bash
# Start development server (run manually in terminal)
npm run dev

# Run linter
npm run lint

# Fix linting issues
npm run lint:fix
```

## Property-Based Testing Configuration

- Minimum 100 iterations per property test
- Each property test must include comment tag: `// Feature: {feature-name}, Property {N}: {property-text}`
- Use structured test organization matching design document properties
