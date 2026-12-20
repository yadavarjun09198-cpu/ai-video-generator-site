# Naglok 30-Minute Video Studio — Design

## Intent
Add a focused Naglok project workflow to AR's AI Studio so the creator can prepare a complete, editable 30-minute Hindi mythology video plan without replacing existing studio features.

## User outcome
The user can open Naglok Studio, see a 30-minute / 16:9 project split into 180 ten-second scenes, review the chapter progression and individual scene prompts, edit narration and visual prompts, track scene preparation, and export a portable JSON or CSV production pack for use with an external video renderer.

## Scope
- Add a dedicated Naglok Studio entry in the existing React app.
- Provide a structured Hindi story outline covering Naga origins, Kadru and Vinata, Garuda, Sheshnag, Vasuki and Samudra Manthan, Takshaka and Parikshit, Janamejaya's Sarpasatra and Astika, Kaliya and Krishna, Shiva and Nag Panchami, and the cultural symbolism of Nagas.
- Set project defaults to 30 minutes, 16:9, Hindi narration, cinematic realistic 3D mythological style, 10-second scenes, no on-screen text/subtitles/watermarks.
- Generate 180 scene records (10 seconds each), each with Hindi narration text, visual prompt, character motion, camera motion, and background motion.
- Allow editing scene narration and prompts, mark scenes as ready, and filter scenes by chapter/status.
- Export the production plan as JSON and CSV using browser downloads.
- State clearly that export is a production plan, not a rendered MP4. Actual AI video generation requires a configured external model/API or GPU renderer. Do not fake a generated-video status.

## Non-goals
- No paid API, GPU, voice, music, or video-renderer integration in this change.
- No automatic YouTube upload.
- No claim that Naglok/Nagmani is a scientifically verified physical location; mythology is presented as traditional narrative and belief.
- Do not change or remove existing Image/Video/Sound studio behavior.

## Product decisions
- Reuse the current React + Vite stack and existing styling conventions.
- Use a pure data module for scene generation and export serialization.
- Store edits and ready flags in component state for the current browser session; persistent cloud storage is out of scope.
- Default scene prompts are written in English for compatibility with common video models; narration is Hindi.
- A 30-minute target is exactly 180 × 10-second scenes. Narration is a paced story draft and may need voiceover timing review before final assembly.

## Acceptance
1. Existing home page and VideoStudio remain accessible.
2. Naglok Studio shows 180 numbered scenes with 18:00? No: total duration is exactly 30:00, 180 scenes × 10 seconds.
3. Every scene includes all five required content fields: narration, visual prompt, character motion, camera motion, background motion.
4. Scene edits and ready status update the displayed scene and export data.
5. JSON and CSV exports contain the edited scene data and project metadata.
6. No UI implies that MP4 generation has occurred when only a production pack was exported.
7. Automated tests verify scene count, timing, required fields, and CSV escaping.
