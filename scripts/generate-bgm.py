import json
import math
import os
import random
import struct
import subprocess
import wave
from array import array

SR = 44100
OUT_DIR = os.path.join("public", "assets", "audio")
TMP_DIR = os.path.join("assets-raw", "tmp")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)


def midi_to_hz(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def make_stereo_buf(dur_s: float) -> tuple[array, array]:
    n = int(round(dur_s * SR))
    return array("f", [0.0] * n), array("f", [0.0] * n)


def write_stereo_wav(path: str, left: array, right: array) -> None:
    n = min(len(left), len(right))
    peak = 1e-6
    for i in range(n):
        al = abs(left[i])
        ar = abs(right[i])
        if al > peak:
            peak = al
        if ar > peak:
            peak = ar
    scale = 0.86 / peak
    pcm = array("h", [0] * (n * 2))
    for i in range(n):
        vl = int(max(-32767, min(32767, left[i] * scale * 32767)))
        vr = int(max(-32767, min(32767, right[i] * scale * 32767)))
        pcm[i * 2] = vl
        pcm[i * 2 + 1] = vr
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def convert_m4a(wav_path: str, m4a_path: str, bitrate: str = "96k") -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            wav_path,
            "-c:a",
            "aac",
            "-ac",
            "2",
            "-ar",
            str(SR),
            "-b:a",
            bitrate,
            "-movflags",
            "+faststart",
            m4a_path,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def pan_gains(pan: float) -> tuple[float, float]:
    # pan in [-1, 1]
    p = max(-1.0, min(1.0, pan))
    angle = (p + 1.0) * (math.pi * 0.25)
    return math.cos(angle), math.sin(angle)


def add_guitar_jaguar(
    left: array,
    right: array,
    start_s: float,
    freq: float,
    dur_s: float,
    amp: float,
    pan: float = 0.0,
    delay_s: float = 0.28,
    delay_fb: float = 0.36,
    bright: float = 1.0,
) -> None:
    n_start = int(start_s * SR)
    n_len = int(dur_s * SR)
    total = len(left)
    gl, gr = pan_gains(pan)
    # Karplus-Strong plucked string buffer for realistic guitar timbre
    period = max(8, int(round(SR / freq)))
    rng = random.Random(int(freq * 100) + n_start)
    ring = [rng.uniform(-1.0, 1.0) for _ in range(period)]
    d1_off = int(delay_s * SR)
    d2_off = int(delay_s * 1.95 * SR)
    damp = 0.994 - (0.002 * (1.0 - bright))
    idx_r = 0
    prev_s = 0.0
    for i in range(n_len):
        nxt_r = (idx_r + 1) % period
        raw = 0.5 * (ring[idx_r] + ring[nxt_r]) * damp
        # Gentle chorus modulation + low-pass warmth
        s = raw * 0.72 + prev_s * 0.28
        prev_s = s
        ring[idx_r] = raw
        idx_r = nxt_r

        t = i / SR
        env = min(1.0, t / 0.005) * math.exp(-t * (1.8 / max(dur_s, 0.25)))
        val = s * env * amp
        pos = (n_start + i) % total
        left[pos] += val * gl
        right[pos] += val * gr
        if delay_s > 0:
            p1 = (pos + d1_off) % total
            p2 = (pos + d2_off) % total
            # Ping-pong stereo tape delay
            left[p1] += val * gr * delay_fb
            right[p1] += val * gl * delay_fb
            left[p2] += val * gl * (delay_fb * 0.45)
            right[p2] += val * gr * (delay_fb * 0.45)


def add_rickenbacker_bass(
    left: array, right: array, start_s: float, freq: float, dur_s: float, amp: float
) -> None:
    n_start = int(start_s * SR)
    n_len = int(dur_s * SR)
    total = len(left)
    w = 2.0 * math.pi * freq / SR
    for i in range(n_len):
        t = i / SR
        env = min(1.0, t / 0.008) * math.exp(-t * (2.6 / max(dur_s, 0.2)))
        ph = w * i
        # Punchy Rickenbacker 4001 mid-bite harmonic profile
        raw = (
            0.68 * math.sin(ph)
            + 0.32 * math.sin(ph * 2.0)
            + 0.16 * math.sin(ph * 3.0)
            + 0.08 * math.sin(ph * 4.0)
        )
        val = math.tanh(raw * 1.4) * env * amp
        pos = (n_start + i) % total
        left[pos] += val * 0.72
        right[pos] += val * 0.72


def add_piano(
    left: array, right: array, start_s: float, freq: float, dur_s: float, amp: float, pan: float = 0.0
) -> None:
    n_start = int(start_s * SR)
    n_len = int(dur_s * SR)
    total = len(left)
    gl, gr = pan_gains(pan)
    w = 2.0 * math.pi * freq / SR
    for i in range(n_len):
        t = i / SR
        env = min(1.0, t / 0.004) * math.exp(-t * (2.2 / max(dur_s, 0.3)))
        ph = w * i
        s = (
            0.65 * math.sin(ph)
            + 0.25 * math.sin(ph * 2.0) * math.exp(-t * 2.5)
            + 0.12 * math.sin(ph * 3.0) * math.exp(-t * 4.0)
            + 0.06 * math.sin(ph * 4.0) * math.exp(-t * 6.0)
        )
        val = s * env * amp
        pos = (n_start + i) % total
        left[pos] += val * gl
        right[pos] += val * gr


def add_pad_strings(
    left: array, right: array, start_s: float, freqs: list[float], dur_s: float, amp: float
) -> None:
    n_start = int(start_s * SR)
    n_len = int(dur_s * SR)
    total = len(left)
    inv = 1.0 / max(len(freqs), 1)
    for i in range(n_len):
        t = i / SR
        u = i / max(n_len - 1, 1)
        env = (math.sin(math.pi * u) ** 1.15) * amp * inv
        sl = 0.0
        sr = 0.0
        for fi, f in enumerate(freqs):
            w1 = 2.0 * math.pi * f * t
            w2 = 2.0 * math.pi * (f * 1.0035) * t
            w3 = 2.0 * math.pi * (f * 0.9965) * t
            sl += math.sin(w1) + 0.45 * math.sin(w2) + 0.18 * math.sin(w1 * 2.0)
            sr += math.sin(w1 + (fi * 0.3)) + 0.45 * math.sin(w3) + 0.18 * math.sin(w1 * 2.0)
        pos = (n_start + i) % total
        left[pos] += sl * env
        right[pos] += sr * env


def add_drum_kick(left: array, right: array, start_s: float, amp: float) -> None:
    n_start = int(start_s * SR)
    n_len = int(0.18 * SR)
    total = len(left)
    phase = 0.0
    for i in range(n_len):
        t = i / SR
        freq = 48.0 + 115.0 * math.exp(-t * 34.0)
        phase += 2.0 * math.pi * freq / SR
        env = math.exp(-t * 17.0)
        val = math.tanh(math.sin(phase) * 1.6) * env * amp
        pos = (n_start + i) % total
        left[pos] += val
        right[pos] += val


def add_drum_snare(left: array, right: array, start_s: float, amp: float) -> None:
    n_start = int(start_s * SR)
    n_len = int(0.16 * SR)
    total = len(left)
    rng = random.Random(n_start + 77)
    lp = 0.0
    for i in range(n_len):
        t = i / SR
        noise = rng.uniform(-1.0, 1.0)
        lp = lp * 0.55 + noise * 0.45
        body = math.sin(2.0 * math.pi * 185.0 * t) * math.exp(-t * 28.0)
        env = math.exp(-t * 22.0)
        val = (lp * 0.72 + body * 0.38) * env * amp
        pos = (n_start + i) % total
        left[pos] += val * 0.95
        right[pos] += val * 1.05


def add_drum_hat(left: array, right: array, start_s: float, amp: float, open_hat: bool = False) -> None:
    n_start = int(start_s * SR)
    dur = 0.22 if open_hat else 0.06
    n_len = int(dur * SR)
    total = len(left)
    rng = random.Random(n_start + 313)
    prev = 0.0
    for i in range(n_len):
        t = i / SR
        w = rng.uniform(-1.0, 1.0)
        hp = w - prev * 0.85
        prev = w
        env = math.exp(-t * (12.0 if open_hat else 55.0))
        val = hp * env * amp
        pos = (n_start + i) % total
        left[pos] += val * 0.8
        right[pos] += val * 1.1


def add_ambient_surf_or_rain(left: array, right: array, amp: float, mode: str = "surf") -> None:
    rng_l = random.Random(1201)
    rng_r = random.Random(1202)
    total = len(left)
    lp_l = 0.0
    lp_r = 0.0
    coef = 0.94 if mode == "surf" else 0.80
    for i in range(total):
        t = i / SR
        lfo = (0.45 + 0.55 * (0.5 + 0.5 * math.sin(2.0 * math.pi * t / 7.5))) if mode == "surf" else 0.75
        lp_l = lp_l * coef + rng_l.uniform(-1.0, 1.0) * (1.0 - coef)
        lp_r = lp_r * coef + rng_r.uniform(-1.0, 1.0) * (1.0 - coef)
        left[i] += lp_l * lfo * amp
        right[i] += lp_r * lfo * amp


def make_praia() -> tuple[array, array, dict]:
    beat = 60.0 / 90.0
    bars = 18
    dur = bars * 4 * beat
    l, r = make_stereo_buf(dur)
    add_ambient_surf_or_rain(l, r, 0.16, "surf")
    chords = [[53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [57, 60, 64, 67]]
    mel = [69, 72, 76, 72, 74, 72, 71, 69, 67, 69, 72, 76, 79, 76, 74, 72]
    for bar in range(bars):
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        add_pad_strings(l, r, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.13)
        add_rickenbacker_bass(l, r, t0, midi_to_hz(ch[0] - 12), 1.9 * beat, 0.22)
        add_rickenbacker_bass(l, r, t0 + 2 * beat, midi_to_hz(ch[0] - 12), 1.9 * beat, 0.17)
        for s in range(4):
            add_drum_hat(l, r, t0 + s * beat + 0.5 * beat, 0.06)
            note = mel[(bar * 4 + s) % len(mel)]
            add_guitar_jaguar(l, r, t0 + s * beat, midi_to_hz(note), 1.35 * beat, 0.20, pan=0.22, delay_s=0.33, delay_fb=0.26)
        add_drum_kick(l, r, t0, 0.22)
        add_drum_snare(l, r, t0 + 2 * beat, 0.14)
    return l, r, {"bpm": 90, "durationSec": round(dur, 3)}


def make_gahoole_ventos() -> tuple[array, array, dict]:
    beat = 60.0 / 108.0
    bars = 20
    dur = bars * 4 * beat
    l, r = make_stereo_buf(dur)
    add_ambient_surf_or_rain(l, r, 0.10, "surf")
    chords = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [50, 57, 62, 69]]
    lute_pat = [0, 1, 2, 3, 2, 1, 3, 2]
    for bar in range(bars):
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        add_pad_strings(l, r, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.16)
        add_rickenbacker_bass(l, r, t0, midi_to_hz(ch[0] - 12), 3.6 * beat, 0.22)
        for e in range(8):
            m = ch[lute_pat[e]] + (12 if e % 4 == 3 else 0)
            add_guitar_jaguar(l, r, t0 + e * 0.5 * beat, midi_to_hz(m), 0.95 * beat, 0.18, pan=-0.25 if e % 2 == 0 else 0.25, delay_s=0.2, delay_fb=0.22, bright=0.8)
        add_drum_kick(l, r, t0, 0.24)
        add_drum_kick(l, r, t0 + 2.5 * beat, 0.18)
        add_drum_snare(l, r, t0 + 2 * beat, 0.15)
    return l, r, {"bpm": 108, "durationSec": round(dur, 3)}


def make_la_push_lullaby() -> tuple[array, array, dict]:
    beat = 60.0 / 76.0
    bars = 16
    dur = bars * 4 * beat
    l, r = make_stereo_buf(dur)
    add_ambient_surf_or_rain(l, r, 0.11, "rain")
    chords = [[57, 60, 64, 69], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]]
    for bar in range(bars):
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        add_pad_strings(l, r, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.13)
        add_piano(l, r, t0, midi_to_hz(ch[0] - 12), 3.8 * beat, 0.22, pan=-0.15)
        for e in range(8):
            note = ch[e % 4] + (12 if e >= 4 else 0)
            add_piano(l, r, t0 + e * 0.5 * beat, midi_to_hz(note), 1.4 * beat, 0.18, pan=0.18 if e % 2 == 0 else -0.18)
        if bar >= 4:
            add_guitar_jaguar(l, r, t0 + 1.5 * beat, midi_to_hz(ch[2] + 12), 2.0 * beat, 0.14, pan=0.35, delay_s=beat * 0.75, delay_fb=0.35)
    return l, r, {"bpm": 76, "durationSec": round(dur, 3)}


