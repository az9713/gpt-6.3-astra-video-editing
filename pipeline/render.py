from timeline import report, spans, credits
import sys
import subprocess as sp
import shutil


def run(*args):
    print(" ".join(map(str, args)), flush=True)
    sp.run(list(map(str, args)), check=True)


def encode(i):
    start, n = (spans + [(1113.987875 - credits / 24, credits)])[i]
    vf = "fps=24:start_time=0,tpad=stop_mode=clone:stop_duration=0.15"
    extra = []
    if i == 4:
        start += 0.35
    if i == 5:
        vf = "setpts=1.23*(PTS-STARTPTS),fps=24:start_time=0"
    if i == 8:
        start += 1.05
    if i == 10:
        start += 0.62
        vf += ",trim=end_frame=710,tpad=stop_mode=clone:stop_duration=1.2"
        extra = ["-i", "fold.png"]
        vf = f"[0:v]{vf}[b];[b][1:v]overlay=enable=between(t\\,13.4\\,24.35)"
    if i == 13:
        extra = ["-ss", "1101.64", "-threads", "3", "-i", "source.mp4"]
        vf = f"[0:v]{vf},trim=end_frame=166,setpts=PTS-STARTPTS[b];[1:v]fps=24:start_time=0,trim=end_frame={n - 166},setpts=PTS-STARTPTS[c];[b][c]concat=n=2:v=1:a=0,fps=24,tpad=stop_mode=clone:stop_duration=0.15"
    if i == 14:
        extra = ["-i", "credit.png"]
        vf = f"[0:v]{vf}[b];[b][1:v]overlay,fade=t=out:st={credits / 24 - 0.68}:d=0.68"
    base = [
        "ffmpeg",
        "-nostdin",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-filter_threads",
        "3",
        "-filter_complex_threads",
        "3",
        "-ss",
        start,
        "-threads",
        "3",
        "-i",
        "source.mp4",
        *extra,
        "-an",
        "-sn",
        "-dn",
        "-filter_complex" if extra else "-vf",
        vf,
        "-frames:v",
        n,
        "-pix_fmt",
        "yuv420p",
        "-r",
        "24",
    ]
    tail = [
        "-bf",
        "0",
        "-g",
        "120",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-colorspace",
        "bt709",
        "-f",
        "h264",
        f"v{i:02d}.h264",
    ]
    try:
        run(
            *base,
            "-c:v",
            "h264_nvenc",
            "-preset",
            "p5",
            "-rc",
            "vbr",
            "-cq",
            18,
            "-b:v",
            "0",
            *tail,
        )
    except sp.CalledProcessError:
        run(
            *base,
            "-c:v",
            "libx264",
            "-threads",
            4,
            "-preset",
            "veryfast",
            "-crf",
            17,
            *tail,
        )


def mux():
    report()
    with open("all.h264", "wb") as out:
        for i in range(len(spans) + 1):
            with open(f"v{i:02d}.h264", "rb") as f:
                shutil.copyfileobj(f, out)
    run(
        "ffmpeg",
        "-nostdin",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-fflags",
        "+genpts",
        "-r",
        24,
        "-i",
        "all.h264",
        "-i",
        "mix.wav",
        "-i",
        "../The Demaines.srt",
        "-f",
        "ffmetadata",
        "-i",
        "chapters.txt",
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-map",
        "2:s",
        "-map_metadata",
        "3",
        "-map_chapters",
        "3",
        "-metadata:s:a:0",
        "language=eng",
        "-metadata:s:s:0",
        "language=eng",
        "-metadata:s:s:0",
        "title=English",
        "-disposition:s:0",
        "0",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "224k",
        "-c:s",
        "mov_text",
        "-movflags",
        "+faststart",
        "../The Demaines.mp4",
    )


for arg in sys.argv[1:]:
    if arg == "mux":
        mux()
    else:
        encode(int(arg))
