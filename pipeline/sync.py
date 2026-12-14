import json
import re
import difflib
import wave
import math
import sys
from pathlib import Path

root = Path(__file__).resolve().parent


def tokens(name):
    for e in json.loads((root / name).read_text(encoding="utf8"))["events"]:
        for s in e.get("segs", []):
            for w in s["utf8"].split():
                if w.lower() not in ["[music]", "[applause]", ">>"]:
                    yield ((e["tStartMs"] + s.get("tOffsetMs", 0)) / 1000, w)


a = list(tokens("source.en.json3"))
b = list(tokens("source.en-orig.json3"))


def norm(words):
    return [
        re.sub("[^a-z0-9]", "", s.lower().replace("eric", "erik")) for t, s in words
    ]


ma = difflib.SequenceMatcher(None, norm(a), norm(b), autojunk=False)
ts = [None] * len(a)
for op, i, j, k, l in ma.get_opcodes():
    if op == "equal":
        ts[i:j] = [t for t, w in b[k:l]]
    elif j > i:
        x = b[k][0] if k < len(b) else 1104
        y = b[l][0] if l < len(b) else 1104
        ts[i:j] = [x + (y - x) * q / (j - i) for q in range(j - i)]
words = [(round(t, 3), w) for t, (_, w) in zip(ts, a)]
(root / "words.json").write_text(json.dumps(words, ensure_ascii=False), "utf8")
if len(sys.argv) == 1:
    for idx, (t, w) in enumerate(words):
        if w.endswith((".", "?", "!")) and idx < len(words) - 1:
            print("%7.2f  %-14s %7.2f %-10s" % (t, w, *words[idx + 1]))
else:
    import array

    with wave.open(str(root / "audio.wav")) as f:
        for lo in sys.argv[1:]:
            t0 = float(lo)
            print(" ".join(f"{t:.2f} {w}" for t, w in words if abs(t0 - t) < 1.9))
            base = max(0, round(t0 * 100) - 70)
            f.setpos(base * 160)
            samp = array.array("h", f.readframes(160 * 140))
            vals = [
                round(
                    10 * math.log10(1 + sum(x * x for x in samp[q : q + 320]) / 320)
                    - 90.3
                )
                for q in range(0, len(samp), 320)
            ]
            print(
                "  ".join(
                    ("%6.2f " % ((base + p * 2) / 100))
                    + "".join(
                        " .:-=+*#%@"[min(9, max(0, int((v + 50) / 4)))]
                        for v in vals[p : p + 10]
                    )
                    for p in range(0, len(vals), 10)
                )
            )
