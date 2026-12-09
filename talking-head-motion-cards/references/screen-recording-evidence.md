# Screen-recording evidence contract

Package D is full-screen operational or proof B-roll, not a fourth motion-card style. Create it only when the audience benefits from seeing a real interface action or result.

Store approved windows in `screen-recording-plan.json`, ordered by `start`:

```json
{
  "id": "D01",
  "start": 42.4,
  "duration": 5.2,
  "position": "fullscreen",
  "purpose": "operation",
  "asset": "captures/import-article.mp4",
  "sourceIn": 18.7,
  "sourceSubtitleIds": [21, 22],
  "software": "Obsidian",
  "action": "Import the article into the vault",
  "expectedResult": "The new Markdown note appears in the target folder",
  "audioPolicy": "narration-only"
}
```

Required fields: `id`, `start`, `duration`, `position`, `purpose`, `asset`, `sourceIn`, `sourceSubtitleIds`, `software`, `action`, `expectedResult`, `audioPolicy`.

- `position` must be `fullscreen`.
- `purpose` must be `operation` or `proof`.
- `audioPolicy` must be `narration-only` or `preserve-system-audio`.
- `asset` must resolve to real supplied or authorized footage before sample or full rendering.
- A discrete action normally lasts 3–8 seconds. Longer windows require a complete operation that would become misleading if shortened.
- The evidence window owns its master-timeline range exclusively. No Package A, B, or C entry may overlap it, and no crossfade or dissolve is allowed.

When footage is missing, create `screen-recording-capture-required.csv` with: target subtitle IDs, target timeline start/end, software, action, expected result, recommended capture length, aspect ratio, resolution/FPS, cursor/callout notes, and system-audio need. The capture list is a review artifact, not permission to operate or record software on the user's behalf.

Default capture guidance: source aspect ratio, source resolution and FPS, full application or display, no burned captions, visible cursor, restrained click feedback, and no presenter picture-in-picture. Use localized 1.25x–1.5x emphasis only when the control would otherwise be unreadable.
