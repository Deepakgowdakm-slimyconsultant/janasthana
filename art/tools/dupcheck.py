#!/usr/bin/env python3
"""Find identical and near-identical reference sheets.

    python3 art/tools/dupcheck.py [art directory]

Two files with the same md5 are the same image. Two different files with a close
perceptual signature are the same image re-encoded, re-cropped slightly, or a
generation that drifted back to an earlier sheet. That happened twice in this
pack's history, which is why the check is here.

Signature: 48 x 27 greyscale thumbnail, compared as mean absolute difference on
0-255 values. Below the threshold, look at the pair before deciding which file
name is wrong.

Needs Pillow. No other dependency.
"""
import hashlib
import os
import sys

from PIL import Image

THRESHOLD = 6.0          # mean absolute difference on a 0-255 scale
SIGNATURE = (48, 27)     # 16:9, small enough to be stable, big enough to matter


def md5(path):
    h = hashlib.md5()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def signature(path):
    with Image.open(path) as im:
        im = im.convert("L").resize(SIGNATURE, Image.LANCZOS)
        return list(im.getdata())


def distance(a, b):
    return sum(abs(x - y) for x, y in zip(a, b)) / len(a)


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..")
    files = []
    for dirpath, _dirnames, filenames in os.walk(root):
        for name in sorted(filenames):
            if name.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
                files.append(os.path.join(dirpath, name))
    files.sort()
    if not files:
        print("no images under", root)
        return 1

    print(f"{len(files)} images under {os.path.normpath(root)}")

    by_md5 = {}
    for path in files:
        by_md5.setdefault(md5(path), []).append(path)

    identical = [paths for paths in by_md5.values() if len(paths) > 1]
    print(f"\nidentical files (same md5): {len(identical)}")
    for paths in identical:
        for path in paths:
            print("  ", os.path.relpath(path, root))

    sigs = [(path, signature(path)) for path in files]
    pairs = []
    for i in range(len(sigs)):
        for j in range(i + 1, len(sigs)):
            d = distance(sigs[i][1], sigs[j][1])
            if d < THRESHOLD:
                pairs.append((d, sigs[i][0], sigs[j][0]))
    pairs.sort()

    print(f"\nperceptual pairs closer than {THRESHOLD}: {len(pairs)}")
    for d, a, b in pairs:
        print(f"  {d:5.2f}  {os.path.relpath(a, root)}  ~  {os.path.relpath(b, root)}")

    if identical or pairs:
        print("\nLook at each pair before changing anything: one of the two names may be wrong.")
        return 1
    print("\nNo duplicates.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
