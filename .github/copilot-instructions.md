# GitHub Copilot Instructions

## Repository Context

This is the K6 Script Validator Service, a security-focused TypeScript/Node.js service that validates user-submitted K6 performance testing scripts for security vulnerabilities and compliance before execution.

## Core Functionality

### Security Validation Service
- **Primary Purpose**: Defensive security validation of K6 scripts
- **Never executes scripts**: Only analyzes and validates them
- **Security-first approach**: All suggestions must prioritize security

### Key Security Areas
1. **Obfuscated Code Detection**: Base64, Unicode escapes, high entropy content
2. **Injection Prevention**: XSS, SQL injection, command injection, path traversal
3. **Dynamic Code Blocking**: Prevent eval(), Function(), and similar dangerous patterns
4. **Module Restrictions**: Block dangerous Node.js modules and browser APIs
5. **Resource Limits**: Validate script size, VUs, iterations, complexity

## Code Style Guidelines

### TypeScript Patterns
- Use strict TypeScript types throughout
- Prefer interfaces over types for object shapes
- Use enums for constants when appropriate
- Always handle error cases explicitly
- Use meaningful variable and function names

### Security-First Development
- All user input must be validated and sanitized
- Use RE2 for regex operations (safer than native regex)
- Never execute or eval user-provided code
- Log security events for monitoring
- Fail securely (deny by default)

### Testing Requirements
- Write tests for all security validation logic
- Include both positive and negative test cases
- Test edge cases and boundary conditions
- Maintain high test coverage (>90%)
- Use descriptive test names that explain the scenario

## Architecture Patterns

### File Organization
- `src/utils/` - Pure utility functions
- `src/middleware/` - Express middleware
- `src/routes/` - API endpoint handlers
- `src/types/` - TypeScript type definitions
- `src/constants/` - Static configuration and patterns
- `src/__tests__/` - Test files co-located with source

### Error Handling
- Use structured error responses
- Include validation details in error messages
- Log errors with appropriate severity levels
- Return consistent error format across endpoints

### Validation Pipeline
1. **Input Validation**: Validate request structure and types
2. **Security Analysis**: Check for malicious patterns
3. **Resource Analysis**: Verify resource usage limits
4. **K6 Compliance**: Check K6-specific requirements
5. **Response Building**: Format validation results

## Security Considerations

### Critical Security Rules
- **Never execute user code**: This service only analyzes scripts
- **Validate all inputs**: Use Zod or similar for request validation
- **Sanitize outputs**: Prevent information leakage in responses
- **Rate limiting**: Implement to prevent abuse
- **Audit logging**: Log all validation attempts

### Dangerous Patterns to Block
```typescript
// High-risk patterns that should always be blocked
- /\beval\s*\(/
- /Function\s*\(/
- /\bexec\s*\(/
- /require\s*\(\s*['"][^'"]*['"]\s*\)/
- /import\s*\(\s*['"][^'"]*['"]\s*\)/
```

### Safe Coding Practices
- Use parameterized queries if database interaction is added
- Implement proper CORS policies
- Use HTTPS in production
- Validate content types
- Implement request size limits

## Dependencies and Patterns

### Key Dependencies
- **express**: Web framework
- **re2**: Safe regex operations
- **acorn**: JavaScript AST parsing
- **zod**: Runtime type validation
- **jest**: Testing framework
- **dd-trace**: DataDog tracing

### Patterns to Follow
- Middleware-based request processing
- Functional programming for utility functions
- Dependency injection for testability
- Configuration-driven validation limits
- Structured logging with context

### Patterns to Avoid
- Global state mutation
- Synchronous file operations
- Direct database queries (use proper ORM/query builder)
- Hardcoded configuration values
- Inline SQL or code generation

## API Design Guidelines

### Request/Response Format
- Use JSON for all API communication
- Include validation details in responses
- Provide helpful error messages
- Return appropriate HTTP status codes
- Include request IDs for tracing

