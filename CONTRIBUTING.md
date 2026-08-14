# Contributing to VibeSync

Thank you for your interest in contributing! This document outlines the process for contributing to the project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Commit Messages](#commit-messages)
- [Testing](#testing)

## 🤝 Code of Conduct

This project adheres to a Code of Conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to the maintainers.

## 🚀 Getting Started

1. **Fork** the repository
2. **Clone** your fork locally
   ```bash
   git clone https://github.com/YOUR_USERNAME/vibesyrc.git
   cd vibesyrc
   ```
3. **Install dependencies**
   ```bash
   pnpm install
   ```
4. **Set up environment variables**
   ```bash
   cp apps/web/.env.example apps/web/.env.local
   cp apps/api/.env.example apps/api/.env
   # Edit with your local credentials
   ```
5. **Start development**
   ```bash
   pnpm dev
   ```

## 🔄 Development Workflow

### Branch Naming

| Type | Format | Example |
|------|--------|---------|
| Feature | `feature/short-description` | `feature/voice-upload-progress` |
| Bug Fix | `fix/short-description` | `fix/websocket-reconnect` |
| Refactor | `refactor/short-description` | `refactor/trpc-router-split` |
| Docs | `docs/short-description` | `docs/api-documentation` |
| Chore | `chore/short-description` | `chore/update-dependencies` |

### Making Changes

1. Create a new branch from `main`
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. Make your changes with clear, focused commits
3. Run quality checks before pushing
   ```bash
   pnpm lint
   pnpm typecheck
   pnpm build
   ```
4. Push to your fork
   ```bash
   git push origin feature/your-feature-name
   ```

## 📝 Pull Request Process

### Before Submitting

- [ ] All tests pass locally
- [ ] Code follows project style guide
- [ ] TypeScript compiles without errors
- [ ] ESLint passes without warnings
- [ ] Changes are documented (README, comments, etc.)
- [ ] Related issues are linked in PR description

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update
- [ ] Refactor

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Lint passes
- [ ] Typecheck passes
- [ ] Build succeeds
- [ ] No console.log left in code
- [ ] No hardcoded credentials
```

### Review Process

1. At least one maintainer review required
2. All CI checks must pass
3. Conflicts with `main` must be resolved
4. Squash and merge preferred

## 🎨 Coding Standards

### TypeScript

- Use strict mode (`"strict": true`)
- Prefer `type` over `interface` for unions/intersections
- Use Zod schemas for runtime validation
- Avoid `any` - use `unknown` or proper types
- Enable `noUncheckedIndexedAccess`

### React / Next.js

- Use Server Components by default
- Mark Client Components with `'use client'`
- Use `clsx` for conditional classes
- Follow Tailwind CSS conventions
- Prefer composition over inheritance

### API (Fastify / tRPC)

- Use tRPC procedures with proper input validation
- Return typed responses
- Handle errors with TRPCError codes
- Use Prisma transactions for multi-step operations

### Git Commits

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

| Type | Description |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation |
| `style` | Formatting |
| `refactor` | Code restructuring |
| `test` | Adding tests |
| `chore` | Maintenance |

**Examples:**
```
feat(voice): add upload progress indicator
fix(api): resolve websocket reconnection issue
docs(readme): update environment variables
refactor(trpc): split router into modules
```

### Code Style

```bash
# Auto-format
pnpm format

# Check style
pnpm lint
```

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Watch mode
pnpm test:watch

# Coverage
pnpm test:coverage
```

### Test Guidelines

- Write tests for new features
- Test edge cases and error paths
- Use descriptive test names
- Keep tests isolated and deterministic

## 📦 Release Process

1. Maintainers create release branch
2. Version bump in `package.json` files
3. Generate changelog
4. Create GitHub Release
5. CI/CD deploys to production

## 💬 Questions?

- Open a [Discussion](https://github.com/yourusername/vibesyrc/discussions)
- Check existing [Issues](https://github.com/yourusername/vibesyrc/issues)
- Contact maintainers

---

Thank you for contributing to VibeSync! 🎵