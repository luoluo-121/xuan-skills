# Card plan contract

Store one JSON plan per card package, ordered by `start`: `compact-card-plan.json`, `half-column-card-plan.json`, and `fullscreen-card-plan.json`. When evidence is applicable, add `screen-recording-plan.json`. All entries are complementary parts of one master timeline; they must not share semantic windows.

```json
{
  "id": "C01",
  "start": 0.13,
  "duration": 3.57,
  "template": "contrast",
  "position": "right-top",
  "kicker": "资料困境",
  "title": "越存越多",
  "subtitle": "方案却没有更清晰",
  "items": ["收藏量 ↑", "转化率 ↓"],
  "accent": "gold",
  "sfx": "impact",
  "sourceSubtitleIds": [1, 2]
}
```

Required fields: `id`, `start`, `duration`, `template`, `position`, `kicker`, `title`, `subtitle`, `items`, `accent`, `sfx`.

Allowed positions:

- Compact plan: `left-top`, `right-top`, `right-bottom`, alternating in that order.
- Half-column plan: `right-half` only.
- Full-screen plan: `fullscreen` only. Full-screen entries must include `sourceSubtitleIds`; `outputName` is recommended for standalone delivery.
- Screen-recording plan: `fullscreen` only. Follow the separate schema in [screen-recording-evidence.md](screen-recording-evidence.md); it does not use card templates or decorative SFX.

Recommended template vocabulary: `contrast`, `pipeline`, `counter`, `orbit`, `checklist`, `badge`, `loop`, `steps`, `stack`, `warning`, `quote`, `questions`, `roadmap`, `equation`, `proof`.

Recommended accents: `gold`, `mint`, `coral`. Recommended SFX: `impact`, `whoosh`, `blip`, `page`, `tick`, `pop`, `swirl`, `warning`, `chime`.

Keep `sourceSubtitleIds` when practical so semantic decisions remain auditable. This field does not need to appear on screen.

Every plan entry must have exactly one `sfx` value. The number of audio events in the rendered package must equal the number of plan entries.

## Combined scheduling contract

- Merge all applicable plans by `start`. Full-screen thesis and screen-recording evidence entries exclusively own their approved subtitle windows. Outside those windows, compact and half entries normally alternate.
- Compact and half entries normally last 3–5 seconds. A full-screen entry follows its exact approved subtitle range and may be shorter.
- The next entry begins exactly when the current entry ends. Small floating-point rounding differences may be normalized to the nearest source frame, but deliberate crossfades, dissolves, and overlapping frames are forbidden.
- The merged first entry starts at zero and the merged final entry ends at the exact video duration.
- Validate with `scripts/validate_triple_plan.mjs`; pass `--evidence screen-recording-plan.json` when Package D is used. Use `scripts/validate_dual_plan.mjs` only for an explicitly two-mode job without evidence.
