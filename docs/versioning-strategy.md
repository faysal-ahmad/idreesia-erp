# Versioning Strategy

This repository uses PR labels to drive application package versions. Docker images are built on `develop` as release candidates and promoted, without a rebuild, when `develop` is merged into `master`.

## Version Source

The root `package.json` and `idreesia-web/package.json` files are kept at the same version. The initial version is `1.0.0`.

The release workflow runs on pushes to `develop` and `master`, resolves the merged PR from the pushed merge commit, and keeps both package files in sync.

On `develop`, the workflow updates both files and commits the next version back to `develop`. Because `develop` requires changes through pull requests, the workflow uses a Personal Access Token (PAT) stored as `GH_PERSONAL_ACCESS_TOKEN` so the version commit can be pushed by an actor that is allowed to bypass the repository rule.

On `master`, the workflow uses the version already present in the merged package files. It does not update package files or commit a release version back to `master`.

## Labels

Use one of these labels on PRs:

- `major`
- `minor`
- `patch`

If none of these labels is present, the workflow defaults to `patch`.

If multiple labels are present, the highest label wins:

```text
major > minor > patch
```

## Branch Flow

There are two release actions:

- PRs merged into `develop` increment the package version using the PR label.
- PRs merged into `master` publish the package version that was already merged from `develop`.

PRs into `master` must come from the `develop` branch in this repository. The build workflow fails master-targeted PRs from any other branch, and the release workflow also refuses to publish direct-to-master PR releases as a backstop.

## Develop: Version Bumps

When a PR is merged into `develop`, the workflow computes the next plain semver version and commits it to `develop`.

Examples:

```text
1.0.0 + patch -> 1.0.1
1.0.0 + minor -> 1.1.0
1.1.0 + patch -> 1.1.1
1.1.0 + major -> 2.0.0
```

During migration away from release candidate versions, an existing `-rc.N` package version is normalized by removing the suffix. For example, `1.2.0-rc.3` becomes `1.2.0`.

`develop` releases do not create GitHub tags.

## Develop: Release Candidate Images

After the version bump, the `develop` release lints, typechecks, tests and builds the app, then builds and pushes three images with two tags each:

```text
ghcr.io/<owner>/idreesia-web:1.2.0-rc
ghcr.io/<owner>/idreesia-web:staging
ghcr.io/<owner>/idreesia-mobile:1.2.0-rc
ghcr.io/<owner>/idreesia-mobile:staging
ghcr.io/<owner>/idreesia-rocketchat:1.2.0-rc
ghcr.io/<owner>/idreesia-rocketchat:staging
```

The package version itself never has an `-rc` suffix; only the image tags do. The suffix keeps develop images apart from the stable images that `master` publishes for the same version.

`staging` always points at the latest develop build. Develop releases are not serialized, because GitHub would cancel queued runs and lose their version bumps. Instead, just before pushing, a run checks that `develop` still points at its own version commit. If a newer merge has already moved `develop`, the run pushes only its `-rc` tags and leaves `staging` to the newer run, so `staging` never moves back to an older build. The staging environment runs the `idreesia-web` and `idreesia-mobile` images at that tag. Staging shares production's Rocket.Chat server, so the Rocket.Chat image is built on develop only so that `master` can promote it with the others.

Each image carries the label `org.idreesia.source-tree`: the git tree hash (`git rev-parse HEAD^{tree}`) of the code it was built from, taken after the version commit.

The staging environment is deployed by hand for now. An automatic staging deploy will be added to the release workflow later.

## Master: Stable Releases

When `develop` is merged into `master`, the workflow uses the package version from `develop` as-is.

Example:

```text
develop package version 1.2.0 -> master tag v1.2.0
```

The labels on a `develop` to `master` PR do not affect the version. Master does not change package files; it only creates the GitHub tag and publishes Docker images using the merged package version.

Master does not lint, test or build again; the PR checks and the develop release already did that for the same code. Instead it promotes the release candidate images:

1. For each image, it reads `org.idreesia.source-tree` from `<image>:<version>-rc` and compares it with the tree of the master commit.
2. If every image matches, it adds the stable tags to the same image (`docker buildx imagetools create`, a registry-side copy with no rebuild), then deploys production.
3. If an image is missing or was built from different code, the release fails before any image is tagged or anything is deployed. The git tag `vX.Y.Z` has already been created at that point. There are two causes:
   - The develop release for that version is still running, or failed. Let it finish (or re-run it), then re-run the master release.
   - `develop` was merged into `master` before the develop release pushed its version commit, so `master` has new code under the previous version. A re-run keeps failing. Wait for the develop release to finish, then open a new `develop` → `master` PR, which releases the next version.

Production therefore runs the exact images that were built for staging.

Stable Docker images receive these tags:

```text
ghcr.io/<owner>/idreesia-web:1.2.0
ghcr.io/<owner>/idreesia-web:1.2
ghcr.io/<owner>/idreesia-web:1
ghcr.io/<owner>/idreesia-web:latest
```

The mobile server image (`idreesia-mobile/Dockerfile.production`) is published with the same tags as `ghcr.io/<owner>/idreesia-mobile`. It serves hot code push to installed mobile apps and is deployed as its own App Platform component. It takes all of its configuration at runtime (`ROOT_URL`, `METEOR_SETTINGS`, `MONGO_URL`), so the same image runs on staging and production.

The Rocket.Chat image (`containers/rocketchat/Dockerfile`) is published with the same tags as `ghcr.io/<owner>/idreesia-rocketchat`, so each ERP release has a matching Rocket.Chat image.

## Staging Environment

The staging App Platform app is set up by hand in DigitalOcean, with two components that both use the `staging` tag:

- Web: `ghcr.io/<owner>/idreesia-web:staging`, with `ENVIRONMENT=staging`, its own MongoDB and Spaces settings, and the shared Rocket.Chat URL.
- Mobile server: `ghcr.io/<owner>/idreesia-mobile:staging`, with the staging `ROOT_URL`, `METEOR_SETTINGS` pointing at the staging backend, and `MONGO_URL`.

## Implementation

The versioning logic lives in `scripts/resolve-release-version.mjs`.

The release workflow is `.github/workflows/release.yml`, and the PR validation check is in `.github/workflows/build.yml`.

To fully enforce the master PR restriction, configure the `validate-master-source` check as a required status check in the `master` branch protection rules.
