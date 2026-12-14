from timeline import Path, json, spans

words = json.loads(Path("words.json").read_text("utf8"))


def stamp(t):
    s, m = divmod(round(t * 1000), 1000)
    h, s = divmod(s, 3600)
    mnt, s = divmod(s, 60)
    return f"{h:02}:{mnt:02}:{s:02},{m:03}"


def fmt(line):
    def cost(x):
        return len(x) + (
            12
            if x.split()[-1].lower()
            in "a an the in of and for at by to or his he my their we is they from".split()
            else 0
        )

    if len(line) <= 42:
        return line
    spaces = [
        k for k, c in enumerate(line) if c == " " and k <= 42 and len(line) - k <= 43
    ]
    if not spaces:
        return None
    idx = min(
        spaces,
        key=lambda k: abs(k - len(line) * 0.485)
        + cost(line[:k])
        - k
        - (6 if line[k - 1] in ",.?" else 0),
    )
    return line[:idx] + "\n" + line[idx + 1 :]


out = []
t = 0
for i, (a, n) in enumerate(spans):
    b = a + n / 24
    items = [(tm, wd.replace("Eric", "Erik")) for tm, wd in words if a <= tm < b]
    if i == 11:
        items[0] = (items[0][0], "[Erik] " + items[0][1])
        items = [
            (tm, "[Martin] " + w if 101.4 < tm < 101.9 and w == "The" else w)
            for tm, w in items
        ]
    if i == 13:
        items = [
            (
                tm,
                ("“" if w in ["Now", "We"] else "")
                + w
                + ("”" if w in ["scientists,", "disciplines."] else ""),
            )
            for tm, w in items
        ]
    best = {len(items): (0, [])}
    for j in range(len(items) - 1, -1, -1):
        st = items[j][0]
        opts = []
        for k in range(j + 1, min(j + 21, len(items)) + 1):
            s = " ".join(w for tm, w in items[j:k])
            en = items[k][0] if k < len(items) else b
            line = fmt(s)
            if not line:
                continue
            dt = en - st
            score = (
                6
                + abs(dt - 3.4) * 1.8
                + max(0, len(s) / max(0.01, dt) - 18) * 3
                + max(0, 1.35 - dt) * 25
                + max(0, dt - 5.8) * 10
            )
            score += sum(100 for _, w in items[j : k - 1] if w.endswith((".", "?")))
            if any(w.startswith("[Martin]") for _, w in items[j + 1 : k]):
                score += 150
            if k < len(items) and items[k][1] in (
                "and",
                "but",
                "when",
                "where",
                "how",
                "can",
                "he,",
                "to",
                "with",
                "especially",
                "who",
                "or",
            ):
                score -= 2.3
            if k < len(items) and items[k][1] in (
                "MIT.",
                "University",
                "shape",
                "them",
                "dad",
                "game",
                "possible,",
                "possible.",
                "origami",
                "than",
                "as",
                "is",
                "was",
                "worked",
                "also",
            ):
                score += 6
            if items[k - 1][1] in (
                "first",
                "school",
                "helped",
                "3D",
                "Dalhousie",
                "Design",
                "packaged",
                "times",
                "cut",
                "into",
                "many",
                "started",
                "used",
                "very",
                "also",
            ):
                score += 5
            if s.endswith((".", "?", ".”")):
                score -= 5
            if s.endswith(","):
                score -= 2.5
            if (
                items[k - 1][1].lower()
                in "a an the in of to for from by or at my he his their we they is as and just".split()
            ):
                score += 7
            if s.endswith(
                (
                    "Erik",
                    "Martin",
                    "Anna",
                    "computer",
                    "New",
                    "high",
                    "straight",
                    "very",
                    "North",
                )
            ):
                score += 6
            opts.append((score + best[k][0], [(st, en, line)] + best[k][1]))
        best[j] = min(opts)
    for st, en, line in best[0][1]:
        out.append(
            f"{len(out) + 1}\n{stamp(t + max(0, st - a - 0.05))} --> {stamp(t + en - a - 0.09)}\n{line}\n"
        )
    t += n / 24
Path("../The Demaines.srt").write_text("\n".join(out) + "\n", encoding="utf8")
print(" | ".join(x.split("\n", 2)[2].strip().replace("\n", " / ") for x in out))
