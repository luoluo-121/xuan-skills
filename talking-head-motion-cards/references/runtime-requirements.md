# Runtime requirements

This skill is portable and must not depend on machine-specific absolute paths.

Required local capabilities:

- Node.js with a project that can run the Remotion CLI.
- Remotion and React dependencies appropriate to the composition project.
- FFmpeg and FFprobe available on `PATH` for inspection, Alpha verification, stream cleanup, and WAV generation.
- A browser/runtime supported by Remotion rendering.
- Fonts that can render the transcript language, especially Chinese when applicable.

Optional companion skills:

- `remotion-best-practices` for implementation routing and render conventions.
- `gsap` for motion vocabulary and timing design. Render-time state must still be driven by Remotion's deterministic frame clock.

Before production, run `ffmpeg -version`, `ffprobe -version`, and the project's Remotion composition listing command. If a companion skill is unavailable, continue with the rules in `SKILL.md`; do not fail solely because the companion skill is missing.

Store generated projects and deliverables under the current user's chosen workspace. Never copy source-specific paths, filenames, subtitle IDs, chapter names, durations, or visual-safe zones into a different production.
