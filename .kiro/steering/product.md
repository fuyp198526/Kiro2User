---
inclusion: always
---

# Product Overview

This workspace uses spec-driven development with formal correctness guarantees through property-based testing.

## Development Methodology

All features follow a three-phase specification process:

1. **Requirements Phase**: Document user stories, acceptance criteria, and formal correctness properties
2. **Design Phase**: Define architecture, component interfaces, data models, and testing strategy
3. **Tasks Phase**: Create implementation checklist with requirement traceability

## Correctness Properties

Every feature must define formal correctness properties that hold for all valid inputs. These properties:

- Express invariants and guarantees the system must maintain
- Are validated through property-based tests (PBT) using fast-check
- Guide both design decisions and implementation
- Serve as executable specifications

## Code Quality Standards

- All code must be type-safe with TypeScript strict mode
- Security-critical operations (auth, crypto) require extra scrutiny
- Error handling must be explicit with typed Result/Either patterns
- Side effects should be isolated and clearly documented

## Testing Requirements

- Unit tests for individual components and functions
- Property-based tests for all correctness properties (minimum 100 iterations)
- Integration tests for cross-component interactions
- Property test comments must include: `// Feature: {feature-name}, Property {N}: {property-text}`

## Feature Organization

Features are self-contained modules under `src/{feature-name}/` with:

- Services layer for business logic
- Models layer for types and interfaces
- Clear separation of concerns
- Comprehensive test coverage in `tests/{feature-name}/`

## Current Features

- **user-authentication**: Credential-based auth with session management, password reset, rate limiting, and security logging
