# Draft section for agents.md in the private fork repo (adventurepilot-dev)

## Website settings data (AdventurePilotWebsite)

The Getting Started "Recommended settings" guide on adventurepilot.dev is driven
by `content/settings.json` in the AdventurePilotWebsite repo: one entry per
setting (name, category, branch tag, harness applicability, doc link, blurb,
how-to line, path data). The prototype page fetches it; the live app will import
it. Do not fork this data elsewhere.

When you add a setting, move it between branch lines, or change what it does:

1. Open a PR against AdventurePilotWebsite updating that entry: blurb (`b`),
   how-to line (`how`), harness applicability (`h`), doc link (`d`), and path
   data (`path`) if the menu location moved.
2. Do NOT hand-edit the branch tag (`t`) of entries that have `keys`. The
   website repo's refresh bot derives it from the Sunnylink schema yaml
   (`openpilot/sunnypilot/sunnylink/settings_ui_src/pages/*.yaml`) across
   dev / dev-a / stg / stg-a / rel / rel-a and opens a PR when it drifts.
   Tag semantics: `""` = on rel (stable), `"dev"`, `"stg"`, `"stg+dev"`.
3. Entries with empty `keys` (device-only features, apps, or settings whose
   yaml can't discriminate them — see Screen Saver and Speed Limit Assist in
   the JSON) keep a manual `t`. Update it by hand in the same PR and say why in
   `keysNote`.
4. Give new settings `keys` taken from the schema yaml's `key:` fields. Prefer
   keys that exist only with the full feature: a key that exists on rel while
   the feature is still dev-only will derive the wrong tag (this is why Screen
   Saver keys off ScreenSaverText / ScreenSaverLogo, not ScreenSaverEnabled).

Verify locally with `node scripts/gen-settings-branches.mjs --check` in the
website repo (exit 1 = drift; `--write` updates the JSON).