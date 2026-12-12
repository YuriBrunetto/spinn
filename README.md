# Spinn

Choose cover art to create a square JPG for SoundCloud and a silent six-second MP4 for Instagram Stories. The browser creates both files locally.

## Run locally

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. Open the local URL that Waku prints.

## How the page works

1. Waku prerenders the home page. The client component draws the sample after React starts in the browser. CSS rotates the complete disc once every six seconds.
2. The picker and drop target decode files locally. Each successful selection creates one disc with a centered crop. The preview and both exports use that disc. No server action receives the image.
3. The JPG uses an upright disc on a square canvas. Only **Save video** loads Mediabunny. It uses the browser's H.264 encoder to write 180 frames at 30 fps. Use HTTPS or localhost for WebCodecs. Browsers without a compatible encoder can still save the JPG.

## Verify

Install Google Chrome and FFmpeg with ffprobe. Run `npx playwright install webkit` once. Run `npm run typecheck` and `npm test`. The tests build the production site and use port 4173.

The mobile tests use WebKit at a phone viewport. For release checks, save a clip on iPhone Safari and another on desktop Chrome. Open both in Instagram Stories on the iPhone. Check the disc edges, upright first frame, and complete clockwise turn. Check the JPG in SoundCloud at thumbnail size.

## License

Spinn uses the [MIT License](LICENSE).
