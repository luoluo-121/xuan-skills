# Delivery validation

## Package A — transparent small cards

Render with:

```bash
npx remotion render FullMotionCards output.mov \
  --image-format=png \
  --pixel-format=yuva444p10le \
  --codec=prores \
  --prores-profile=4444
```

Remotion may add silent audio. Remove it without re-encoding video:

```bash
ffmpeg -i output.mov -map 0:v:0 -c copy -an output.video-only.mov
```

Use `ffprobe` to confirm ProRes 4444, Alpha pixel format (`yuva...`), dimensions, 30fps, exact duration, and one video stream only. Use `alphaextract,signalstats` on a frame containing a card to prove the Alpha channel is not uniformly opaque.

Confirm compact positions repeat `left-top → right-top → right-bottom` across compact entries and no face or subtitle is covered in sampled composites.

## Package B — transparent right-half card track

Render ProRes 4444 with Alpha at the same size/FPS as Package A. Active frames show deep gray across the entire canvas while semantic content is restricted to `x >= 50%`. Inactive frames must be fully transparent, including the dark-gray ground. Confirm Alpha is zero on sampled inactive frames, full on active background frames, and that the file contains no audio stream.

## Package C — transparent full-length thesis track

Render one source-sized ProRes 4444 Alpha MOV at the exact full timeline duration. Confirm every approved thesis window uses the full opaque canvas and every inactive frame is fully transparent. Confirm there is no embedded audio and each thesis remains readable at its exact approved cue duration. Standalone H.264 clips are optional only when explicitly requested.

## Package D — full-screen screen-recording evidence

When evidence footage is approved, render one source-sized, source-FPS, full-length ProRes 4444 Alpha MOV. Active windows must be fully opaque full-screen software footage; inactive frames must have zero Alpha. Confirm the evidence crop preserves the required control and result, the cursor remains visible, no presenter picture-in-picture or card competes with the interface, and every clip maps to a real source asset plus SRT cue IDs.

Deliver an additional system-audio WAV only when that sound carries information. It must start at zero, match the evidence video duration, and contain silence outside approved evidence windows. Do not add decorative card SFX to Package D.

## SFX

Produce and validate one full-length WAV each for A, B, and C. All three start at zero and match their corresponding full-length video. Confirm PCM 24-bit, 48 kHz, stereo. Audio event counts must match card plans one-to-one. Use `volumedetect`; UI effects mixed beneath speech should normally peak around -12 to -8 dBFS without clipping.

## Timeline

Deliver CSV columns: combined sequence, package, card/evidence ID, source subtitle IDs, start seconds, end seconds, duration seconds, position, template or purpose, title or expected result, output name, SFX or audio policy. Include a master validation report with segment count, Package C and D exclusive windows, uncovered frames, overlaps, exact final end, card/SFX counts, positions, templates, SFX families, and evidence asset references.

## Review artifacts

Keep representative stills for all applicable modes, compact-card source composites, half-card active/inactive Alpha checks, full-screen thesis frames, and 30-second samples in a QA folder. They are evidence for layout approval but not substitutes for final files.
