# Spinn

Turn cover art into a still image or a video of a spinning record. The artwork fills the disc.

Spinn centers your artwork by default. Use **Adjust artwork** to move or zoom the crop. Select **Export** to choose a file format. The browser creates each file on your device.

| Download | Dimensions | Background | Use |
| --- | --- | --- | --- |
| PNG | 1080 × 1080 | Transparent | Still cover or image overlay |
| WebM (VP9) | 1080 × 1920 | Transparent | Video overlay in an editor that supports WebM alpha |
| MP4 (H.264) | 1080 × 1920 | Black | Posting a finished video |

Both videos are silent and make one clockwise turn in 15 seconds. Each file starts upright, even if you pause the record at another angle. Some players display transparent pixels as black. Check the WebM over a colored layer in a compatible editor.

## Run locally

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. Open the local URL that Waku prints.

## How the page works

1. Waku prerenders the home page. The client component draws the sample after React starts in the browser. The preview shows one clockwise turn every 15 seconds.
2. The picker and drop target decode files locally. Each successful selection starts with a centered crop. The preview and downloads use the same applied crop. No server action receives the image.
3. The PNG uses the upright record. Video downloads load Mediabunny and use WebCodecs to encode 450 frames at 30 fps. WebM preserves alpha. MP4 adds black behind each frame. Use HTTPS or localhost. If an encoder is unavailable, the PNG remains available.

## Verify

Install Google Chrome and FFmpeg with ffprobe. Run `npx playwright install webkit` once. Run `npm run typecheck` and `npm test`. The tests build the production site and use port 4173.

The mobile tests use WebKit at a phone viewport. For release checks, save an MP4 on iPhone Safari and another on desktop Chrome. Open both in Instagram Stories on the iPhone. Check the disc edges, upright first frame, and complete clockwise turn. Check the PNG in SoundCloud at thumbnail size.

## License

Spinn uses the [MIT License](LICENSE).

Geist uses the [SIL Open Font License](public/fonts/OFL.txt).