### Endpoint Patterns
```typescript
// Validation endpoint structure
POST /api/v1/validate
{
  "script": "string (K6 script content)",
  "options": {
    "maxScriptSize": "number",
    "maxVUs": "number",
    // ... other validation options
  }
}

// Response structure
{
  "valid": "boolean",
  "errors": "string[]",
  "warnings": "string[]", 
  "message": "string",
  "details": "object"
}
```

## Development Workflow

### Test-Driven Development (TDD) - MANDATORY

**ALWAYS start with tests first** - This is non-negotiable for this codebase.

#### TDD Workflow
1. **Red**: Write a failing test that describes the desired behavior
2. **Green**: Write the minimal code to make the test pass
3. **Refactor**: Clean up code while keeping tests green
4. **Repeat**: Continue cycle for each small feature increment

#### TDD Guidelines
- **Write tests before implementation**: Never write production code without a failing test
- **One test at a time**: Focus on single behavior per test
- **Minimal implementation**: Write only enough code to pass the current test
- **Comprehensive coverage**: Cover happy path, edge cases, and error conditions
- **Test naming**: Use descriptive names that explain the behavior being tested

#### Code Reuse Strategy
- **Survey existing code first**: Always check if similar functionality already exists
- **Extend before creating**: Prefer extending existing functions over writing new ones
- **Extract common patterns**: When you see duplication, extract into shared utilities
- **Follow existing conventions**: Match patterns, naming, and structure of existing code

### Feature Development Process

#### Planning Phase
1. **Create TODO plan**: Break down feature into small, manageable tasks
2. **Small iterations**: Prefer 20-30 line commits for clarity and reviewability
   - **Exceptions allowed**: For refactoring, adding comprehensive tests, or implementing complex features, larger commits are acceptable. Use clear commit messages and ensure each commit is logically atomic.
3. **Clear descriptions**: One-line commit messages without Claude credentials
4. **Test strategy**: Plan test cases before writing any code

#### Implementation Phase
1. **Start with tests**: Write failing tests that define expected behavior
2. **Minimal implementation**: Write just enough code to pass tests
3. **Incremental commits**: Commit after each small working increment
4. **Continuous validation**: Run tests after every change

### Git Workflow Best Practices

#### Commit Management
- **Small, focused commits**: 20-30 lines per commit maximum
- **One-line descriptions**: Clear, concise commit messages
- **Simple format**: Use straightforward commit messages like "Add user validation logic"
- **Atomic changes**: Each commit should represent one logical change
- **Test after each commit**: Ensure tests pass after every commit

### When Adding New Features
1. **Write failing tests first** (TDD approach)
2. **Survey existing code**: Check if similar functionality already exists
3. **Implement minimal code**: Write only enough to make tests pass
4. **Refactor while green**: Clean up code while keeping tests passing
5. **Commit incrementally**: Small commits with clear descriptions
6. **Run all validations**: Ensure tests, linting, and type checking pass

### When Fixing Bugs
1. **Add test case that reproduces the bug** (TDD approach)
2. **Fix the underlying issue** with minimal changes
3. **Verify fix doesn't break existing functionality**
4. **Consider security implications**
5. **Commit with clear description** of what was fixed

### Code Review Checklist
- **TDD Compliance**: Are there tests that drove the implementation?
- **Security**: Does this introduce any security risks?
- **Testing**: Are there adequate tests for the changes?
- **Performance**: Will this impact response times?
- **Maintainability**: Is the code clear and well-structured?
- **Code Reuse**: Could existing code have been reused or extended?
- **Documentation**: Are breaking changes documented?

## Integration Context

This service is designed to be called by loadrunner services before executing K6 scripts:

```typescript
// Integration pattern
const validateScript = async (script: string) => {
  const response = await fetch('/api/v1/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ script })
  });
  
  const result = await response.json();
  if (!result.valid) {
    throw new ValidationError(result.errors);
  }
  return result;
};
```

## Important Notes

- **Defensive Security Only**: This service is for validating scripts, not bypassing security
- **No Script Execution**: Never suggest code that executes user scripts
- **K6 Focus**: All validation logic should be K6-specific and appropriate
- **Resource Awareness**: Consider memory and CPU impact of validation logic
- **Monitoring Integration**: Include DataDog tracing in new features