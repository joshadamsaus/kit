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

With AI you can produce significantly more code than previously possible, this introduces an interesting problem. "How can you trust that everything is working correctly?" Without having to review every line of code and manually test all the possible all the edge cases on the running application.

This document attempts to present a solution to this problem by implementing a **behavioural** testing approach of the **public interface** of a **complete running application**. With **supplementary intergration and unit tests** of code that cannout be reliably tested in this manner.

## Requirements

To address this problem, the solution should meet the following requirements:

- Replace manually testing the entire application.
- Let people and agents change any code behind them without breaking the tests.
- Non-tautological: Dont simply prove the "code does what the code does" in a different format.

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

**Quick tests** - the exceptions (Vitest or other). They call a service, a function or some other code. For cases that fall outside the behavioural tests, for example:

- Code with many cases: Such as complex pattern matching rules for email domain blocking.
- Errors only a developer sees: E.g. for invalid data validation.

## Process

1. Ask youself, what should I test?

```md
Would I manually test this before releasing it?
```

**No** - don't test it.

**Yes** - can I check it by using the app?

- **Yes** - write an end-to-end test.
- **No, or it has too many cases** - write a quick test.

2. Define test edge cases - think through and list all the edge cases you would test by hand.

3. Write & run the tests.

4. Work through each broken test one at a time: Fix the error, run the tests, repeat until fixed.

5. Break the code on purpose, and check each test fails.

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

### Implementation

## Folders and Files

Sample folder and file structure for configuring this is presented below.

<TODO - please clean up the diagram below in a concise manner.>

```
packages/
├── organisations/
│   └── src/domain/
│       ├── organisation.service.ts
│       └── organisation.service.test.ts   // Quick tests, only if needed
|   └── tests/
        ├── app/                            // The smallest app that uses the package
        └── e2e/                            // One file per page, endpoint or command
└── organisations-tests/                    // alternatively lift the tests out of the package
    ├── app/
    └── e2e/
apps/
└── cli/   // the same test structure is followed for an app
```

## Golden reference

[`packages/cms-tests`](https://github.com/joshadamsaus/kit/tree/main/packages/cms-tests), and the quick tests in [`packages/cms`](https://github.com/joshadamsaus/kit/tree/main/packages/cms).

## References

- [Next.js: AGENTS.md](https://github.com/vercel/next.js/blob/canary/AGENTS.md), "Test writing expectations"
- [Playwright: Best Practices](https://playwright.dev/docs/best-practices)
- [Matt Pocock: tdd skill](https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd)
- [Lauren Tan: pstack](https://github.com/cursor/plugins/tree/main/pstack), "Test Behavior, Not Implementation" and "Prove It Works"
- For the opposite view, [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html)
