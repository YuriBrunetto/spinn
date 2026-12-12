---
name: Spinn
description: A centered vinyl record with compact controls on a near-black background.
colors:
  primary: "#fafafa"
  ink: "#111"
  primary-hover: "#dedede"
  stage: "#0a0a0a"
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
    textColor: "{colors.primary}"
    typography: "{typography.action}"
    rounded: "{rounded.button}"
    padding: "10px 0"
  button-export-hover:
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

**Creative North Star: "The record on a dark turntable"**

The record takes the center of the screen. Its grooves catch the light as the cover art turns. The surrounding space stays dark and still.

A small header leaves room for the record. A light artwork button draws the eye below the label. Three equal download buttons let producers compare the formats at a glance.

**Key Characteristics:**

- One face-on record with a circular center label.
- A near-black workspace with monochrome controls.
- A compact row for playback and artwork selection above three export choices.

## Colors

The cover art supplies the color. The controls use shades of gray, with pale red for errors.

### Primary

- **Paper white** fills the artwork button and marks primary text and icons elsewhere.
- **Ink** keeps the artwork button legible over paper white and its darker hover shade.

### Neutral

- **Stage** extends to every edge of the viewport.
- **Muted gray** identifies filenames, hints, status messages, and export details.
- **Line** separates the controls from the downloads.
- **Playback charcoal** and its **gray rim** distinguish the round playback button from the stage.
- **Hover charcoal** appears under enabled secondary actions on devices that support hover.
- **White** marks keyboard focus, the drop target, and Cancel.

### Feedback

Use **pale red** for inline errors. Include text that identifies the failure and explains what the producer can do next.

**The Cover Art Rule.** Keep the sample label colors inside the record. The controls retain their colors when the producer replaces the artwork.

## Typography

Spinn serves Geist locally and falls back to sans-serif. Weight separates actions from supporting text.

### Hierarchy

- **Wordmark** pairs the tightest tracking and heaviest weight with the 30px record mark.
- **Body** sets the default text and inline errors.
- **Action** identifies the artwork picker, format names, and Cancel.
- **Caption** identifies the current image, local processing, instructions, and progress.
- **Detail** describes each export and fits the local processing note into compact headers.

## Layout

The header places Spinn at the left and the privacy note at the right. Use 24px vertical padding and horizontal padding of `clamp(18px, 3vw, 48px)`.

Center the studio in the remaining space. Limit the controls to 480px with at least 16px on each side. Center the square preview independently so it can extend past the controls.

| Dimension | Standard | Compact |
| --- | --- | --- |
| Preview width | `clamp(210px, min(60svh, 99vw), 550px)` | `clamp(200px, min(99vw, 100svh - 300px), 440px)` |
| Header vertical padding | 24px | 16px |
| Space above and below the export divider | 28px and 14px | 20px and 10px |

Use compact spacing at widths up to 480px or heights up to 710px. Stack the two export details on separate lines. Keep all three formats in one row. Respect the bottom safe area. Hide the drop hint when the primary pointer is coarse.

## Elevation & Depth

The studio uses no box shadows. A thin divider separates the two rows of controls. Concentric grooves and two opposing reflections give the vinyl depth. Keep these reflections on the rotating canvas.

## Shapes

The record, center label, spindle hole, and playback button share a circular outline. The artwork button has fully rounded ends. Export and Cancel buttons show smaller rounded corners on hover. Use a 1px border for the playback rim and export divider.

## Components

### Record preview

The preview shows the same record that Spinn exports. On the 1080px square canvas, the record radius is 465px. Center the largest square crop inside a label with a radius of 181px. Cut a transparent hole with a radius of 13px.

Rotate the complete record clockwise at a constant speed, once every six seconds. Start paused when the device requests reduced motion. During a drag, inset a 2px dashed white outline by 16px. Change the caption to “Drop artwork here”.

### Playback and artwork

Place the 44px playback circle to the left of **Choose artwork**. Leave 10px between them. Show the action available next, either Pause or Resume. Keep the filename above both buttons. Truncate long filenames with an ellipsis.

All buttons have a minimum height of 44px. On hover, transition the background over 150ms with ease-out. Keyboard focus adds a 2px white outline with a 3px offset. Disabled buttons retain half opacity and ignore hover.

### Downloads

Place a 16px download icon beside each format name. Leave 5px between the name and the details. List the formats in this order.

| Format | Detail | Output |
| --- | --- | --- |
| PNG | Square · Transparent | 1080 × 1080 still |
| WebM | 6s loop · Transparent | 1080 × 1920 video |
| MP4 | 6s loop · Black | 1080 × 1920 video for posting |

### Progress and errors

Show the video filename beside an underlined **Cancel** button below the downloads. Disable both video buttons during export. Keep PNG available. Place an image error near the picker and an export error below the downloads. Let long messages wrap.

## Do's and Don'ts

### Do:

- **Do** center the record above the controls at every viewport size.
- **Do** keep the artwork button visible when the drop hint disappears.
- **Do** show the background of each format next to its size or duration.

### Don't:

- **Don't** tint the controls with colors from the center label.
- **Don't** draw the studio background into transparent PNG or WebM exports.
- **Don't** change the preview angle when the producer pauses the record.
