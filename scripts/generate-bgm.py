import math
import os
import random
import struct
import subprocess
import wave

SR = 22050
OUT_DIR = os.path.join("public", "assets", "audio")
TMP_DIR = os.path.join("assets-raw", "tmp")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)


def midi_to_hz(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def write_wav(path: str, samples: list[float]) -> None:
    peak = max((abs(x) for x in samples), default=1.0)
    scale = 0.85 / max(peak, 1e-6)
    buf = bytearray()
    for s in samples:
        v = max(-32767, min(32767, int(s * scale * 32767)))
        buf.extend(struct.pack("<h", v))
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(bytes(buf))


def convert_m4a(wav_path: str, m4a_path: str) -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            wav_path,
            "-c:a",
            "aac",
            "-ac",
            "1",
            "-b:a",
            "48k",
            "-movflags",
            "+faststart",
            m4a_path,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def add_pluck(buf: list[float], start_s: float, freq: float, dur_s: float, amp: float, delay_s: float = 0.0, delay_fb: float = 0.35) -> None:
    n_start = int(start_s * SR)
    n_len = int(dur_s * SR)
    total = len(buf)
    for i in range(n_len):
        idx = (n_start + i) % total
        t = i / SR
        env = math.exp(-t * (4.2 / max(dur_s, 0.15))) * min(1.0, t / 0.008)
        tone = (
            0.65 * math.sin(2.0 * math.pi * freq * t)
            + 0.25 * math.sin(2.0 * math.pi * freq * 2.0 * t)
            + 0.10 * math.sin(2.0 * math.pi * freq * 3.0 * t)
        )
        val = tone * env * amp
        buf[idx] += val
        if delay_s > 0:
            d1 = (idx + int(delay_s * SR)) % total
            d2 = (idx + int(delay_s * 2.0 * SR)) % total
            buf[d1] += val * delay_fb
            buf[d2] += val * (delay_fb * 0.45)


def add_pad_chord(buf: list[float], start_s: float, freqs: list[float], dur_s: float, amp: float) -> None:
    n_start = int(start_s * SR)
    n_len = int(dur_s * SR)
    total = len(buf)
    for i in range(n_len):
        idx = (n_start + i) % total
        t = i / SR
        u = i / max(n_len - 1, 1)
        env = math.sin(math.pi * u) ** 1.3
        s = 0.0
        for f in freqs:
            s += math.sin(2.0 * math.pi * f * t) + 0.25 * math.sin(2.0 * math.pi * (f * 1.003) * t)
        buf[idx] += (s / max(len(freqs), 1)) * env * amp


def add_bass(buf: list[float], start_s: float, freq: float, dur_s: float, amp: float) -> None:
    n_start = int(start_s * SR)
    n_len = int(dur_s * SR)
    total = len(buf)
    for i in range(n_len):
        idx = (n_start + i) % total
        t = i / SR
        env = math.exp(-t * 5.0) * min(1.0, t / 0.01)
        val = (0.8 * math.sin(2.0 * math.pi * freq * t) + 0.2 * math.sin(4.0 * math.pi * freq * t)) * env * amp
        buf[idx] += val


def add_ocean_surf(buf: list[float], dur_s: float, amp: float) -> None:
    rng = random.Random(1201)
    total = len(buf)
    lp = 0.0
    for i in range(total):
        t = i / SR
        wave_lfo = 0.45 + 0.55 * (0.5 + 0.5 * math.sin(2.0 * math.pi * (t / 7.5)))
        white = rng.uniform(-1.0, 1.0)
        lp = lp * 0.94 + white * 0.06
        buf[i] += lp * wave_lfo * amp


def make_praia() -> list[float]:
    # Warm sunny beach Fmaj7 -> G6 -> Em7 -> Am7 at 90 BPM (32s)
    dur = 32.0
    buf = [0.0] * int(dur * SR)
    add_ocean_surf(buf, dur, 0.20)
    chords = [
        [53, 57, 60, 64],
        [55, 59, 62, 64],
        [52, 55, 59, 62],
        [57, 60, 64, 67],
    ]
    mel = [69, 72, 76, 72, 74, 72, 71, 69, 67, 69, 72, 76, 79, 76, 74, 72]
    for bar in range(8):
        ch = chords[bar % 4]
        t0 = bar * 4.0
        add_pad_chord(buf, t0, [midi_to_hz(m) for m in ch], 3.9, 0.14)
        add_bass(buf, t0, midi_to_hz(ch[0] - 12), 1.8, 0.22)
        add_bass(buf, t0 + 2.0, midi_to_hz(ch[0] - 12), 1.8, 0.16)
        for step in range(4):
            note = mel[(bar * 4 + step) % len(mel)]
            add_pluck(buf, t0 + step * 1.0, midi_to_hz(note), 1.1, 0.18, 0.375, 0.25)
    return buf


def make_la_push_78bpm_dm() -> list[float]:
    # D minor, 78 BPM (Astra Centauri 'Garrafa de Klein' harmonic signature) -> 16 bars = ~24.615s?
    # 8 bars of 4/4 at 78 BPM = 32 beats * (60/78) = 24.615s
    beat = 60.0 / 78.0
    dur = 32 * beat
    buf = [0.0] * int(dur * SR)
    add_ocean_surf(buf, dur, 0.14)
    # Dm9 -> Bbmaj7 -> Gm7 -> A7sus4
    prog = [
        [50, 53, 57, 64],
        [46, 50, 53, 57],
        [43, 46, 50, 53],
        [45, 50, 52, 57],
    ]
    arp = [0, 1, 2, 3, 2, 1, 3, 2]
    for bar in range(8):
        ch = prog[bar % 4]
        t0 = bar * 4 * beat
        add_pad_chord(buf, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.15)
        for b in range(4):
            add_bass(buf, t0 + b * beat, midi_to_hz(ch[0] - 12), beat * 0.9, 0.26 if b % 2 == 0 else 0.16)
        for e in range(8):
            m = ch[arp[e]] + (12 if e % 4 == 3 else 0)
            add_pluck(buf, t0 + e * (beat * 0.5), midi_to_hz(m), 1.2, 0.19, beat * 0.75, 0.38)
    return buf


def make_belle_epoque_warpaint() -> list[float]:
    # Hypnotic Warpaint-style dream-pop in Em/G (92 BPM, 8 bars = ~20.87s, doubled to 16 bars ~41.7s -> use 12 bars ~31.3s)
    beat = 60.0 / 92.0
    dur = 48 * beat
    buf = [0.0] * int(dur * SR)
    chords = [
        [52, 55, 59, 62],
        [48, 52, 55, 59],
        [45, 48, 52, 55],
        [47, 52, 54, 59],
    ]
    for bar in range(12):
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        add_pad_chord(buf, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.15)
        for e in range(8):
            if e in (0, 2, 3, 5, 6):
                add_bass(buf, t0 + e * (beat * 0.5), midi_to_hz(ch[0] - 12), beat * 0.45, 0.27)
            note = ch[e % 4] + 12
            add_pluck(buf, t0 + e * (beat * 0.5), midi_to_hz(note), 1.1, 0.16, beat * 0.75, 0.42)
    return buf


def make_pier_quorum() -> list[float]:
    # Celebratory starlit pier in G major (104 BPM, 12 bars = ~27.69s)
    beat = 60.0 / 104.0
    dur = 48 * beat
    buf = [0.0] * int(dur * SR)
    chords = [
        [55, 59, 62, 66],
        [50, 54, 57, 62],
        [52, 55, 59, 62],
        [48, 52, 55, 59],
    ]
    lead = [79, 78, 74, 71, 74, 76, 74, 71]
    for bar in range(12):
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        add_pad_chord(buf, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.13)
        for b in range(4):
            add_bass(buf, t0 + b * beat, midi_to_hz(ch[0] - 12), beat * 0.85, 0.22)
            add_pluck(buf, t0 + b * beat, midi_to_hz(lead[(bar * 4 + b) % len(lead)]), 0.9, 0.20, beat * 0.5, 0.3)
    return buf


def make_mare_respiro() -> list[float]:
    # Intimate slow decompression chamber arpeggio + surf (18s)
    dur = 18.0
    buf = [0.0] * int(dur * SR)
    add_ocean_surf(buf, dur, 0.22)
    notes = [57, 64, 67, 71, 69, 64, 60, 64, 55, 62, 67, 71, 67, 62, 59, 62]
    for i, m in enumerate(notes):
        t0 = i * (dur / len(notes))
        add_pluck(buf, t0, midi_to_hz(m), 2.2, 0.20, 0.55, 0.35)
    add_pad_chord(buf, 0.0, [midi_to_hz(57), midi_to_hz(64), midi_to_hz(71)], 9.0, 0.12)
    add_pad_chord(buf, 9.0, [midi_to_hz(55), midi_to_hz(62), midi_to_hz(67)], 9.0, 0.12)
    return buf


tracks = {
    "praia_12jan": make_praia(),
    "la_push_78bpm_dm": make_la_push_78bpm_dm(),
    "belle_epoque_warpaint": make_belle_epoque_warpaint(),
    "pier_quorum": make_pier_quorum(),
    "mare_respiro": make_mare_respiro(),
}

for name, samples in tracks.items():
    wav_p = os.path.join(TMP_DIR, f"{name}.wav")
    m4a_p = os.path.join(OUT_DIR, f"{name}.m4a")
    write_wav(wav_p, samples)
    convert_m4a(wav_p, m4a_p)
    size_kb = os.path.getsize(m4a_p) / 1024.0
    print(f"Generated {m4a_p}: {size_kb:.1f} KB")
