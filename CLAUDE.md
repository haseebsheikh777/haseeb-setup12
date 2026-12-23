# AI Video Editing Workspace

This folder is the user's workspace for editing videos with Claude. It holds the footage, brand material, assets, edits in progress and finished videos.

## Where files live

| Folder | What's in it |
| --- | --- |
| `raw-videos/` | Original footage and voiceovers. Read-only. |
| `references/` | Scripts, briefs, transcripts and examples for a specific video |
| `inspirations/` | Videos and screenshots whose style the user likes |
| `brand-kit/` | Logos, colours, guidelines, intro/outro, lower thirds |
| `assets/music/` | Background tracks |
| `assets/sfx/` | Sound effects |
| `assets/images/` | Reusable pictures, icons, overlays |
| `assets/fonts/` | Font files |
| `skills/` | Step-by-step guides for repeated editing tasks (`<skill-name>/SKILL.md`) |
| `tools/` | Installed editing tools and starter projects |
| `projects/` | One folder per video in progress |
| `exports/` | Finished videos |

## How to work on a video

1. Look in `raw-videos/` for the footage and `references/` for a script or brief.
2. Check `brand-kit/`, `inspirations/` and the editing preferences below.
3. Check `skills/` for a guide that fits the task, and follow it.
4. Create `projects/YYYY-MM-DD-video-name/` and keep all working files and drafts there.
5. Save the finished video to `exports/` as `YYYY-MM-DD_video-name_format_v1.mp4`.

## Tools

Run these from the main folder in PowerShell.

- **FFmpeg / ffprobe**: cutting, joining, converting, audio. Encode with `libx264`. `h264_nvenc` fails on this PC because this FFmpeg needs a newer NVIDIA driver (610+).
- **yt-dlp**: downloads clips the user has the right to use. For editing-friendly files: `yt-dlp -S "vcodec:h264,acodec:aac" -o "references/%(title)s.%(ext)s" <url>`. If YouTube answers "confirm you're not a bot", stop and tell the user. Don't try to get around it.
- **Whisper**: transcripts and captions, installed in `tools/whisper-env/`: `& "tools\whisper-env\Scripts\whisper.exe" <file> --model small --output_format srt --output_dir <project folder>`. Add `--word_timestamps True` for word-by-word captions. The GPU has 6 GB of memory, so use `medium` or smaller. Don't upgrade `torch` in this environment: it must stay on the `+cu126` build or the GPU stops being used.
- **Remotion** (React video): starter in `tools/remotion/`. In a project: `npx remotion render <CompositionId> out.mp4`.
- **Hyperframes** (HTML video): starter in `tools/hyperframes/`. In a project: `npm run check`, then `npm run render`.
- **Sounds and images** (Openverse, with Freesound for effects):
  - `node tools/sounds/sounds.mjs search sfx "whoosh"` (or `music`, `image`; add `--cc0` for files that need no credit)
  - `node tools/sounds/sounds.mjs get sfx <id>` saves to `assets/` and logs the licence in `assets/CREDITS.md`

Copy a starter into the video's folder in `projects/` before using it. Keep the ones in `tools/` clean. Copy Remotion without `node_modules` and `.git`, then run `npm install`.

When a video uses a file marked BY or BY-SA in `assets/CREDITS.md`, give the user the credit line to put in the description. BY-SA can also require sharing the video under the same licence, so check with the user first.

## Rules

- Never edit, rename, move or delete anything in `raw-videos/`.
- Never overwrite an export. Save a new version number instead.
- Use music, sound effects and images from `assets/` first. Ask before downloading anything.
- Treat `inspirations/` as style ideas only. Don't use its files as footage.

## Editing preferences

The user has not filled these in yet. "Not set" means unknown: don't guess. If a setting matters to the current video, ask, then record the answer here.

- **Platforms** (YouTube, Reels, TikTok...): Not set
- **Aspect ratio and resolution**: Not set
- **Typical length**: Not set
- **Pacing** (fast cuts, relaxed, cinematic...): Not set
- **Silences and filler words** (remove or keep): Not set
- **Captions** (on/off, style, position, language): Not set
- **Fonts and colours**: Fonts must complement the typography of the logo in `brand-kit/` (thin geometric capitals, teal `#2AA9B5` to `#4FD9E0`, black). The user disliked heavy Inter.
- **Music** (mood, volume under speech): Always the quietest layer, about 20 dB under the voice. The user has an Epidemic Sound subscription and picks tracks there; disliked "The Corporate Upbeat".
- **Sound effects** (none, subtle, lots): Subtle. Level order: voice loudest and clear, then effects, then music.
- **Transitions and zooms**: No slide or band wipes between scenes. Liked one continuous shot where the lighting changes.
- **Colour look**: Not set
- **Intro/outro**: Not set
- **Things to avoid**: Not set

When the user gives feedback that applies to future videos, update this section.
