![Scroll Video — Move through video as you scroll](cover.png)

# Scroll Video

A video scrubbed by page scroll. The stage stays pinned as scrolling forward advances the clip, scrolling back rewinds it and captions appear at set points.

## What it uses

Vanilla JavaScript links scroll position to video time. CSS pins the stage and Vite builds the site.

**Local setup** · Node.js 22.22.2 and npm. Use a browser with H.264 playback. The MP4 is included. Python and FFmpeg are optional tools for regenerating it.

[Run it locally](#quickstart)

![Mandelbrot zoom paused at the caption about easing](docs/scroll-preview.png)

- One `<video>`, one scroll listener, one `requestAnimationFrame` loop. No libraries.
- The clip is encoded all-intra (`-g 1`) so every frame can be decoded on its own when seeking.
- The playhead eases toward the scroll target and only seeks when the frame changes and no seek is in flight.
- Progress bar, scroll-linked zoom and captions run off one CSS variable, `--p`.
- `prefers-reduced-motion` turns off easing and decorative motion. iOS Safari is unlocked on first touch.

## Quickstart

Use Node.js 22.22.2 and npm, and a browser that can play H.264 MP4 video. The checkout already includes the clip and poster, so the web app needs no renderer tools.

```bash
npm ci
npm run dev        # http://localhost:5792
```

Stop the dev server before previewing a build because both commands use port 5792.

```bash
npm run build
npm run preview    # serves dist/ at http://localhost:5792
```

To deploy, serve `dist/` at the root of a static site.

## Footage and optional rendering

`public/zoom.mp4` is the original eight-second Mandelbrot zoom at 960×540 and 30 fps. The source renderer generates 1280×720 RGB frames, and `scripts/render-clip.sh` encodes an H.264 all-intra clip and writes its first frame as the poster.

To regenerate the two assets, install Bash, Python 3 with NumPy, and FFmpeg with the `libx264` encoder. The renderer replaces the files in `public/`.

```bash
npm run clip
```

For replacement footage, use an all-intra H.264 clip for smooth seeking and update the poster to match:

```bash
ffmpeg -i in.mp4 -vf scale=960:-2 -c:v libx264 -crf 30 -g 1 -movflags +faststart -an public/zoom.mp4
```

## Contributor checks

See [CONTRIBUTING.md](CONTRIBUTING.md) for the scroll and reduced-motion smoke checks and the optional Chrome capture script.

MIT licensed. See [LICENSE](LICENSE).
