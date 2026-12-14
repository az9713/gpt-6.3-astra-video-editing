from pathlib import Path
import json
import os

os.chdir(Path(__file__).resolve().parent)
title = "The Demaines and the Mathematics of Folding"
clips = [
    [0, 25.7],
    [36.45, 46.05],
    [199.23, 238.3],
    [265.7, 309.65],
    [316.85, 332],
    [339.15, 345.35],
    [351.3, 360.4],
    [374.9, 386.95],
    [396.5, 416.55],
    [492.38, 502.65],
    [511.1, 541.7],
    [93.98, 110.5],
    [615.8, 658.35],
    [1072.8, 1086.3],
]
spans = [(a, round((b - a) * 24)) for a, b in clips]
credits = 7200 - sum(n for a, n in spans)
chapters = {
    0: "Erik and Martin Demaine",
    2: "A school bus for a classroom",
    4: "From Dalhousie to Waterloo",
    8: "Computational origami",
    9: "One straight cut",
    11: "Two job offers at MIT",
    12: "Curved creases",
    13: "A shared practice",
}


def report():
    t = 0
    output = []
    with open("chapters.txt", "w", encoding="utf8") as f:
        f.write(
            ";FFMETADATA1\ntitle="
            + title
            + "\nartist=Turing\ncomment=Five-minute edit of https://www.youtube.com/watch?v=KO5hmXEx48I\n"
        )
        for i, (a, n) in enumerate(spans):
            output.append(
                dict(
                    source_in=a,
                    source_out=round(a + n / 24, 5),
                    first_frame=t,
                    frames=n,
                    at=round(t / 24, 5),
                )
            )
            if i in chapters:
                end = next(
                    (sum(x[1] for x in spans[:j]) for j in chapters if j > i), 7200
                )
                f.write(
                    f"[CHAPTER]\nTIMEBASE=1/24\nSTART={t}\nEND={end}\ntitle={chapters[i]}\n"
                )
            t += n
    Path("final-edit.json").write_text(
        json.dumps(dict(fps=24, clips=output, credit_frames=credits), indent=2)
    )


if __name__ == "__main__":
    report()
