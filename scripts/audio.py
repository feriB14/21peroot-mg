"""Audio engine deterministik: musik/ambience, sfx, narasi lokal, ducking, fade, envelope per frame."""
import json, subprocess, sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def ambience(total):
    """Soundtrack original: pad akor yang berganti halus + desir angin."""
    out = np.zeros(int(total * SR))
    chords = [[110.0, 164.81, 261.63, 329.63], [87.31, 130.81, 220.0, 329.63],
              [130.81, 196.0, 261.63, 392.0], [98.0, 146.83, 246.94, 293.66]]
    step = 10.0
    for i in range(int(np.ceil(total / step))):
        t = t_axis(step + 3)
        env = np.minimum(1, t / 3) * np.minimum(1, (step + 3 - t) / 3)
        tone = sum(np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 1.004 * t) for f in chords[i % 4])
        bell = np.zeros_like(t)
        for k, f in enumerate(chords[i % 4][1:]):
            tt = t - (1 + k * 2.5)
            bell += np.where(tt > 0, np.sin(2 * np.pi * f * 2 * tt) * np.exp(-np.maximum(tt, 0) * 1.6), 0)
        seg = (tone * 0.045 + bell * 0.05) * env
        a = int(i * step * SR)
        n = min(len(seg), len(out) - a)
        out[a:a + n] += seg[:n]
    noise = np.convolve(rng.standard_normal(len(out)), np.ones(96) / 96, mode="same")
    return out + noise * 0.06 * (0.6 + 0.4 * np.sin(2 * np.pi * t_axis(total)[:len(out)] / 17))


def sfx(kind):
    if kind == "whoosh":
        t = t_axis(1.1)
        return np.convolve(rng.standard_normal(len(t)), np.ones(24) / 24, mode="same") * np.sin(np.pi * t / 1.1) ** 3 * 0.45
    if kind == "chime":
        t = t_axis(1.8)
        return (np.sin(2 * np.pi * 880 * t) + 0.5 * np.sin(2 * np.pi * 1318.5 * t)) * np.exp(-t * 3) * 0.09
    if kind == "boom":
        t = t_axis(1.6)
        return np.sin(2 * np.pi * (70 * t - 12 * t * t)) * np.exp(-t * 2.6) * 0.4
    t = t_axis(3.0)  # tick
    return np.where((t % 0.5) < 0.012, np.sin(2 * np.pi * 2100 * t), 0) * 0.12


def mix(dst, src, at):
    a = int(at * SR)
    n = max(0, min(len(src), len(dst) - a))
    dst[a:a + n] += src[:n]


def main(spec_path, wav_path, env_path):
    spec = json.load(open(spec_path))
    total, fps = spec["total"], spec["fps"]
    n = int(total * SR)
    if spec["music"]:
        m = load(spec["music"])
        music = np.tile(m, int(np.ceil(n / len(m))))[:n]
    else:
        music = ambience(total)
    voice = np.zeros(n)
    fx = np.zeros(n)
    for s in spec["scenes"]:
        if s["narration"]:
            mix(voice, load(s["narration"]), s["start"] + 0.7)
        for c in s["sfx"]:
            mix(fx, sfx(c["type"]), s["start"] + c["at"])
    # Ducking: envelope narasi (blok 10 ms, dihaluskan ~300 ms) meredam musik.
    block = SR // 100
    peaks = np.abs(voice[: n // block * block]).reshape(-1, block).max(axis=1)
    active = np.convolve((peaks > 0.02).astype(float), np.ones(30) / 30, mode="same")
    duck = np.repeat(1 - spec["ducking"] * active, block)
    duck = np.pad(duck, (0, n - len(duck)), mode="edge")
    out = music * spec["musicVolume"] * duck + fx + voice
    fade = np.minimum(1, np.minimum(np.arange(n) / (2 * SR), (n - np.arange(n)) / (4 * SR)))
    out = np.clip(out * fade, -0.98, 0.98)
    with wave.open(wav_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype("<i2").tobytes())
    hop = SR // fps
    rms = np.sqrt((out[: n // hop * hop].reshape(-1, hop) ** 2).mean(axis=1))
    rms = rms / max(np.percentile(rms, 98), 1e-6)
    json.dump([round(float(v), 3) for v in np.clip(rms, 0, 1)], open(env_path, "w"))


if __name__ == "__main__":
    main(*sys.argv[1:4])
