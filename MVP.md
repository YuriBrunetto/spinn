# Spinn MVP

A producer finishes a track, chooses cover art, and chooses a download. The square PNG and portrait WebM support transparent overlays. The MP4 provides a black background for posting.

## From cover art to record

Open Spinn on a phone or desktop. The preview shows a sample record on pure black. Select **Choose artwork** in the floating toolbar to load an image. Use **Replace artwork** to load a different image. On desktop, you can also drop an image onto the record.

Choosing an image replaces the sample with a centered circular crop. Square and rectangular images follow the same rule. The artwork fills the face of the record. The disc diameter is 82% of the frame width. The spindle hole diameter is 7.5% of the disc diameter.

The record makes one clockwise turn every 15 seconds at a constant speed. Subtle paper grain, creases, and imperfections turn with the artwork. A stationary light reveals a faint embossed ring around the spindle hole. Preserve the artwork colors.

A button lets the producer pause and resume the preview. When the device requests reduced motion, the preview starts paused.

Replace the current artwork only after the new image opens successfully. If it fails to open, explain the error and preserve the current preview and available save actions.

### Adjust artwork

Select **Adjust artwork** to pause the record and edit the crop upright. Keep the spindle hole visible. Drag to reposition the artwork. Pinch or use the zoom slider to zoom in. Keep the artwork across the full disc.

Use **Reset** to restore the default crop. Use **Apply** to save the adjusted crop or **Cancel** to keep the previous crop.

### Downloads

Select **Export** in the header to see the formats.

| Action | Finished file |
| --- | --- |
| **Save PNG** | Transparent 1080 × 1080 image with the artwork upright and the record centered. The spindle hole and area outside the disc remain transparent. |
| **Save WebM** | Transparent, silent 15-second VP9 loop at 1080 × 1920 and 30 fps. The area outside the disc and the spindle hole remain transparent. |
| **Save MP4** | Silent 15-second MP4 loop at 1080 × 1920 and 30 fps. Pure black fills the area outside the disc and shows through the spindle hole. The centered record leaves room above and below for Story text. |

Both video formats start upright and complete one revolution without a jump at the loop boundary. All downloads use the applied artwork crop, regardless of the preview angle. The artwork and exports stay on the device. Generate video on demand. Show the filename and a Cancel action below the toolbar during export. Saving the PNG requires no video generation. If local video export fails, explain the failure and keep the PNG available.

## Implementation slices

1. **Sample record to Story.** Start with a minimal Waku page and a sample record. Verify local MP4 generation and saving on iPhone Safari and desktop Chromium. Check that the clip from each path opens in Instagram Stories on the iPhone, frames the entire disc, and plays one full turn.
2. **Personal artwork to preview and video.** Add the accessible file picker and desktop drop target. Verify that square and rectangular artwork start with a centered crop. Check that an applied crop matches across the live preview and downloads. Reuse the record drawing across both.
3. **SoundCloud cover and complete download flow.** Add the upright PNG. Verify that SoundCloud accepts it and that the disc edge reads at thumbnail size. Check all three download controls on mobile, keyboard operation, reduced motion, and PNG availability after a video export failure.

In slice 2, check drag, zoom, reset, apply, and cancel on mobile and desktop. Compare the disc width in both video formats. Try replacing valid artwork with a corrupt file. In slice 3, check the square margins and save a PNG before requesting any video. Verify the alpha channel of the PNG and WebM over a contrasting layer.

For the playback check, pause the preview halfway through a turn and export the video. Verify that its first frame is upright and that it completes one clockwise turn in 15 seconds. Repeat with reduced motion enabled and confirm the preview starts paused.

Use Waku with TypeScript for the page. Keep artwork selection, drawing, animation, and export in the interactive React component running in the browser. Explain the Waku-specific decisions as each slice introduces them.

## Scope

The core tool is free and open-source. Defer accounts, billing, premium options, additional customization, and audio integration. A future audio feature could pair an uploaded track with a 15- or 30-second clip.
