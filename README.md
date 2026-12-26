# kit

work kit of shared code and documentation used across various consumer projects

## Changesets

Instructions for publishing new package versions with changesets. See detailed instructions [here](https://changesets.dev/guide/versioning-and-publishing)

- Update code

- Create changeset (markdown document describing changes)

```bash
pnpm changeset
```

- Commit code with changeset

- Apply changeset (update package.json versions and changelog.md)

```bash
pnpm version-packages
```

- Login to registry via cli

```bash
npm login --registry https://registry.npmjs.org/
```

- Publish changeset to npm

```bash
pnpm release
```

- Push commits also with tags

```bash
git push --follow-tags
```

See commit associated to tag

```bash
git log -1 --oneline @joshadamsaus/ui@1.0.0
```