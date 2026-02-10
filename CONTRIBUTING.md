# Contributing to Terrarium

Thank you for your interest in contributing to Terrarium! This document provides guidelines for contributing to the project.

## Code of Conduct

Be respectful, constructive, and collaborative. We're building a standard that the community can trust.

## How to Contribute

### Reporting Issues

- Check existing issues first
- Provide clear reproduction steps
- Include relevant logs, screenshots, or videos
- Tag appropriately (bug, enhancement, documentation, etc.)

### Adding Provider Twins

We welcome new provider implementations! Focus on platforms commonly used in agentic workflows:

**High Priority:**
- Issue trackers (Jira, Linear, Asana)
- Cloud platforms (AWS, GCP, Azure)
- Developer tools (GitLab, Bitbucket)
- Communication (Discord, Microsoft Teams)

**Guidelines:**
1. Use authentic design systems when available
2. Implement core workflows (signup, login, primary actions)
3. Include 3-5 test scenarios
4. Add comprehensive README in provider directory
5. Follow existing provider structure

### Writing Test Scenarios

Scenarios should:
- Be deterministic and reproducible
- Cover common and edge cases
- Include clear success criteria
- Be documented with expected outcomes

### Improving Documentation

- Fix typos, improve clarity
- Add examples and use cases
- Update outdated information
- Translate to other languages

## Development Workflow

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/provider-slack`
3. **Make your changes**
4. **Test thoroughly**: Ensure all scenarios pass
5. **Commit with clear messages**: "Add Slack provider twin with 4 scenarios"
6. **Push to your fork**: `git push origin feature/provider-slack`
7. **Open a Pull Request**

## Pull Request Guidelines

**PR Title Format:**
- `[Provider] Add <platform> twin`
- `[Scenario] Add <workflow> test for <provider>`
- `[Docs] Update <section> documentation`
- `[Fix] Resolve <issue> in <component>`

**PR Description Should Include:**
- What changed and why
- Screenshots/videos for UI changes
- Test results (pass rates, metrics)
- Any breaking changes
- Related issues (Fixes #123)

## Code Standards

### General
- Use clear, descriptive variable names
- Comment complex logic
- Keep functions focused and small
- Follow existing code style

### Providers
- Frontend: React + provider's design system
- Backend: Express + SQLite
- State: Isolated per-provider database
- Ports: Follow convention (3001/3002, 3003/3004, etc.)

### Scenarios
- JSON format, no custom DSLs
- Use semantic selectors (aria labels, data-testid)
- Include timeouts and retry logic
- Document expected state changes

## Testing

Before submitting:
```bash
# Start provider
./start-<provider>.sh

# Run scenario tests
npm run test -- --provider <provider>

# Check metrics
npm run metrics -- --provider <provider>
```

## Legal Requirements

### Trademark Compliance
- **Never use protected logos or brand assets**
- Reference platforms clearly but respectfully
- Use generic naming in code (git-platform not github)
- Add attribution in provider README
- Follow nominative fair use principles

### License
- All contributions must be compatible with Apache 2.0
- Include copyright header in new files:
  ```javascript
  /*
   * Copyright 2026 Tanwa Arpornthip and Joy
   * SPDX-License-Identifier: Apache-2.0
   */
  ```

### Attribution
- If you contribute significant code, add your name to NOTICE file
- Sign commits with your real name (no pseudonyms for legal clarity)

## Community

- **Discussions**: GitHub Discussions for questions and ideas
- **Issues**: GitHub Issues for bugs and feature requests
- **PRs**: GitHub Pull Requests for code contributions

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Acknowledged in release notes
- Invited to maintainer team if consistently active

## Questions?

Open a discussion or reach out to maintainers. We're here to help!

---

**Thank you for helping make Terrarium the standard for agentic browser testing!** 🌿
