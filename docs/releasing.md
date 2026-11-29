# Releasing

How to publish a new version of Open HomeView. One release ships two things:

- the **image** `ghcr.io/miladd3/open-homeview:X.Y.Z` (amd64 + arm64), built by `.github/workflows/publish.yml`,
- the **Home Assistant app** version, `version` in [`open-homeview/config.yaml`](../open-homeview/config.yaml).

The Supervisor pulls `ghcr.io/miladd3/open-homeview:<version>`. So the image tag must exist **before** `config.yaml` names it, or every Home Assistant app user sees an update that fails to install. That's why a release takes two steps. No workflow pushes to `main`.

## Step 1: Tag the image

1. Make sure `main` is green in CI.
2. Tag and push:

   ```bash
   git switch main && git pull
   git tag vX.Y.Z
   git push origin vX.Y.Z
   ```

3. Wait for the **Publish image** workflow to finish. It pushes `:X.Y.Z` and `:X.Y`.
4. Check that both architectures are there:

   ```bash
   docker buildx imagetools inspect ghcr.io/miladd3/open-homeview:X.Y.Z
   ```

   You should see `linux/amd64` and `linux/arm64`. The package must stay **public** on GHCR, because the Supervisor pulls without logging in.

## Step 2: Release the Home Assistant app

In a follow-up commit on `main`:

1. Set `version: 'X.Y.Z'` in `open-homeview/config.yaml`.
2. Add a `## X.Y.Z` entry at the top of `open-homeview/CHANGELOG.md`. Home Assistant shows it in the update dialog, so write it for users.
3. Commit and push:

   ```bash
   git commit -am "chore: release the Home Assistant app X.Y.Z"
   git push
   ```

Within a few hours, Home Assistant shows the update under **Settings → Apps**. Click **⋮ → Check for updates** in the app store to see it right away.

## The first release (0.1.0)

`config.yaml` already says `0.1.0`, so step 2 is done. Only step 1 is left:

1. Merge the `home-assistant-app` branch.
2. Tag `v0.1.0` (step 1 above).
3. On a test install, add the repository URL and install the app from the store, to confirm the real pull works.

## Docker users

Nothing more to do. Docker users get `:latest` (built on every push to `main`) or pin `:X.Y.Z`.
