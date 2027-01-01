import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ContentUnavailableError } from "./content.service";
import { createCms } from "./create-cms";

// Only what the browser tests in packages/cms-tests can't check.

let contentRoot: string;

beforeEach(async () => {
  contentRoot = await mkdtemp(path.join(tmpdir(), "cms-"));
  await mkdir(path.join(contentRoot, "blog"));
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(contentRoot, { recursive: true });
});

async function writePost({
  title = "Hello",
  createdAt = "2026-01-01",
  draft = false,
}) {
  await writeFile(
    path.join(contentRoot, "blog/hello.md"),
    `---
title: "${title}"
description: A post
createdAt: "${createdAt}"
updatedAt: "2026-01-01"
version: "1.0.0"
order: 1
authors: [sam]
draft: ${draft}
related: []
---
Body
`,
  );
}

test("an invalid post is an error that names the file and what to fix", async () => {
  await writePost({ title: "", createdAt: "30/12/2026" });
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const cms = createCms({ contentRoot, collections: {}, includeDrafts: false });

  await expect(cms.listByCollection("blog")).rejects.toThrow(
    ContentUnavailableError,
  );

  const logged = String(log.mock.lastCall);
  expect(logged).toContain("blog/hello.md");
  expect(logged).toContain("meta.title: ");
  expect(logged).toContain("meta.createdAt: ");
});

test("drafts can be included, for local development", async () => {
  await writePost({ draft: true });
  const cms = createCms({ contentRoot, collections: {}, includeDrafts: true });

  expect(await cms.listByCollection("blog")).toHaveLength(1);
});
