---
name: Spinn
description: A centered record on an open black canvas with a floating artwork toolbar.
colors:
  primary: "#fafafa"
  ink: "#111"
  primary-hover: "#dedede"
  stage: "#000000"
  toolbar: "#191919"
  muted: "#a1a1a1"
  line: "#2c2c2c"
  playback: "#191919"
  rim: "#383838"
  hover: "#222"
  white: "#ffffff"
  error: "#ffadad"
typography:
  wordmark:
    fontFamily: "Geist, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Geist, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4
  action:
    fontFamily: "Geist, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: normal
  caption:
    fontFamily: "Geist, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  detail:
    fontFamily: "Geist, sans-serif"
    fontSize: "12px"
    fontWeight: 400
rounded:
  button: "10px"
  capsule: "24px"
  disc: "50%"
spacing:
  detail: "5px"
  icon: "8px"
  controls: "10px"
  caption: "18px"
components:
  button-choose:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.capsule}"
    padding: "0 22px"
  button-choose-hover:
    backgroundColor: "{colors.primary-hover}"
  button-playback:
    backgroundColor: "{colors.playback}"
    textColor: "{colors.primary}"
    rounded: "{rounded.capsule}"
    width: "44px"
  button-playback-hover:
    backgroundColor: "{colors.hover}"
  button-export:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.capsule}"
  button-export-hover:
    backgroundColor: "{colors.primary-hover}"
  button-format:
    textColor: "{colors.primary}"
    typography: "{typography.action}"
    rounded: "{rounded.button}"
    padding: "10px 0"
  button-format-hover:
    backgroundColor: "{colors.hover}"
  button-cancel:
    textColor: "{colors.white}"
    typography: "{typography.action}"
    rounded: "{rounded.button}"
  button-cancel-hover:
    backgroundColor: "{colors.hover}"
  record:
    rounded: "{rounded.disc}"
  alert:
    textColor: "{colors.error}"
    typography: "{typography.body}"
---

# Design System: Spinn

## Overview

The record takes the center of the screen. The cover art fills the disc and turns against pure black.

The floating toolbar groups playback and artwork controls below the record. The header provides a separate Export menu.

## Colors

The cover art supplies the color. The controls use shades of gray, with pale red for errors.

### Primary

- **Paper white** fills the artwork and Export buttons and marks primary text and icons elsewhere.
- **Ink** keeps both buttons legible over paper white and its darker hover shade.

### Neutral

- **Stage** extends to every edge of the viewport.
- **Muted gray** identifies filenames, hints, status messages, and export details.
- **Line** separates groups in the Export menu.
- **Charcoal** groups the floating toolbar controls against the black stage.
- **Hover charcoal** appears under enabled secondary actions on devices that support hover.
- **White** marks keyboard focus, the drop target, and Cancel.

### Feedback

Use **pale red** for inline errors. Include text that identifies the failure and explains what the producer can do next.

**The Cover Art Rule.** Keep the artwork colors inside the record. The controls retain their colors when the producer replaces the artwork.

## Typography

Spinn serves Geist locally and falls back to sans-serif. Weight separates actions from supporting text.

### Hierarchy

- **Wordmark** pairs the tightest tracking and heaviest weight with the 30px record mark.
- **Body** sets the default text and inline errors.
- **Action** identifies the artwork picker, format names, and Cancel.
- **Caption** identifies the current image, local processing, instructions, and progress.
- **Detail** describes each export and shows the loop duration and frame rate.

## Layout

Place Spinn at the left of the header. Place the privacy note and the white **Export** button at the right. Open the export popover below the button.

Center the record on the black canvas. Float the charcoal toolbar at the bottom center. Respect the bottom safe area. Keep feedback below the toolbar and let long messages wrap.

On small screens, center the filename and loop details above the toolbar. Hide the header privacy note. Keep the note in the export popover.

## Elevation & Depth

Subtle paper grain, creases, and imperfections turn with the artwork. A stationary light reveals a faint embossed ring around the spindle hole.

## Shapes

The record, spindle hole, and playback button share a circular outline. The toolbar, artwork button, and header Export button have fully rounded ends. The export actions and Cancel button have smaller rounded corners.

## Components

### Record preview

The preview matches the MP4 record on pure black. Center the record. Set the disc diameter to 82% of the frame width. Set the spindle hole diameter to 7.5% of the disc diameter.

Rotate the complete record clockwise at a constant speed, once every 15 seconds. Start paused when the device requests reduced motion. During a drag, inset a 2px dashed white outline by 16px. Change the caption to “Drop artwork here”.

### Playback and artwork

Show Pause or Resume at the left of the toolbar. Show the filename above `15s loop · 30 fps` beside the playback button. Truncate long filenames with an ellipsis.

Use a white **Choose artwork** button. Change its label to **Replace artwork** after a successful upload. Show the crop icon after upload with the accessible name **Adjust artwork**.

All buttons have a minimum height of 44px. On hover, transition the background over 150ms with ease-out. Keyboard focus adds a 2px white outline with a 3px offset. Disabled buttons retain half opacity and ignore hover.

### Artwork crop

Start with a centered crop. **Adjust artwork** pauses the preview and shows the record upright. Keep the spindle hole visible. Support drag to move the image and pinch or a slider to zoom. Keep the artwork across the full disc. Provide Reset, Apply, and Cancel.

The editing controls replace the playback and artwork toolbar while the crop editor is open.

### Export menu

Use a native popover at the top right. Stack the format actions vertically in the order below. Show the privacy note inside the popover.

| Format | Detail | Output |
| --- | --- | --- |
| PNG | Square · Transparent | 1080 × 1080 still |
| WebM | 15s loop · Transparent | 1080 × 1920 video |
| MP4 | 15s loop · Black | 1080 × 1920 video for posting |

### Progress and errors

Show the video filename and **Cancel** below the toolbar. Disable both video actions during export. Keep PNG available. Show artwork and export errors below the toolbar.

## Do's and Don'ts

### Do:

- **Do** center the record above the controls at every viewport size.
- **Do** keep the artwork button visible on small screens.
- **Do** show the background of each format next to its size or duration.

### Don't:

- **Don't** tint the controls with colors from the artwork.
- **Don't** draw the studio background into transparent PNG or WebM exports.
- **Don't** change the preview angle when the producer pauses the record.
