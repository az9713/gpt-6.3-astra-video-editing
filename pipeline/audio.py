from timeline import spans, credits
import numpy as np
import wave

r = 48000
orig = wave.open("stereo.wav")


def get(t, n):
    orig.setpos(round(t * r))
    data = (
        np.frombuffer(orig.readframes(n), dtype="<i2").reshape(-1, 2).astype("float32")
    )
    assert len(data) == n
    return data


def fade(d, f=0.08, g=0.08):
    a, b = round(f * r), round(g * r)
    d[:a] *= np.sin(np.linspace(0, np.pi / 2, a))[:, None] ** 2
    d[-b:] *= np.cos(np.linspace(0, np.pi / 2, b))[:, None] ** 2


def describe(d):
    rms = np.sqrt(np.mean(d**2))
    return "rms %.2f peak %.2f" % (
        20 * np.log10((rms + 0.001) / 32768),
        20 * np.log10((np.max(np.abs(d)) + 0.001) / 32768),
    )


with wave.open("mix.wav", "wb") as out:
    out.setparams(orig.getparams())
    for i, (a, n) in enumerate(spans):
        data = get(a, n * 2000)
        if i == 11:
            data *= 2.55
        fade(data, 0.055 if i == 11 else 0.13, 0.38 if i == 11 else 0.16)
        if i == 13:
            m = round(0.78 * r)
            data[-m:] += (
                get(1114 - credits / 24 - 0.78, m) * np.linspace(0, 1, m)[:, None]
            )
        print(i, describe(data))
        out.writeframes((data * 0.92).clip(-32500, 32500).astype("<i2").tobytes())
    data = get(1114 - credits / 24, credits * 2000)
    print("music", describe(data))
    data[-24000:] *= np.linspace(1, 0, 24000)[:, None]
    out.writeframes((data * 0.92).clip(-32500, 32500).astype("<i2").tobytes())
