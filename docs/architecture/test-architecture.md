---
title: Test Architecture
description: How to test a package or app, so nobody has to check it by hand.
createdAt: "2027-01-01"
updatedAt: "2027-01-01"
version: "1.0.0"
order: 2
authors: [josh]
draft: false
related: []
---

# Test Architecture

## Purpose

With AI you can produce significantly more code than previously possible. This introduces an interesting problem: how can you trust that everything is working correctly, without having to review every line of code and manually test all the possible edge cases on the running application?

This document attempts to present a solution to this problem: **behavioural** tests of the **public interface** of a **complete running application**, with **supplementary integration and unit tests** for code that cannot be reliably tested in this manner.

## Requirements

To address this problem, the solution should meet the following requirements:

- Replace manually testing the entire application.
- Let people and agents change how the code works inside without breaking the tests.
- Non-tautological: Don't simply prove the "code does what the code does" in a different format.

## Solution

### Behavioural Tests

**End-to-end tests** - the main tests. They use the running app from the outside:

| Application Type  | Test it with                        |
| ----------------- | ----------------------------------- |
| Website           | A browser (Playwright)              |
| API               | HTTP requests to the running server |
| CLI               | Commands to the compiled program    |
| Component library | The component, rendered on a page   |

### Supplementary Tests

**Quick tests** - the exceptions (Vitest or other). They call a service, a function or some other code directly, for cases that fall outside the behavioural tests. For example:

- Code with many cases: such as complex pattern matching rules for email domain blocking.
- Errors only a developer sees: such as when a content file is invalid.

## Process

1. Ask yourself, what should I test?

```md
Would I manually test this before releasing it?
```

**No** - don't test it.

**Yes** - can I check it by using the app?

- **Yes** - write an end-to-end test.
- **No, or it has too many cases** - write a quick test.

2. Define the test cases - think through and list all the edge cases you would test by hand.

3. Write & run the tests.

4. Work through each failing test one at a time: fix the code, run the tests, repeat until they pass.

5. Break the code on purpose, and check that a test fails each time.

### General Rules

#### Rule 1 – Type the expected answer

```md
Does the test work out the answer the same way the code does? Write the answer in instead.
```

#### Rule 2 – Test what it does, not how

```md
If the behaviour broke, would the test fail? No -> it proves nothing.
If I only renamed a function or split a file, would it still pass? No -> test from further out.
```

#### Rule 3 – Use the real thing

Use real files and a local database. Only replace services that cost money or that you don't control, e.g. payments or AI models.

#### Rule 4 – Don't test someone else's code

```md
Would this only fail if Zod, React or the framework broke? Delete it.
```

#### Rule 5 – Check each thing once

```md
Does an end-to-end test already catch this? Delete the quick test.
```

## Implementation

### Folders and Files

A sample folder and file structure is presented below.

```
packages/
├── organisations/
│   ├── src/domain/
│   │   ├── organisation.service.ts
│   │   └── organisation.service.test.ts   // Quick tests, only if needed
│   └── tests/                             // Option 1: inside the package
│       ├── app/                           // The smallest app that uses the package
│       └── e2e/                           // One file per page, endpoint or command
└── organisations-tests/                   // Option 2: in their own package
    ├── app/
    └── e2e/
apps/
└── cli/
    ├── src/
    └── tests/
        └── e2e/                           // No test app needed, as the tests run the real one
```

```md
Does the test app need its own dependencies?, e.g. to install Next.js? Yes -> option 2. No -> option 1.
```

## Golden reference

[`packages/cms-tests`](https://github.com/joshadamsaus/kit/tree/main/packages/cms-tests), and the quick tests in [`packages/cms`](https://github.com/joshadamsaus/kit/tree/main/packages/cms).

## References

- [Next.js: AGENTS.md](https://github.com/vercel/next.js/blob/canary/AGENTS.md), "Test writing expectations"
- [Playwright: Best Practices](https://playwright.dev/docs/best-practices)
- [Matt Pocock: tdd skill](https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd)
- [Lauren Tan: pstack](https://github.com/cursor/plugins/tree/main/pstack), "Test Behavior, Not Implementation" and "Prove It Works"
- For the opposite view, [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html)
- Turborepo [doesn't support](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository) a package inside another package.
