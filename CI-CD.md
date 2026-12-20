# CI/CD — real-estate-platform

Built 2026-12-20 (INFRA LINE 1). Free tier only; no card anywhere.

## What runs on push
- **CI** (`.github/workflows/ci.yml`) — on every push and PR (doc-only
  `*.md` pushes are skipped). Runs `.github/scripts/check-site.mjs`:
  the page checks from the portal Maintenance suite (every public page:
  `<title>`, meta description, canonical, exactly one `<h1>`; 404.html
  exempt from canonical by design) plus `node --check` on every shipped
  `.js` bundle. Tests only — CI never deploys.
- Local calibration (2026-12-20) flagged 4 pre-existing pages with a
  missing meta description (area-burnaby-metrotown,
  area-surrey-surrey-city-centre, guide-bc-property-transfer-tax,
  guide-mortgage-stress-test-canada in the local build). First CI runs
  may flag them in-repo too; that is the check doing its job, and the
  fix is a normal gated content change, not a CI change.

## The gated deploy (deploy.yml)
- `workflow_dispatch` ONLY. No push/PR trigger exists, so an ordinary
  push can never deploy through Actions.
- The dispatcher must record **both** gate halves as inputs: the Muse
  QC pass reference (`qc_ref`) and the Claude Manager verdict reference
  (`verdict_ref`, must record an APPROVE), plus type `DEPLOY`.
- The `production` environment is declared so the owner can add
  required-reviewer protection in Settings → Environments at
  activation time.
- **Status: LOCKED.** The deploy step refuses until activation (below).
  Today's live path (Render auto-deploy from `main`) is unchanged —
  this run deliberately did not alter live deploy behaviour.

## Activation (one verdict + one owner step)
1. Claude Manager verdict approving activation of this deploy path
   (owner law: any change to LIVE deploy behaviour goes through the
   verdict first).
2. Owner, one bundled step: repo Settings → Secrets and variables →
   Actions → add `RENDER_DEPLOY_HOOK_URL` (the Render service's
   deploy-hook URL). Never commit it; never paste it in chat.
3. Replace the LOCKED step with a verified promotion: trigger the hook
   for the dispatched commit, then read back the live site and compare
   byte size / blob SHA of the deployed pages against the commit tree
   (individual blob read-back only — the bulk-tree route is banned;
   phantom-SHA failure, 2026-11-02).
4. Only then: disconnect Render's auto-deploy-on-push so this workflow
   is the single deploy path.

## Minutes budget
- This repo is **public**: GitHub-hosted standard runners are free and
  unmetered for public repos. Projected use ≈ 1–2 min per run,
  ~40 runs/month ≈ **40–80 min/month, $0**.
- If the repo ever goes private, the same projection is ~2–4% of the
  2,000 free private minutes/month. Path filters, a 10-minute job
  timeout and cancel-superseded-runs keep it lean either way. There
  are no dependencies to cache (no package.json in this repo).

## Known gaps (documented, not invented)
- The deep local suites (verify-multipage against the build tree,
  jsdom harnesses) live in the local goal workspace, not in this repo;
  CI runs the in-repo checks above. Committing those suites here is a
  separate gated change.
- Until activation, pushes to `main` still reach Render directly —
  the human gate (QC + verdict before any push) remains the control,
  exactly as today.
