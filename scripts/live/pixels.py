"""Independent check on the actual H.264 pictures at the previous worst motions.

The 3D projection is used only to choose the face region. No model velocities
are supplied to the point tracker. This script reads frames and writes numbers.
"""
from argparse import ArgumentParser
from pathlib import Path
import subprocess

import cv2
import numpy as np

from steadiness import read, save, VERSIONS


def track(path, frame, pose, vertical):
    w, h = (720, 1280) if vertical else (1280, 720)
    raw = subprocess.check_output([
        "ffmpeg", "-nostdin", "-v", "error", "-ss", f"{(frame-1)/60:.8f}",
        "-i", path, "-map", "0:v:0", "-frames:v", "3", "-an", "-pix_fmt", "gray",
        "-f", "rawvideo", "pipe:1"])
    images = np.frombuffer(raw, np.uint8).reshape(3, h, w)
    p = np.array(pose["head"][:2])
    corner = np.array(pose["top"][:2])
    radius = np.linalg.norm(corner - p) * .85
    x, y = np.round(p * [1, -1] + [w / 2, h / 2]).astype(int)
    k = int(radius + 65)
    x0, y0 = max(x - k, 0), max(y - k, 0)
    frames = images[:, y0:y+k, x0:x+k].copy()
    dy, dx = np.ogrid[y0:y0+frames.shape[1], x0:x0+frames.shape[2]]
    area = (dx - x)**2 + (dy - y)**2 <= radius**2
    pts = cv2.goodFeaturesToTrack(frames[1], 110, .005, max(3., radius/12),
                                  mask=area.astype(np.uint8))
    assert pts is not None
    mask = np.ones(len(pts), dtype=bool)
    displacements = []
    for j in (0, 2):
        moved, valid, _ = cv2.calcOpticalFlowPyrLK(frames[1], frames[j], pts, None,
                                                   winSize=(21, 21), maxLevel=3)
        back, ok, _ = cv2.calcOpticalFlowPyrLK(frames[j], frames[1], moved, None,
                                               winSize=(21, 21), maxLevel=3)
        mask &= valid.ravel().astype(bool) & ok.ravel().astype(bool)
        mask &= np.linalg.norm((pts - back).reshape(-1, 2), axis=1) < .85
        displacements.append((moved - pts).reshape(-1, 2))
    assert mask.sum() >= 6, (frame, len(pts), mask.sum())
    arrive, leave = (-displacements[0][mask], displacements[1][mask])
    accel = np.linalg.norm(leave - arrive, axis=1)
    return dict(features=int(mask.sum()), down=[round(float(np.median(v[:, 1])), 3) for v in (arrive, leave)],
                median=round(float(np.median(accel)), 3))


def compare(before, after, movies, fmt):
    name = "把明年唱给你-" + VERSIONS[fmt] + ".mp4"
    old = read(before / (fmt + "-pose.json"))
    current = read(after / (fmt + "-pose.json"))
    cases = read(before / (fmt + "-motion.json"))["head"]["spikes"]
    measurements = []
    for frame, time, shot, _ in cases:
        for poses in [old, current]:
            assert all(p["shot"] == shot for p in poses[frame-1:frame+2])
        a = track(before / name, frame, old[frame], fmt == "portrait")
        b = track(movies / name, frame, current[frame], fmt == "portrait")
        print(fmt, time, a, "->", b, flush=True)
        measurements.append(dict(frame=frame, sec=time, shot=shot, before=a, after=b))
    save(after / (fmt + "-tracking.json"), measurements)
    assert measurements[0]["after"]["median"] < measurements[0]["before"]["median"]
    assert np.median([r["after"]["median"] for r in measurements]) < np.median(
        [r["before"]["median"] for r in measurements])


if __name__ == "__main__":
    cv2.setNumThreads(1)
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("formats", nargs="*")
    cli.add_argument("--before", type=Path, default=Path(".renders/encore/perf/before"))
    cli.add_argument("--after", type=Path, default=Path(".renders/encore/perf/after"))
    cli.add_argument("--movies", type=Path, default=Path("."))
    options = cli.parse_args()
    for key in options.formats or VERSIONS:
        compare(options.before, options.after, options.movies, key)
