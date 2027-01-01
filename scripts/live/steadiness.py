"""Measure 60 Hz pose continuity separately from the MP4 presentation timeline."""
import argparse
from fractions import Fraction
import json
from pathlib import Path
import subprocess

import numpy as np


VERSIONS = {"portrait": "竖屏精华版", "short": "精华版", "full": "轻量版"}
ANCHORS = ("head", "top", "neck", "grille", "free", "hand", "heel", "cat",
           "rabbit", "drummer", "pick", "keys", "mallet", "fov")


def read(path):
    return json.loads(path.read_text())


def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1))


def pct(values):
    return np.round(np.percentile(values, [50, 95, 99, 100]), 4).tolist()


def inspect(directory, fmt):
    records = read(directory / (fmt + "-pose.json"))
    n = len(records)
    assert n == (10301 if fmt == "full" else 3600)
    cutoff = np.array([360, 640] if fmt == "portrait" else [640, 360])
    shot = np.array([r["shot"] for r in records])
    assert len(np.unique(shot)) == (100 if fmt == "full" else 42)
    active = np.array([-.01 < r.get("ink", -1) < .36 for r in records])
    # No difference may straddle a camera cut. The centre must be on screen.
    valid = np.r_[False, shot[2:] == shot[:-2], False]
    info = {}
    print(directory.name, fmt, n, "frames: median, p95, p99, worst in px/frame² (degrees for FOV)")
    for key in ANCHORS:
        a = np.array([r.get(key, [np.nan] * 5) for r in records])
        if a.ndim == 1:
            a = np.column_stack([a, np.zeros((n, 4))])
        d1 = np.roll(a, -1, axis=0) - a
        d2 = d1 - np.roll(d1, 1, axis=0)
        err = np.linalg.norm(d2[:, :2], axis=1)
        speed = np.linalg.norm(d1[:, :2], axis=1)
        physical = np.linalg.norm(d2[:, 2:], axis=1) * 1000
        test = valid & (np.abs(a[:, :2]) <= cutoff).all(1) & np.isfinite(err)
        k = np.flatnonzero(test)
        if len(k) < 2:
            continue
        idx = k[np.argsort(err[k])[-6:]][::-1]
        info[key] = dict(
            accel=pct(err[k]), speed=pct(speed[k]), mm=pct(physical[k]), count=len(k),
            over2=int((err[k] > 2).sum()), over4=int((err[k] > 4).sum()),
            during=int(((err > 2) & test & active).sum()),
            spikes=[[int(j), round(j / 60, 4), int(shot[j]), round(err[j], 4)] for j in idx])
        v = info[key]
        print(key, v["accel"], ">2", v["over2"], "during", v["during"], "at", v["spikes"][0][1])
    save(directory / (fmt + "-motion.json"), info)
    return info


def probe(path, output):
    data = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_streams",
        "-show_entries", "stream=time_base,nb_frames:packet=pts,dts,duration,size", "-of", "json", path]))
    pk = data["packets"]
    pts = sorted(int(p["pts"]) for p in pk)
    dts = [int(p["dts"]) for p in pk]
    stream = data["streams"][0]
    tick = Fraction(1, 60) / Fraction(stream["time_base"])
    assert tick.denominator == 1
    tick = int(tick)
    assert len(pk) == int(stream["nb_frames"])
    assert np.array_equal(pts, np.arange(len(pk)) * tick)
    assert np.all(np.diff(dts) == tick) and all(int(p["duration"]) == tick for p in pk)
    sizes = np.array([int(p["size"]) for p in pk])

    def rates(k):
        # Six successive decode packets span 100 ms, regardless of B-frame order.
        m = np.convolve(sizes, np.ones(k) * 8 * 60 / (k * 1e6), mode="valid")
        return dict(peak=round(float(m.max()), 3), at=round(int(m.argmax()) / 60, 3))

    report = dict(n=len(pts), tick=tick, size=pct(sizes), rates={str(k): rates(k) for k in [6, 15, 30, 60]})
    save(output / (path.stem + "-packets.json"), report)
    print(path.name, report, flush=True)
    return report


def detail(folder):
    records = read(folder / "portrait-pose.json")
    start, end = 2135, 2159
    rows = records[start-1:end+2]
    assert len(set(r["shot"] for r in rows)) == 1
    # Screen coordinates are positive upwards. Report downwards travel as positive.
    points = np.array([r["head"][:2] for r in rows])
    velocity = np.diff(points, axis=0)
    acceleration = np.linalg.norm(np.diff(velocity, axis=0), axis=1)
    return dict(first=start, speed=np.round(-velocity[:-1, 1], 3).tolist(),
                acceleration=np.round(acceleration, 3).tolist())


def compare(before, after):
    rows = []
    for fmt, label in VERSIONS.items():
        pair = []
        for folder in [before, after]:
            anchors = read(folder / (fmt + "-motion.json"))
            head = anchors["head"]
            stream = read(folder / ("把明年唱给你-" + label + "-packets.json"))
            pair.append(dict(frames=stream["n"], measured=head["count"], p99=head["accel"][2],
                             flagged=head["over2"], maximum=head["accel"][3],
                             mic=anchors["grille"]["accel"][2], peak=stream["rates"]["6"]["peak"]))
        old, new = pair
        assert old["frames"] == new["frames"]
        assert old["measured"] * .96 <= new["measured"] <= old["measured"] * 1.04
        assert new["maximum"] < old["maximum"] and new["p99"] < old["p99"]
        assert new["mic"] < old["mic"] and new["peak"] < old["peak"]
        rows.append(dict(label=label, before=old, after=new))
    detail_a, detail_b = detail(before), detail(after)
    report = dict(rows=rows, previous=detail_a, current=detail_b, selected=2147)
    save(after / "summary.json", report)
    for row in rows:
        print(row["label"], row["before"], "->", row["after"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("versions", nargs="*")
    parser.add_argument("--movies", type=Path)
    parser.add_argument("--compare", type=Path)
    args = parser.parse_args()
    for p in (args.movies or args.folder).glob("把明年唱给你*.mp4"):
        probe(p, args.folder)
    for name in args.versions or VERSIONS:
        if (args.folder / (name + "-pose.json")).is_file():
            inspect(args.folder, name)
    if args.compare:
        compare(args.compare, args.folder)
