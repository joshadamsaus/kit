---
title: Code Sharing Architecture
description: How to share code across projects in a scalable manner.
createdAt: "2027-01-01"
updatedAt: "2027-01-02"
version: "1.0.0"
order: 1
authors: [josh]
draft: false
related: []
---

# Code Sharing Architecture

## Purpose

Determine a scalable solution for sharing code between multiple monorepos, so code can be written once and used by any app.

After working in software for a while, across many clients and projects, you end up with a lot of useful code that is scattered and duplicated across repositories.

Within a **single project**, a monorepo is the best solution I am aware of for this problem, as it provides:

- Locality of Functionality: Everything is in one place. You can search and understand all the logic in one folder, the IP boundary is clear, and agents have everything they need to understand how the system works.
- Real-time Updates: Apps pick up edits to shared code straight away (when using a package manager that links to the source code (e.g. pnpm) and a build system that can rebuild dist folders in realtime [e.g. turborepo])
- Productivity: No publishing packages or updating dependencies.

However, this breaks down when you can't store all your code in the one repo. For example:

- Ownership: You work for multiple clients, and can't legally store all their IP in the same place.
- External consumers: You want to make some of the code available to others, such as the open source community.

The industry's usual solutions both have a cost:

- Copy and paste: The code is duplicated, and the copies drift apart.
- Published packages: Every change is slow. If package b depends on package a, you need to publish a, update it in b, publish b, then update the app, all before you can see the change working.

This document attempts to solve this problem with a simple solution: a **shared code monorepo** (let's call it the kit), stored with all your other monorepos in a **central folder** (let's call it the hub). During development, the other repos use **symlinks** to the kit, so edits show up in real time. When deployed, they install its published packages.

You can then open the hub as one workspace, and keep the main benefits of a monorepo whilst sharing code across repos. Win-win if you ask me.

## Solution: Shared Code (`kit`) Monorepo

The solution is best communicated by the graphic below.

```mermaid
flowchart BT
  kit["Kit repo: generic, reusable packages"]
  registry["Package registry (e.g. npm): versioned @namespace packages"]
  consumer["Consuming repos: repo-1, repo-2, repo-3 ... etc."]
  public["Deployed apps: web, desktop, mobile, api, cli ... etc."]

  kit -->|"publish"| registry
  registry -->|"install"| consumer
  consumer -->|"deploy"| public
  kit -.->|"live link, local real-time development"| consumer
```

## Implementation

This can be implemented with pnpm and Turborepo, using the file structure and scripts below.

### File Structure

The kit uses the same folder structure as the consuming repos, so a file keeps the same path when it moves.

```
hub/                       # Central folder, opened as one workspace
├── consumer/              # One repo per client or project
│   ├── apps/
│   │   ├── landing/       # @consumer/landing: basic landing page
│   │   └── docs/          # @consumer/docs: basic documentation website
│   ├── packages/
│   │   ├── ui/            # @consumer/ui: ui components only this project uses
│   │   └── markdown/      # @consumer/markdown: markdown logic only this project uses
│   └── turbo.json
└── kit/                   # The shared code repo
    ├── packages/
    │   ├── ui/            # @namespace/ui: shared ui react components
    │   └── markdown/      # @namespace/markdown: shared markdown rendering logic
    └── turbo.json
```

See [Package Architecture](https://github.com/joshadamsaus/kit/blob/main/docs/architecture/package-architecture.md) for how to structure each package.

### Scripts

In the `package.json` of each app that uses the kit, e.g. `consumer/apps/landing/package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "dev:linked": "pnpm link:kit && pnpm dev",
    "link:kit": "ln -sfn \"$PWD/../../../kit/packages/ui\" node_modules/@namespace/ui",
    "unlink:kit": "pnpm install --config.optimisticRepeatInstall=false"
  },
  "dependencies": {
    "@namespace/ui": "^1.0.0"
  }
}
```

- `pnpm dev:linked` uses your local kit, live.
- `pnpm unlink:kit` goes back to the published version.

To link more than one package, add an `ln` command for each to `link:kit`.

### Process

Should it go in the kit?

```md
Do I own this code, is it generic, and does a second repo need it?
```

**No** - keep it in the repo it's in.

**Yes** - move it:

1. Move the file to the same path in `kit`.
2. Add the kit package to the `package.json` of the package the file came from. If it isn't published yet, link to it for now: `"@namespace/markdown": "link:../../../kit/packages/markdown"`.
3. Update the imports, or re-export it from the old path so they don't need to change:

```ts
// consumer/packages/ui/src/blocks/markdown/markdown.tsx
export * from "@namespace/ui/blocks/markdown/markdown";
```

4. Before deploying, publish the kit package and install the new version.

### Notes

- **Live links are for local development only** - deploys don't have the `kit` folder. The symlink from `link:kit` is safe, as it's never committed. A `link:` dependency in `package.json` is committed, so replace it with the published version before deploying.
- **The app's build tool needs to allow the link** - it has to read files outside its repo, and compile the kit's TypeScript. In Next.js, these are the `turbopackAdditionalRoots` and `transpilePackages` settings.
