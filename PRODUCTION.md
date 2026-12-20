# Arcade production pilot

## Current route

The public GitHub Pages shelf links once to the public Arcade on ChatGPT Sites. Its eight games have their own origins. These repositories are private. A GitHub merge alone does not deploy the current sites.

## Release checks

Run `node release-check.cjs` with Node 22 or newer at the repository root. The check reads the candidate dist tree, parses script syntax, checks local asset paths and expected public links, and prints a content digest. It does not fetch URLs, run the UI or deploy anything. The workflow has read-only repository permissions and no deployment credentials.

## Proposed staging test

1. Start with the Arcade portal. Verify the exact commit against the public site. The navigation changes for Civilisation, Signal Drift and The Last Editor must be reconciled before releasing from their default branches.
2. With a confirmed Cloudflare account, validate the static-only Wrangler configuration with a pinned CLI version. Use a separate staging worker name and no production routes. Serve only dist. Keep the current shelf link unchanged.
3. Verify all eight launches and both return paths on a narrow Android viewport and desktop. Check the random and filter controls, sound opt-in, muted play, refresh and offline asset failures. Test old bookmarks and the ability to restore previous progress.
4. Plan the URL and save migration first. Browser storage is per origin. Retain the original sites and implement an opt-in export/import with validation for saved campaigns, editions, best scores and preferences. Verify a real round trip without overwriting newer progress. Do not put personal data or save payloads in query strings.
5. Record the tested SHA, digest and host version. After review, promote that build, change the shelf link once, and confirm the public route. Keep deployment credentials scoped to one target and out of PRs. Never grant an untrusted preview production access.
6. For rollback, restore the previous shelf destination and portal links, then restore the last verified host version. Check both new and returning players. Preserve newer save exports before reverting. No account migrations, paid services or DNS changes are part of this PR.
