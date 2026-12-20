"""Render an original Mandelbrot zoom as raw RGB frames on stdout (pipe into ffmpeg).

Exponential zoom toward a boundary point, smooth iteration colouring with a warm cosine palette,
iteration budget growing with depth so detail never collapses to black. Frames render in parallel.
"""
import sys
from multiprocessing import Pool
import numpy as np

W, H, FPS, SECONDS = 1280, 720, 30, 8
CX, CY = -0.743643887037158704752191506114774, 0.131825904205311970493132056385139
START, END = 3.0, 3e-6  # horizontal span of the view, start and end
FRAMES = FPS * SECONDS

def palette(t):
    # Cosine palette (Inigo Quilez style): deep violet, magenta, amber.
    a, b = np.array([0.5, 0.35, 0.45]), np.array([0.5, 0.4, 0.4])
    c, d = np.array([1.0, 1.0, 1.0]), np.array([0.05, 0.25, 0.55])
    return a + b * np.cos(2 * np.pi * (c * t[..., None] + d))

def frame(i):
    f = i / (FRAMES - 1)
    span = START * (END / START) ** f
    maxiter = int(200 + 1400 * f)
    xs = np.linspace(CX - span / 2, CX + span / 2, W)
    ys = np.linspace(CY - span * H / W / 2, CY + span * H / W / 2, H)
    c = xs[None, :] + 1j * ys[:, None]
    z = np.zeros_like(c)
    n = np.zeros(c.shape)
    alive = np.ones(c.shape, bool)
    for k in range(maxiter):
        z[alive] = z[alive] ** 2 + c[alive]
        esc = alive & (np.abs(z) > 4)
        n[esc] = k + 1 - np.log2(np.log(np.abs(z[esc])))
        alive &= ~esc
        if not alive.any():
            break
    t = np.sqrt(np.maximum(n, 0)) * 0.18 + f * 0.6
    rgb = palette(t)
    rgb[alive] = (0.03, 0.02, 0.05)  # inside the set: near-black violet
    return (np.clip(rgb, 0, 1) * 255).astype(np.uint8).tobytes()

if __name__ == '__main__':
    with Pool() as pool:
        for i, buf in enumerate(pool.imap(frame, range(FRAMES), chunksize=2)):
            sys.stdout.buffer.write(buf)
            if i % 30 == 0:
                print(f'frame {i}/{FRAMES}', file=sys.stderr, flush=True)