def make_astra_garrafa_klein() -> tuple[array, array, dict]:
    beat = 60.0 / 78.0
    bars = 20
    dur = bars * 4 * beat
    l, r = make_stereo_buf(dur)
    prog = [[50, 53, 57, 64], [46, 50, 53, 57], [43, 46, 50, 53], [45, 50, 52, 57]]
    arp = [0, 1, 2, 3, 2, 1, 3, 2]
    notes_gh = []
    for bar in range(bars):
        ch = prog[bar % 4]
        t0 = bar * 4 * beat
        add_pad_strings(l, r, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.16)
        for b in range(4):
            bt = t0 + b * beat
            add_rickenbacker_bass(l, r, bt, midi_to_hz(ch[0] - 12), beat * 0.9, 0.28 if b % 2 == 0 else 0.19)
            if b in (0, 2):
                add_drum_kick(l, r, bt, 0.28)
            if b in (1, 3):
                add_drum_snare(l, r, bt, 0.20)
            add_drum_hat(l, r, bt, 0.08)
            add_drum_hat(l, r, bt + 0.5 * beat, 0.06, open_hat=(b == 3))
        for e in range(8):
            nt = t0 + e * 0.5 * beat
            m = ch[arp[e]] + (12 if e % 4 == 3 else 0)
            add_guitar_jaguar(l, r, nt, midi_to_hz(m), 1.3 * beat, 0.21, pan=0.3 if e % 2 == 0 else -0.3, delay_s=beat * 0.75, delay_fb=0.38)
            # Guitar Hero chart aligned to actual musical notes (skip intro bar 0)
            if bar >= 1 and (e % 2 == 0 or (bar >= 8 and e in (1, 5))):
                lane = (arp[e] + (bar % 2)) % 4
                hold = beat * 0.65 if (e == 6 and bar % 2 == 1) else 0.0
                notes_gh.append({"t": round(nt, 3), "lane": lane, "dur": round(hold, 3)})
    return l, r, {
        "id": "astra_garrafa_klein",
        "title": "Astra Centauri — Garrafa de Klein",
        "subtitle": "78 BPM • Ré Menor • Cidade Baixa",
        "bpm": 78,
        "durationSec": round(dur, 3),
        "notes": notes_gh,
    }


