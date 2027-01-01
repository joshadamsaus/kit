---
title: Package Architecture
description: TODO - please create a short and concise description for this.
createdAt: "2027-01-01"
updatedAt: "2027-01-01"
version: "1.0.0"
order: 1
authors: [josh]
draft: false
related: []
---

# Package Architecture

## Purpose

<TODO- please readword this entire Secition read more clearly and concisely with removing any key information>

<TOOD - here are my general thoughts on what the purpose or problem is for setting up a golden reference for setting up a package which follows my design principals, ui library and service design philosophies... but more than that, its about setting up the overall structure of a package for one package really well so subsequent packages can follow the same pattern.>

Define a golden reference for structuring a package so that it can be scaled for any domain.

<TODO - "Without this, one domain ends up spread out: its types in a types package, its components in a ui package, and its logic inside an app. Changing it means finding all of them, and a second app can't use the logic." - can we merge this information into the below paragraph somehow?>
When working on a complex codebase, related code for a specific purpose or domain can tend to get spilt across multiple packages and applications over time. For example, if a service was initially designed on an api, then a requirement to share the datastructure with a client arises, you might move it to a shared `types` package, or you might want to create renderings of that in a web, mobile or desktop application, resulting code for one domain, now being scattered across an api, a shared types package and consuming applications. This creates code that is not only hard to understand, but hard to share across other applications that may need it and also hard to test the functionality end to end. This problem is fundamentally related to `code-sharing-architecture` as a process to mitgrate code to a shared repository needs to be defined so all the relevant pieces can be reused across many consuming repositories.

<TODO - is there a more official correct name or this?>

This document attempts to solve this problem using **full layer (data/domain/presentation) packages**. This means we have:

- Locality of Functionality: The data structures, repositories, services, public interfaces and tests are are stored in the single package, for people and for agents.
- Sharability: Everything can be shared with any consumer.

A few nice to haves when doing this is to

- Make the logic not depend on a framework, so a website, API, CLI or desktop app can use it.
- It can be tested without starting an app.

## Solution

The package structure is best communcated by the following diagram:

<TODO - maybe we should mention something about subpackgeas in here and the rules around setting up a package / subpackage relationship in a concise way.>

```mermaid
flowchart TB
    Apps["Apps<br/>Next.js, NestJS, CLI"]
    Tests["organisations-tests<br/>package"]
    subgraph organisations [organisations package]
        direction LR
        Presentation["presentation<br/>public interfaces e.g components"] --> Domain["domain<br/>service"] --> Data["data<br/>document, repository"]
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

This fundamentally follows the `principals.md`, `service-design.md` and `ui-library.md` adapted for a package.

**Data layer** - `data/`

- **Document** - the Zod schema and its type. The single definition of the data's shape.
- **Repository** - reads, writes and validates documents. No business rules.

**Domain layer** - `domain/`

<TODO - add some sample calculator files here>

- **Service** - business rules and error handling, with the repository passed in. It throws its own errors, and the app turns them into e.g. an HTTP status.
- **Orchestrator** - a service that coordinates other services.

**Presentation layer** - `presentation/`

<TODO - can also include some examples of other shareable presentation layer components, which might be react native componetns, or nest api, or cli interfaces, not sure exactly how this would be setup at this stage.>

- Components for this domain, only if it needs its own. Generic components belong in the ui package.

**The app**

- Wiring, environment variables, routes, controllers and DTOs.

## Implementation

### Folders and Files

<TODO - this should be updated to match the test-architecture document diagram or potentially reference it>

```
packages/
├── organisations/
│   └── src/
│       ├── data/
│       │   ├── organisation-document.ts
│       │   └── organisation.repository.ts
│       ├── domain/
│       │   ├── organisation.service.ts
│       │   └── organisation.service.test.ts   // Quick tests, only if needed
│       └── presentation/
│           └── organisation-card.tsx
└── organisations-tests/                       // Only if it needs e2e tests
    ├── app/                                   // The smallest app that uses the package
    └── e2e/
```

## Using a package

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

## Testing

- **End-to-end tests** are the main tests. They go in `<name>-tests`, and use the package as a real app does.
- **Quick tests** sit beside the code, and only cover what the end-to-end tests can't.

See [Test Architecture](https://github.com/joshadamsaus/kit/blob/main/docs/architecture/test-architecture.md) for what to test, and how.

The tests are a separate package so that the app's framework and test tools aren't dependencies of the package itself.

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
Does the package read an environment variable, name a table or import a server framework? Pass it in from the app.
```

## Notes

- Apps only load the files they import, but they install everything in a package's `dependencies`. If an API or CLI uses a package that has components, list what only the components need (e.g. React and the ui package) as optional peer dependencies. Websites then install them, and the API doesn't.
