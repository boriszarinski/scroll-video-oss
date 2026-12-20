# Contributing to Scroll Video

Use the [locked setup](README.md#quickstart). Keep changes focused and describe the behavior and browsers you checked in the pull request.

Run `npm run build` and preview the build on port 5792. Scroll into the pinned stage at desktop and phone widths. Check that scrolling forward advances the video and captions, scrolling back rewinds them, and the final section's button returns to the top. Then enable reduced motion in the browser and check that the playhead still tracks the scroll position.

The optional capture script saves screenshots and prints the video times at several positions. It needs Google Chrome installed separately from npm. The default binary path is `/usr/bin/google-chrome`. Set `CHROME` to your browser executable if needed.

```bash
mkdir -p /tmp/scroll-video-captures
node scripts/capture.mjs /tmp/scroll-video-captures
```
