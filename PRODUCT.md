# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Use Waku with TypeScript. An interactive React component in the browser handles artwork selection, drawing, animation, and export.

## Users

Music producers who have finished a track and want to share the release on SoundCloud and Instagram.

## Product Purpose

Spinn turns one image into a transparent square PNG, a transparent WebM loop for editing, and an MP4 with a black background for posting.

## Positioning

Spinn prints the producer’s cover art to the edge of a record. The free, open-source tool creates all files on the producer’s device.

## Operating Context

Producers start with a sample record on a phone or desktop. They select **Choose artwork** or drop an image onto the record on desktop. The preview shows the spinning record against black. A floating toolbar groups playback and artwork controls. The header Export menu lists each format and background.

Verify local video export in iPhone Safari and desktop Chromium. Check MP4 clips from both browsers in Instagram Stories on iPhone. Check that SoundCloud accepts the PNG and that the record edge remains visible at thumbnail size.

## Capabilities and Constraints

- Start with a centered circular crop for square and rectangular cover art. Let producers move or zoom the crop while the record is upright. Use the applied crop in the preview and every download.
- Center the face-on record. Fill 82% of the frame width with the disc. The spindle hole measures 7.5% of the disc diameter.
- Turn the artwork and its subtle paper grain, creases, and imperfections clockwise once every 15 seconds. Keep the light that reveals the embossed ring stationary. Each export starts upright, regardless of the preview angle.
- **Save PNG** produces a transparent 1080 × 1080 image with equal margins. The record occupies the same fraction of the frame width as in the portrait videos.
- **Save WebM** preserves transparency. **Save MP4** fills transparent areas with pure black. Show the filename during preparation and allow cancellation. Target 1080 × 1920 pixels. Center the entire record with space above and below for Story text. Each silent 15-second clip loops at 30 fps and contains one full turn.
- Replace the current artwork only after the new image opens. If it fails, explain the error and preserve the preview and available save actions.
- If video export fails, explain the failure and keep **Save PNG** available. Saving a PNG never requires video generation.
- Defer accounts, billing, premium options, additional customization, and audio integration.

## Evidence on Hand

[MVP.md](MVP.md) specifies the workflow, rendering requirements, and acceptance checks. [GLOSSARY.md](GLOSSARY.md) defines cover art, artwork crop, record, and spindle hole.

## Product Principles

1. Keep artwork and exports on the device.
2. Let producers save each file independently.
3. Make exports predictable even when producers pause the preview.
4. Preserve the last usable result when an operation fails.

## Accessibility & Inclusion

Provide an accessible file picker and keyboard access to all controls. Let producers pause and resume the preview. Start it paused when the device requests reduced motion.
