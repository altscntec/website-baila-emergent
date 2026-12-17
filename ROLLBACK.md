# Rollback point — original site (18 Dec 2026)

Before the redesign migration the live site was commit `8ce6015`, tagged
`v1-legacy-2026-12-18` and kept on branch `legacy-site`. Vercel production
deployment at that moment: `dpl_7yEKKNDWSpan5q7zQsmUWDibmmf4`
(https://vercel.com/housedecoded-9614s-projects/baila-dembow/7yEKKNDWSpan5q7zQsmUWDibmmf4).

## Fastest: instant rollback on Vercel (no rebuild, ~10 s)
Vercel dashboard → project baila-dembow → Deployments → open the deployment above
→ "Instant Rollback" (or Promote to Production). The old build is served again
immediately. Then fix the code so main matches.

## Code rollback (makes main the old site again)
```bash
git fetch origin --tags
git checkout main
git revert --no-edit v1-legacy-2026-12-18..main   # undoes every migration commit, keeps history
git push origin main                              # Vercel redeploys the old site
```
Or, if history after the tag may be discarded:
```bash
git reset --hard v1-legacy-2026-12-18 && git push --force-with-lease origin main
```

## Verify
`git diff v1-legacy-2026-12-18 main --stat` should be empty after a full rollback.
Environment variables and Blob storage were not changed by the tag; they stay as-is.