def make_warpaint_undertow_blue() -> tuple[array, array, dict]:
    beat = 60.0 / 92.0
    bars = 24
    dur = bars * 4 * beat
    l, r = make_stereo_buf(dur)
    chords = [[52, 55, 59, 62], [48, 52, 55, 59], [45, 48, 52, 55], [47, 52, 54, 59]]
    notes_gh = []
    for bar in range(bars):
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        add_pad_strings(l, r, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.14)
        for e in range(8):
            nt = t0 + e * 0.5 * beat
            if e in (0, 2, 3, 5, 6):
                add_rickenbacker_bass(l, r, nt, midi_to_hz(ch[0] - 12), beat * 0.45, 0.30)
            if e in (0, 3):
                add_drum_kick(l, r, nt, 0.27)
            if e in (2, 6):
                add_drum_snare(l, r, nt, 0.20)
            add_drum_hat(l, r, nt, 0.08, open_hat=(e == 7))
            note = ch[e % 4] + 12
            add_guitar_jaguar(l, r, nt, midi_to_hz(note), 1.2 * beat, 0.19, pan=-0.35 if e % 2 == 0 else 0.35, delay_s=beat * 0.75, delay_fb=0.44)
            if bar >= 1 and e in (0, 2, 3, 5, 6):
                lane = (e + bar) % 4
                hold = beat * 0.75 if (e == 6 and bar % 2 == 0) else 0.0
                notes_gh.append({"t": round(nt, 3), "lane": lane, "dur": round(hold, 3)})
    return l, r, {
        "id": "warpaint_undertow_blue",
        "title": "Warpaint — Undertow / Common Blue",
        "subtitle": "92 BPM • Jaguar 66 & Rickenbacker",
        "bpm": 92,
        "durationSec": round(dur, 3),
        "notes": notes_gh,
    }


