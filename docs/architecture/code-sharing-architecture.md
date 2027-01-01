---
title: Code Sharing Architecture
description: How to share code across projects in a scalable manner.
createdAt: "2027-01-01"
updatedAt: "2027-01-01"
version: "1.0.0"
order: 1
authors: [josh]
draft: false
related: []
---

# Code Sharing Architecture

## Purpose

<TODO - Please reword the purpose section to be more clear and concise without loosing the key purpose and problem definition>
<TODO - Here is some more background on the problem "After spending some time in the software industry working for multiple clients across many projects and repos. You might start to find that you have accumulated alot of code and have it scattered and duplicated across these repositories.">

Determine a scalable solution for code sharing between multiple monorepos so code can be written once and used by any app.

Setting up a project as a monorepo is currently the best **single project** solution I am aware of for code sharing. Namely for the following reasons:

- Locality of Functionality: Everything is stored neatly in one location - you can search through and understand all the logic in one folder, the IP boundary is clear and agents have everything they need to understand how a system works in the one location.
- Real-time Updates: Consuming applications are updated in real-time when shared code is edited if using a build system like turborepo.
- Productivity: No timely package publishing process and dependency updates.

However, this solution tends to break down when you encounter a hard constraint preventing you storing all your code in the one repo. For example, an ownership boundary, such as working for multiple clients (you cant store all their IP in the same location for legal reasons) or you need to make the code available to other external consumers such as the open source community.

This is already solved in the industry with simple copy/pasting or package managers however the former results in significant code duplication and drift and the latter in overly ownerous package publishing and management not to mention, these shares packages likely have interdependencies between one another meaning to update one package based on another, you need to update and publish package a, update the dependencies in package b, then import the updated dependency, and thats before you can even see the changes working in package a, very slow and inefficient if you ask me.

This document attempts to solve this problem with a simple solution, a **shared code monorepo** (lets call it a kit) stored with all your other monorepos in a **central folder** (lets call it the hub or workspace) where monorepos that depend on the kit use **syslinked dependencies** to keep their real time update benefits with you build system of choice (i.e. turborepo). You can then work in this hub as a code workspace to keep all the great benefits of a monorepo, whilst still benefiting from sharing your code across repos. Win-win if you ask me.

## Solution: Shared Code (`kit`) Monorepo

The solution is best communicated by the graphic below.

```mermaid
flowchart BT
  kit["Kit repo: generic, reusable packages"]
  pkg["pkg manager: versioned @namespace packages (e.g. @joshadamsaus)"]
  consumer["Consuming repos: repo-1, repo-2, repo-3 ... etc."]
  public["Deployed apps: web, desktop, mobile, api, cli ... etc."]

  kit -->|"publish"| pkg
  pkg -->|"install"| consumer
  consumer -->|"deploy"| public
  kit -.->|"live link, local real-time development"| consumer
```

## Implementation

An implementation for this using turborepo for build system can be completed with the file structure and development automating scripts for `syslinks` in the sections below.

### File Structure

Best communicated by the diagram below, noting that the kit folder structure should simply replicate the standardised consumer repo structure, so a file keeps the same path when it moves.

<TODO - please clean up and fix this diagram without loosing the information it is communicating.>

```
hub/
|
|    consumer/
    ├── apps/
    │   ├── landing/     # @consumer/landing: basic landing page
    │   └── docs/        # @consumer/docs: basic documentation website
    ├── packages/
    │   ├── ui/          # @consumer/ui: shared ui react components
    │   └── markdown/    # @consumer/markdown: shared markdown rendering logic
    └── turbo.json

    kit/
    ├── packages/
    │   ├── ui/          # @kit/ui: shared ui react components
    │   └── markdown/    # @kit/markdown: shared markdown rendering logic
    └── turbo.json
```

### Scripts

<TODO - please generalise this>

```json
{
  "scripts": {
    "dev": "next dev",
    "link:kit": "ln -sfn \"$PWD/../../../kit/packages/ui\" node_modules/@joshadamsaus/ui",
    "dev:linked": "pnpm link:kit && next dev",
    ...
  }
}
```

### Process

<TODO - please make this more concise.>

1. Move the file to the same path in `kit`.
2. Install the kit package in the entity package the file came from, if it is unpublished you might need to use pnpm linking to get the install working initially. `"@joshadamsaus/cms": "link:../../../kit/packages/cms",`
3. Update the implementations to use the new shared package.
   Optionally re-export it from the old path, so existing imports don't change:

```ts
// {entity}/packages/ui/src/blocks/markdown/markdown.tsx
export * from "@joshadamsaus/ui/blocks/markdown/markdown";
```

### Notes

- **Live links are for local development only** — `link:` shows kit edits instantly, but deploys don't have the `kit` folder, so they install the published version.
