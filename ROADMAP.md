# مَرجِع (Marja) — Build Roadmap

## v1 (this week)
- Saudi + Egypt × 5 categories (coffee, restaurants, real estate, clinics, fashion), 50 brands profiled with A/B/C grade.
- Brand profiles: captured ad creatives embedded in-repo, outbound links, curator notes.
- Filtration core: market × category × content type × occasion × A/B/C grade × curation tier (default: curated).
- Free tier: 3 brand profiles/day, then Pro paywall placeholder.

## Creative auto-refresh (weekly)
Every brand in the directory is refreshed on a weekly cadence.

1. **Pull current campaigns.** For each brand, re-run its source query (Meta Ad Library page/keyword view; TikTok Creative Center Top Ads; Google Ads Transparency Center for YouTube/display stills) and list the ads currently shown as active.
2. **New-creative detection.** Compare against `data/creatives.json` by source ad ID (the Meta library id / platform ad id in `source_url`). An ID not in the file is new: capture the creative, downscale (≤800px, q82), base64 into `assets/creatives/<brand>-N.b64.txt`, and append an entry with `status: "active"`, `first_seen` = today, `last_seen` = today.
3. **Archive, never delete.** An existing entry whose source ad no longer appears as active keeps its row and its asset; only its fields change: `status: "archived"`, `last_seen` = last date it was confirmed live. The live UI hides archived entries by default (split at load in `app.js`); they remain in the dataset so a future archive view can show campaign history.
4. **Cadence execution.** v1: refresh runs as a scheduled agent task (weekly per brand, batched). Later: move capture to a Render cron job or GitHub Actions runner with browser automation, same data contract.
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

If the legal answer disallows hosted copies, the switch is: set `MEDIA_MODE = 'link'`, remove `assets/creatives/*.b64.txt` from the repo, keep `data/creatives.json` as the metadata+links index (no content deletion from the dataset). Takedown process per brand: remove the entry from `data/creatives.json` (single edit, effective on next deploy) — document contact: takedown email on the site footer (TODO v1.5).
