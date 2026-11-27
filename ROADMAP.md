# مَرجِع (Marja) — Build Roadmap

## v1 (this week)
- Saudi + Egypt × 5 categories (coffee, restaurants, real estate, clinics, fashion), 50 brands profiled with A/B/C grade.
- Brand profiles: captured ad creatives embedded in-repo, outbound links, curator notes.
- Filtration core: market × category × content type × occasion × A/B/C grade × curation tier (default: curated).
- Free tier: 3 brand profiles/day, then Pro paywall placeholder.

## Creative auto-refresh (weekly)
Every brand in the directory is refreshed on a weekly cadence.

1. **Pull current campaigns.** For each brand, re-run its source query and list the ads currently shown as active. Sources (post legal review, 2026-11-27): Meta Ad Library only, via the official Ad Library API (requires Meta identity confirmation + developer account) or small semi-manual weekly pulls. Automated scraping of Meta is legally flagged — do not build it. TikTok Creative Center is excluded entirely (non-commercial terms; signed-request capture could read as bypassing a technical measure). Google Ads Transparency Center is on hold pending terms review — do not build against it yet. X ruled out earlier (no MENA public ad data).
2. **New-creative detection.** Compare against `data/creatives.json` by source ad ID (the Meta library id / platform ad id in `source_url`). An ID not in the file is new: capture the creative, downscale (≤800px, q82), base64 into `assets/creatives/<brand>-N.b64.txt`, and append an entry with `status: "active"`, `first_seen` = today, `last_seen` = today.
3. **Archive, never delete.** An existing entry whose source ad no longer appears as active keeps its row and its asset; only its fields change: `status: "archived"`, `last_seen` = last date it was confirmed live. The live UI hides archived entries by default (split at load in `app.js`); they remain in the dataset so a future archive view can show campaign history.
4. **Cadence execution.** v1: small semi-manual weekly pulls per brand (human-in-the-loop capture, batched). Target upgrade: Meta Ad Library API token under the owner's identity, then scheduled pulls through the official API. A Render cron / GitHub Actions browser-automation runner is NOT the path (legally flagged automated scraping).
5. **Curation.** New creatives land as `tier: "all"`; a human/agent curation pass promotes the best to `tier: "curated"` and refreshes `data/collections.json` weekly picks.

## v1.5
- Alerts: opt-in per tracked brand, calm weekly digest (email/WhatsApp) of new creatives for tracked brands. Data model already carries `first_seen`/`last_seen` per creative to power "what's new" queries.
- Pro tier: real paywall, higher profile limits, alert slots.

## v2 candidates
- Archive view UI (stopped campaigns per brand).
- Spend/impression signals where platforms publish them (EU-only data, not available for KSA/EG — documented limitation).
- More markets (UAE, Kuwait).

## Architecture switch: embed/link-from-source (prepared, one-line flip)
Pending the legal check on republishing Ad Library creatives, the frontend now carries a `MEDIA_MODE` flag in `app.js`:

- `hosted` (current default): cards render the in-repo creative copies.
- `link`: cards render metadata + a "view at source" link (`source_url` on each creative) and no republished image. Every card also shows source attribution (platform + "rights belong to their owners") in both modes.

Legal direction (2026-11-27): hosting full ad copies is the risky part; required model is link/embed-from-source + attribution + takedown + our own curation/analysis as the product value. The switch (set `MEDIA_MODE = 'link'`, remove `assets/creatives/*.b64.txt`, keep `data/creatives.json` as the metadata+links index) is staged and verified, and is HELD until the owner confirms. Takedown process per brand: remove the entry from `data/creatives.json` (single edit, effective on next deploy) — takedown contact on the site footer (TODO v1.5).