def add_tin_whistle(
    left: array,
    right: array,
    start_s: float,
    freq: float,
    dur_s: float,
    amp: float,
    pan: float = 0.0,
) -> None:
    n_start = int(start_s * SR)
    n_len = int(dur_s * SR)
    total = len(left)
    gl, gr = pan_gains(pan)
    rng = random.Random(int(freq * 100) + n_start + 17)
    phase = 0.0
    breath_lp = 0.0
    for i in range(n_len):
        t = i / SR
        vib = 1.0 + 0.0045 * math.sin(2.0 * math.pi * 5.2 * t) * min(1.0, t / 0.14)
        phase += 2.0 * math.pi * freq * vib / SR
        att = min(1.0, t / 0.045)
        rel = min(1.0, max(0.0, (dur_s - t) / 0.07))
        env = att * rel
        tone = (
            0.74 * math.sin(phase)
            + 0.20 * math.sin(phase * 2.0)
            + 0.06 * math.sin(phase * 3.0)
        )
        breath_lp = breath_lp * 0.78 + rng.uniform(-1.0, 1.0) * 0.22
        val = (tone + breath_lp * 0.04) * env * amp
        pos = (n_start + i) % total
        left[pos] += val * gl
        right[pos] += val * gr


def add_bodhran(left: array, right: array, start_s: float, amp: float, accent: bool = False) -> None:
    n_start = int(start_s * SR)
    dur = 0.28 if accent else 0.20
    n_len = int(dur * SR)
    total = len(left)
    phase = 0.0
    base_f = 64.0 if accent else 82.0
    for i in range(n_len):
        t = i / SR
        freq = base_f + (44.0 if accent else 32.0) * math.exp(-t * 22.0)
        phase += 2.0 * math.pi * freq / SR
        env = min(1.0, t / 0.008) * math.exp(-t * (10.5 if accent else 14.5))
        val = math.tanh(math.sin(phase) * 1.35) * env * amp
        pos = (n_start + i) % total
        left[pos] += val * 0.96
        right[pos] += val * 1.04


