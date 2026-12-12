# Spinn MVP

A producer finishes a track, chooses cover art, and chooses a download. The square PNG and portrait WebM support transparent overlays. The MP4 provides a black background for posting.

## From cover art to record

Open Spinn on a phone or desktop to see a sample record on the dark studio background and a **Choose artwork** button. On desktop, the record also accepts an image dropped onto it.

Choosing an image replaces the sample center label with a centered circular crop. Square and rectangular images follow the same rule. The record is face-on, with visible black grooves and a subtle highlight. The label and vinyl rotate together clockwise once every six seconds. A button lets the producer pause and resume the preview. When the device requests reduced motion, the preview starts paused.

The live preview isolates the disc above the controls. Replace the current artwork only after the new image opens successfully. If it fails to open, explain the error and preserve the current preview and available save actions.

| Action | Finished file |
| --- | --- |
| **Save PNG** | Transparent square image with upright cover art, independent of the preview angle. The disc occupies the same fraction of the frame width as in the portrait video, with equal margins on all sides. |
| **Save WebM** | Transparent, silent six-second VP9 video at 1080 × 1920 for editing. The area outside the record and the spindle hole remain transparent. |
| **Save MP4** | Silent six-second MP4 at 1080 × 1920 with a black background. The whole record is centered with room above and below for Story text. Every clip starts with the cover art upright and completes one clockwise turn, regardless of the preview angle or pause state. |

The artwork and exports stay on the device. Generate video on demand. Show the filename and a Cancel action during export. Saving the PNG requires no video generation. If local video export fails, explain the failure and keep the PNG available.

## Implementation slices

1. **Sample record to Story.** Start with a minimal Waku page and a sample record. Verify local MP4 generation and saving on iPhone Safari and desktop Chromium. Check that the clip from each path opens in Instagram Stories on the iPhone, frames the entire disc, and plays one full turn.
2. **Personal artwork to preview and video.** Add the accessible file picker and desktop drop target. Verify that square and rectangular artwork produce the same centered label crop in the live preview and saved video. Reuse the record drawing across both.
3. **SoundCloud cover and complete download flow.** Add the upright PNG. Verify that SoundCloud accepts it and that the disc edge reads at thumbnail size. Check all three download controls on mobile, keyboard operation, reduced motion, and PNG availability after a video export failure.

In slice 2, compare the disc width in both video formats and try replacing valid artwork with a corrupt file. In slice 3, check the square margins and save a PNG before requesting any video. Verify the alpha channel of the PNG and WebM over a contrasting layer.

For the playback check, pause the preview halfway through a turn and export the video. Verify that its first frame is upright and that it completes one clockwise turn in six seconds. Repeat with reduced motion enabled and confirm the preview starts paused.

Use Waku with TypeScript for the page. Keep artwork selection, drawing, animation, and export in the interactive React component running in the browser. Explain the Waku-specific decisions as each slice introduces them.

## Scope

The core tool is free and open-source. Defer accounts, billing, premium options, customization controls, and audio integration. A future audio feature could pair an uploaded track with a 15- or 30-second clip.
