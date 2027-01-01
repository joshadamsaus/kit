import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import path from "node:path";

// The same settings a real site needs to use the cms package.
const nextConfig: NextConfig = {
  // Stops `next dev` from writing an AGENTS.md here.
  agentRules: false,
  experimental: { agentUpgrade: false },
  transpilePackages: ["@joshadamsaus/cms", "@joshadamsaus/ui"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // The kit's root, where the packages are linked from.
    root: path.join(import.meta.dirname, "../.."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
  options: {
    remarkPlugins: [
      "remark-frontmatter",
      "remark-gfm",
      ["remark-math", { singleDollarTextMath: false }],
    ],
    rehypePlugins: [
      "rehype-slug",
      ["rehype-katex", { throwOnError: false, strict: "ignore" }],
    ],
  },
});

export default withMDX(nextConfig);
