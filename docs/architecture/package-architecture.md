---
title: Package Architecture
description: How to structure a domain as one package that any app can use.
createdAt: "2027-01-01"
updatedAt: "2027-01-02"
version: "1.0.0"
order: 1
authors: [josh]
draft: false
related: []
---

# Package Architecture

## Purpose

Define a golden reference for structuring one package, so every package after it can follow the same pattern, whatever its domain. Enabling manageable code scaling.

In a complex codebase, the code for one domain (e.g. organisations) tends to get scattered over time. A service starts out in an API. Then a client needs its data structure, so the types move to a shared `types` package. Then web, mobile and desktop apps need to display it, so its components end up in a `ui` package or in each app. This makes the domain:

- Hard to understand and change, as you have to find all the pieces first.
- Hard to share, as a second app can't use logic that lives inside the first.
- Hard to test end to end.

This is closely related to [Code Sharing Architecture](https://github.com/joshadamsaus/kit/blob/main/docs/architecture/code-sharing-architecture.md). Moving code to a shared repository is much easier when all the pieces of a domain move together.

This document attempts to solve this problem using **domain packages**: one package per domain, with its own data, domain and presentation layers. This means we have:

- Locality of Functionality: The data structures, repositories, services, public interfaces and tests are stored together, for people and for agents.
- Sharability: Any app can use the whole domain, or only the layers it needs.

A few nice to haves when doing this:

- The logic doesn't depend on a framework, so a website, API, CLI or desktop app can use it.
- The logic can be tested without starting an app.

## Solution

The package structure is best communicated by the following diagram:

```mermaid
flowchart TB
    Apps["Apps<br/>Next.js, NestJS, CLI"]
    Tests["End-to-end test package"]
    subgraph organisations [organisations package]
        direction LR
        Presentation["presentation<br/>public interfaces e.g. components"] --> Domain["domain<br/>service"] --> Data["data<br/>document, repository"]
    end
    Users["users package"]
    Ui["ui package"]

    Apps --> organisations
    Tests --> organisations
    organisations --> Users
    organisations --> Ui
```

An arrow means "imports". Every domain package has the same layers inside, and an app imports only the ones it needs: a website uses the components and the service, an API only the service.

### Layers

Based on the upcoming `principals`, `service-design` and `ui-library` architecture documents.

**Data layer** - `data/`

- **Document** - the Zod schema and its type. The single definition of the data's shape.
- **Repository** - reads, writes and validates documents. No business rules.

**Domain layer** - `domain/`

- **Service** - business rules and error handling, with the repository passed in. It throws its own errors, and the app turns them into e.g. an HTTP status.
- **Orchestrator** - a service that coordinates other services.
- **Calculator** - plain functions that work something out from their inputs. It doesn't read or write anything, so it's easy to test when there are many cases.

**Presentation layer** - `presentation/`

How people or other programs use the domain. Only add what more than one app would share. Generic components or code belong in a separate package e.g. `ui`.

| Used by | Example                                         |
| ------- | ----------------------------------------------- |
| Website | React component: `organisation-card.tsx`        |
| Mobile  | React Native component: `organisation-card.tsx` |
| API     | NestJS controller: `organisation.controller.ts` |
| CLI     | Command: `create-organisation.command.ts`       |

So far I've only done this for websites. If a package needs more than one, start with a folder for each, e.g. `presentation/web/` and `presentation/api/`.

**The app**

- Wiring, environment variables and routes, plus any controllers, DTOs and components that only it uses.

## Implementation

### Folders and Files

```
packages/
├── organisations/
│   ├── src/
│   │   ├── data/
│   │   │   ├── organisation-document.ts
│   │   │   └── organisation.repository.ts
│   │   ├── domain/
│   │   │   ├── organisation.service.ts
│   │   │   ├── organisation.service.test.ts     // Quick tests, only if needed
│   │   │   └── organisation-price.calculator.ts
│   │   └── presentation/
│   │       └── organisation-card.tsx
│   └── tests/                                   // End-to-end tests, option 1: inside the package
└── organisations-tests/                         // End-to-end tests, option 2: in their own package
```

See [Test Architecture](https://github.com/joshadamsaus/kit/blob/main/docs/architecture/test-architecture.md) for what goes in the tests folder, and which option to use.

## Example Usage

### In an app

The app creates the service once, and passes in anything specific to it.

```ts
const userService = createUserService({
  repository: createUserRepository({ client, tableName: env.USERS_TABLE }),
});
```

### In another package

Import the type of the service, and have the app pass in the service itself. Then there's one instance, with one cache and one set of config.

```ts
import type { UserService } from "@acme/users/domain/user.service";

export function createOrganisationService({
  repository,
  userService,
}: {
  repository: OrganisationRepository;
  userService: UserService;
}) {
  // ...
}
```

## Golden reference

[`packages/cms`](https://github.com/joshadamsaus/kit/tree/main/packages/cms) and [`packages/cms-tests`](https://github.com/joshadamsaus/kit/tree/main/packages/cms-tests).

## Process

### When should it be a package?

```md
Does a second app need this code?
```

**No** - keep it in the app, in the same folders. Moving it later is a cut and paste.

**Yes** - make it a package.

### General Code Smell Rules

#### Rule 1 – Imports go one way

Presentation imports domain, and domain imports data. Packages never import each other in a circle.

#### Rule 2 – Keep the app out of the package

```md
Does the package read an environment variable or name a table? Pass it in from the app.
Does the data or domain layer import a framework, e.g. Next.js or NestJS? Move that part to the presentation layer or the app.
```

## Notes

- Apps only load the files they import, but they install everything in a package's `dependencies`. If an API or CLI uses a package that has components, list what only the components need (e.g. React and the ui package) as optional peer dependencies. Websites then install them, and the API doesn't.
- Website build tools can compile a package's TypeScript for you. An app without one, e.g. most NestJS APIs and CLIs, needs the package compiled to JavaScript first.

## References

- [Martin Fowler: Presentation Domain Data Layering](https://martinfowler.com/bliki/PresentationDomainDataLayering.html), on splitting a larger system by domain first, with the layers inside each one
- [Turborepo: Internal Packages](https://turborepo.dev/docs/core-concepts/internal-packages), on when to compile a package