def make_lotr_valfenda_caminhos() -> tuple[array, array, dict]:
    # Warm pastoral flute/whistle, harp/lute arpeggios, bodhran drum & string pad in D Dorian / G Major (78 BPM)
    beat = 60.0 / 78.0
    bars = 16
    dur = bars * 4 * beat
    l, r = make_stereo_buf(dur)
    # D Dorian -> G Major lift -> C Major -> A minor/D cadence
    chords = [
        [50, 57, 62, 65],  # Dm
        [55, 59, 62, 67],  # G
        [48, 55, 60, 64],  # C
        [50, 57, 62, 69],  # Dsus/Dm9
    ]
    arp_pat = [0, 1, 2, 3, 2, 1, 2, 3]
    # Lyrical whistle phrases (MIDI notes, duration in beats, start offset in beats)
    whistle_phrase_a = [
        (0.0, 74, 1.5), (1.5, 76, 0.5), (2.0, 77, 1.0), (3.0, 74, 1.0),
        (4.0, 79, 1.5), (5.5, 77, 0.5), (6.0, 76, 1.0), (7.0, 74, 1.0),
        (8.0, 72, 1.5), (9.5, 74, 0.5), (10.0, 76, 1.0), (11.0, 72, 1.0),
        (12.0, 74, 2.5), (14.5, 72, 0.75), (15.25, 74, 0.75),
    ]
    whistle_phrase_b = [
        (0.0, 74, 1.0), (1.0, 77, 1.0), (2.0, 81, 1.5), (3.5, 79, 0.5),
        (4.0, 79, 1.5), (5.5, 76, 0.5), (6.0, 74, 1.5), (7.5, 72, 0.5),
        (8.0, 76, 1.5), (9.5, 74, 0.5), (10.0, 72, 1.0), (11.0, 69, 1.0),
        (12.0, 74, 3.0),
    ]
    for bar in range(bars):
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        add_pad_strings(l, r, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.16)
        add_rickenbacker_bass(l, r, t0, midi_to_hz(ch[0] - 12), 3.6 * beat, 0.17)
        # Harp/lute 8th-note arpeggios
        for e in range(8):
            nt = t0 + e * 0.5 * beat
            m = ch[arp_pat[e]] + (12 if e >= 5 else 0)
            add_guitar_jaguar(
                l,
                r,
                nt,
                midi_to_hz(m),
                1.35 * beat,
                0.15,
                pan=-0.32 if e % 2 == 0 else 0.32,
                delay_s=0.18,
                delay_fb=0.22,
                bright=0.72,
            )
        # Bodhran gentle folk pulse
        add_bodhran(l, r, t0, 0.24, accent=True)
        add_bodhran(l, r, t0 + 1.5 * beat, 0.13, accent=False)
        add_bodhran(l, r, t0 + 2.0 * beat, 0.18, accent=False)
        add_bodhran(l, r, t0 + 3.0 * beat, 0.15, accent=False)
        if bar % 2 == 1:
            add_bodhran(l, r, t0 + 3.5 * beat, 0.11, accent=False)

    for block in range(0, bars, 4):
        phrase = whistle_phrase_a if (block // 4) % 2 == 0 else whistle_phrase_b
        b0 = block * 4 * beat
        for off_b, midi_n, dur_b in phrase:
            add_tin_whistle(
                l,
                r,
                b0 + off_b * beat,
                midi_to_hz(midi_n),
                dur_b * beat,
                0.24,
                pan=0.08 if (block // 4) % 2 == 0 else -0.08,
            )

    return l, r, {"bpm": 78, "durationSec": round(dur, 3)}


def make_verona_belle_epoque() -> tuple[array, array, dict]:
    beat = 60.0 / 84.0
    bars = 16
    dur = bars * 4 * beat
    l, r = make_stereo_buf(dur)
    chords = [[55, 58, 62, 67], [51, 55, 58, 63], [48, 55, 60, 63], [50, 54, 57, 62]]
    for bar in range(bars):
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        add_pad_strings(l, r, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.17)
        for s in range(6):
            nt = t0 + s * (4 * beat / 6.0)
            m = ch[s % 4] + (12 if s >= 3 else 0)
            add_guitar_jaguar(l, r, nt, midi_to_hz(m), 0.9 * beat, 0.18, pan=0.2 if s % 2 == 0 else -0.2, delay_s=0.18, delay_fb=0.2, bright=0.7)
        add_piano(l, r, t0, midi_to_hz(ch[0] - 12), 3.2 * beat, 0.20)
    return l, r, {"bpm": 84, "durationSec": round(dur, 3)}


def make_pier_jam_pelas_maos() -> tuple[array, array, dict]:
    beat = 60.0 / 104.0
    bars = 28
    dur = bars * 4 * beat
    l, r = make_stereo_buf(dur)
    add_ambient_surf_or_rain(l, r, 0.08, "surf")
    chords = [[55, 59, 62, 66], [50, 54, 57, 62], [52, 55, 59, 62], [48, 52, 55, 59]]
    lead = [79, 78, 74, 71, 74, 76, 74, 71]
    notes_gh = []
    for bar in range(bars):
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        add_pad_strings(l, r, t0, [midi_to_hz(m) for m in ch], 4 * beat, 0.14)
        for b in range(4):
            bt = t0 + b * beat
            add_rickenbacker_bass(l, r, bt, midi_to_hz(ch[0] - 12), beat * 0.85, 0.25)
            add_drum_kick(l, r, bt, 0.26 if b % 2 == 0 else 0.16)
            if b in (1, 3):
                add_drum_snare(l, r, bt, 0.20)
            add_drum_hat(l, r, bt, 0.07)
            add_drum_hat(l, r, bt + 0.5 * beat, 0.07)
            add_guitar_jaguar(l, r, bt, midi_to_hz(lead[(bar * 4 + b) % len(lead)]), 0.95 * beat, 0.20, pan=0.25 if b % 2 == 0 else -0.25, delay_s=beat * 0.5, delay_fb=0.32)
            if bar >= 1:
                lane = (bar + b) % 4
                hold = beat * 0.7 if (b == 3 and bar % 2 == 0) else 0.0
                notes_gh.append({"t": round(bt, 3), "lane": lane, "dur": round(hold, 3)})
                if bar >= 10 and b in (0, 2):
                    notes_gh.append({"t": round(bt + 0.5 * beat, 3), "lane": (lane + 1) % 4, "dur": 0.0})
    return l, r, {
        "id": "pier_jam_pelas_maos",
        "title": "Jam 12/01 — Pelas Minhas Mãos × Píer",
        "subtitle": "104 BPM • Sol Maior • Palco Estrelado",
        "bpm": 104,
        "durationSec": round(dur, 3),
        "notes": sorted(notes_gh, key=lambda n: n["t"]),
    }


def make_battle_quorum_groove() -> tuple[array, array, dict]:
    beat = 60.0 / 124.0
    bars = 20
    dur = bars * 4 * beat
    l, r = make_stereo_buf(dur)
    chords = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 64]]
    mel = [81, 79, 76, 72, 74, 76, 79, 84]
    for bar in range(bars):
        ch = chords[bar % 4]
        t0 = bar * 4 * beat
        for b in range(4):
            bt = t0 + b * beat
            add_rickenbacker_bass(l, r, bt, midi_to_hz(ch[0] - 12), beat * 0.7, 0.28)
            add_drum_kick(l, r, bt, 0.28)
            if b in (1, 3):
                add_drum_snare(l, r, bt, 0.22)
            add_drum_hat(l, r, bt + 0.5 * beat, 0.09)
            add_piano(l, r, bt, midi_to_hz(mel[(bar * 4 + b) % len(mel)]), beat * 0.6, 0.20, pan=0.2 if b % 2 == 0 else -0.2)
            add_guitar_jaguar(l, r, bt + 0.5 * beat, midi_to_hz(ch[b % 4] + 12), beat * 0.5, 0.14, pan=-0.3)
    return l, r, {"bpm": 124, "durationSec": round(dur, 3)}


