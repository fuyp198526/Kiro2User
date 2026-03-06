# Project Structure

## Spec-Driven Development Organization

All features follow a structured specification process located in `.kiro/specs/{feature-name}/`:

```
.kiro/
├── specs/
│   └── {feature-name}/
│       ├── .config.kiro          # Spec metadata (type, workflow)
│       ├── requirements.md       # User stories, acceptance criteria, correctness properties
│       ├── design.md            # Architecture, interfaces, data models, testing strategy
│       └── tasks.md             # Implementation task breakdown
└── steering/
    ├── product.md               # Product overview and methodology
    ├── tech.md                  # Tech stack and common commands
    └── structure.md             # This file
```

## Implementation Structure (Recommended)

When implementing features, follow a layered architecture:

```
src/
├── {feature-name}/
│   ├── services/                # Business logic layer
│   │   ├── {Feature}Service.ts
│   │   └── index.ts
│   ├── managers/                # State and lifecycle management
│   │   ├── {Resource}Manager.ts
│   │   └── index.ts
│   ├── models/                  # Data models and types
│   │   ├── types.ts
│   │   └── interfaces.ts
│   ├── utils/                   # Utility functions
│   │   └── helpers.ts
│   └── api/                     # HTTP/API layer
│       ├── routes.ts
│       └── handlers.ts
├── shared/                      # Shared utilities across features
│   ├── errors/
│   ├── logging/
│   └── config/
└── index.ts

tests/
├── {feature-name}/
│   ├── unit/                    # Unit tests for individual components
│   ├── property/                # Property-based tests
│   └── integration/             # Integration tests
└── helpers/                     # Test utilities and fixtures
```

## Spec File Conventions

### Requirements Document

- **Glossary**: Define all domain terms used in requirements
- **User Stories**: Format: "As a {role}, I want {goal}, so that {benefit}"
- **Acceptance Criteria**: Use WHEN/THEN/IF format for clarity
- **Correctness Properties**: Formal statements that must hold for all valid inputs

### Design Document

- **Architecture**: Include mermaid diagrams showing component relationships
- **Interfaces**: TypeScript interfaces for all major components
- **Data Models**: Complete type definitions with field descriptions
- **Correctness Properties**: Numbered properties with validation mappings
- **Testing Strategy**: Dual approach with unit tests and property-based tests

### Tasks Document

- **Task Format**: Use markdown checkboxes with hierarchical numbering
- **Optional Tasks**: Mark with `*` after checkbox (e.g., `- [ ]* Optional task`)
- **Requirement Traceability**: Each task references specific requirements
- **Property Test Tags**: Include comment format for property tests

## Naming Conventions

- **Feature names**: kebab-case (e.g., `user-authentication`)
- **TypeScript files**: PascalCase for classes (e.g., `AuthService.ts`)
- **Test files**: Match source file with `.spec.ts` or `.test.ts` suffix
- **Interfaces**: PascalCase with descriptive names (e.g., `AuthenticationService`)
- **Types**: PascalCase for type aliases (e.g., `SessionToken`)
