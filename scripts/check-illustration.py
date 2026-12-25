#!/usr/bin/env python3
"""Census the illustration set and flag inconsistencies.

For every illustration stem: dimensions, frame count, frame durations and size
per format; poster stems fold into their base stem. Flags: gif without an
mp4 companion (player needs mp4+poster), missing poster, gif-vs-poster
dimension mismatch. Exit 1 on problems, 0 on clean.

Usage: python3 scripts/check-illustration.py [illustrations-dir]
"""
import os
import sys

from PIL import Image

d = sys.argv[1] if len(sys.argv) > 1 else "prototypes/illustrations"
if not os.path.isdir(d):
    print("no such directory:", d)
    sys.exit(2)

# stem -> {ext: path}, folding "<base>-poster.png" into "<base>"
stems = {}
for fn in sorted(os.listdir(d)):
    base, ext = os.path.splitext(fn)
    ext = ext.lower()
    if ext not in (".gif", ".mp4", ".png", ".svg"):
        continue
    if base.endswith("-poster") and os.path.exists(os.path.join(d, base[:-7] + ".gif")):
        base = base[:-7]
        ext = ".poster"
    stems.setdefault(base, {})[ext] = os.path.join(d, fn)

bad = 0
for base, files in sorted(stems.items()):
    print("==", base)
    dims = {}
    for ext in (".svg", ".gif", ".mp4", ".poster"):
        path = files.get(ext)
        if not path:
            continue
        kb = os.path.getsize(path) // 1024
        extra = ""
        key = ext[1:]
        if ext == ".gif":
            im = Image.open(path)
            durs = []
            for i in range(im.n_frames):
                im.seek(i)
                durs.append(im.info.get("duration"))
            dims[key] = im.size
            extra = "frames=%d durs=%s... total=%dms" % (im.n_frames, durs[:4], sum(x or 0 for x in durs))
        elif ext == ".poster":
            im = Image.open(path)
            dims[key] = im.size
        print("   %-7s %-10s %6dKB %s" % (ext, dims.get(key, "-"), kb, extra))
    if ".gif" in files and ".mp4" not in files:
        print("   PROBLEM: gif without mp4 companion (player needs mp4)")
        bad += 1
    if ".gif" in files and ".poster" not in files:
        print("   PROBLEM: gif without poster (paused default state)")
        bad += 1
    if dims.get("gif") and dims.get("poster") and dims["gif"] != dims["poster"]:
        print("   PROBLEM: gif %s vs poster %s dimension mismatch" % (dims["gif"], dims["poster"]))
        bad += 1

print("FAIL: %d problem(s)" % bad if bad else "OK")
sys.exit(1 if bad else 0)