def make_mare_respiro() -> tuple[array, array, dict]:
    dur = 38.0
    l, r = make_stereo_buf(dur)
    add_ambient_surf_or_rain(l, r, 0.20, "surf")
    notes = [57, 64, 67, 71, 69, 64, 60, 64, 55, 62, 67, 71, 67, 62, 59, 62]
    for rep in range(2):
        base = rep * 19.0
        add_pad_strings(l, r, base, [midi_to_hz(57), midi_to_hz(64), midi_to_hz(71)], 9.5, 0.11)
        add_pad_strings(l, r, base + 9.5, [midi_to_hz(55), midi_to_hz(62), midi_to_hz(67)], 9.5, 0.11)
        for i, m in enumerate(notes):
            add_piano(l, r, base + i * (19.0 / len(notes)), midi_to_hz(m), 2.4, 0.18, pan=0.15 if i % 2 == 0 else -0.15)
    return l, r, {"bpm": 64, "durationSec": round(dur, 3)}


GENERATORS = {
    "praia_12jan": make_praia,
    "gahoole_ventos": make_gahoole_ventos,
    "la_push_lullaby_rain": make_la_push_lullaby,
    "astra_garrafa_klein": make_astra_garrafa_klein,
    "warpaint_undertow_blue": make_warpaint_undertow_blue,
    "lotr_valfenda_caminhos": make_lotr_valfenda_caminhos,
    "verona_belle_epoque": make_verona_belle_epoque,
    "pier_jam_pelas_maos": make_pier_jam_pelas_maos,
    "battle_quorum_groove": make_battle_quorum_groove,
    "mare_respiro": make_mare_respiro,
}

tracks_meta = {}
gh_charts = {}
total_kb = 0.0

for name, fn in GENERATORS.items():
    left, right, meta = fn()
    wav_p = os.path.join(TMP_DIR, f"{name}.wav")
    m4a_p = os.path.join(OUT_DIR, f"{name}.m4a")
    write_stereo_wav(wav_p, left, right)
    convert_m4a(wav_p, m4a_p, bitrate="96k")
    size_kb = os.path.getsize(m4a_p) / 1024.0
    total_kb += size_kb
    tracks_meta[name] = {"bpm": meta["bpm"], "durationSec": meta["durationSec"], "custom": False}
    if "notes" in meta:
        gh_charts[name] = meta
    print(f"Generated {m4a_p}: {size_kb:.1f} KB (44.1kHz stereo)")

with open(os.path.join(OUT_DIR, "tracks.json"), "w", encoding="utf-8") as f:
    json.dump({"tracks": tracks_meta, "guitarHero": gh_charts}, f, ensure_ascii=False, indent=2)

print(f"✓ Generated {len(GENERATORS)} stereo 44.1kHz tracks ({total_kb:.1f} KB total) + tracks.json")
