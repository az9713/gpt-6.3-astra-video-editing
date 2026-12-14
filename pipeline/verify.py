from timeline import Path, json, spans, chapters
import subprocess as sp

video = "../The Demaines.mp4"


def ffprobe(*args):
    return json.loads(
        sp.check_output(["ffprobe", "-v", "error", "-of", "json", *args, video])
    )


meta = ffprobe(
    "-show_entries",
    "stream=index,codec_name,width,height,channels,avg_frame_rate,duration,nb_frames,start_time:format=duration,size:chapter=start_time,end_time:chapter_tags=title",
)
print(json.dumps(meta, indent=2), flush=True)
Path("check.json").write_text(json.dumps(meta, indent=2))
ts = [0]
for a, n in spans:
    ts.append(ts[-1] + n)
times = sorted(
    set(
        [k for t in ts for k in (t - 2, t + 1) if k >= 0]
        + [
            1,
            24 * 18,
            24 * 43,
            24 * 122,
            24 * 129,
            24 * 175,
            24 * 199,
            24 * 208,
            24 * 217,
            24 * 232,
            24 * 260,
            24 * 289,
            24 * 297,
            7199,
        ]
    )
)
exp = "+".join(f"eq(n\\,{k})" for k in times)
print(times, flush=True)
with open("decode.txt", "w") as log:
    sp.run(
        [
            "ffmpeg",
            "-nostdin",
            "-hide_banner",
            "-nostats",
            "-xerror",
            "-y",
            "-threads",
            "4",
            "-filter_threads",
            "3",
            "-i",
            video,
            "-map",
            "0:v:0",
            "-vf",
            f"select={exp},scale=288:162,tile=5x9:padding=2",
            "-fps_mode",
            "vfr",
            "-q:v",
            "2",
            "review%d.jpg",
            "-map",
            "0:a:0",
            "-af",
            "ebur128=peak=true:framelog=verbose",
            "-f",
            "null",
            "-",
        ],
        stderr=log,
        check=True,
    )
print(Path("decode.txt").read_text(errors="replace")[-850:])
v, a, s = meta["streams"][:3]
assert (
    v["nb_frames"] == "7200"
    and float(meta["format"]["duration"]) == 300
    and float(a["duration"]) == 300
    and v["width"] == 1920
)
assert s["codec_name"] == "mov_text" and len(meta["chapters"]) == len(chapters)
assert "[Martin] The [Martin]" not in Path("../The Demaines.srt").read_text(
    encoding="utf8"
)
print("PASS")
