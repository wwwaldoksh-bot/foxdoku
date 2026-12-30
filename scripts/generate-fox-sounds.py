"""
Generates cozy, organic formant-filtered fox vocalization WAV files for Foxdoku
(Android / iOS native playback via expo-audio).

Sounds created:
  - fox_yip_1.wav, fox_yip_2.wav, fox_yip_3.wav  (cute upward-downward fox yips)
  - fox_giggle_win.wav                           (happy staccato fox chatter + chime)
  - fox_whine_error.wav                          (gentle disappointed fox whimper)
  - fox_chirp_hint.wav                           (curious rising fox chirp)
  - tile_x.wav, tile_erase.wav                   (soft wooden tactile clicks)
"""
import math
import os
import random
import struct
import wave

SR = 44100
OUT_DIR = "/home/antigravity/foxdoku/assets/sounds"
os.makedirs(OUT_DIR, exist_ok=True)


def biquad_bandpass(samples, freq_hz, q=3.2):
    w0 = 2.0 * math.pi * freq_hz / SR
    alpha = math.sin(w0) / (2.0 * q)
    b0 = alpha
    b1 = 0.0
    b2 = -alpha
    a0 = 1.0 + alpha
    a1 = -2.0 * math.cos(w0)
    a2 = 1.0 - alpha
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0
    out = [0.0] * len(samples)
    x1 = x2 = y1 = y2 = 0.0
    for i, x0 in enumerate(samples):
        y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        out[i] = y0
        x2, x1 = x1, x0
        y2, y1 = y1, y0
    return out


def biquad_lowpass(samples, freq_hz, q=0.9):
    w0 = 2.0 * math.pi * freq_hz / SR
    cos_w = math.cos(w0)
    alpha = math.sin(w0) / (2.0 * q)
    b0 = (1.0 - cos_w) / 2.0
    b1 = 1.0 - cos_w
    b2 = (1.0 - cos_w) / 2.0
    a0 = 1.0 + alpha
    a1 = -2.0 * cos_w
    a2 = 1.0 - alpha
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0
    out = [0.0] * len(samples)
    x1 = x2 = y1 = y2 = 0.0
    for i, x0 in enumerate(samples):
        y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        out[i] = y0
        x2, x1 = x1, x0
        y2, y1 = y1, y0
    return out


def normalize_and_save(path, samples, target_peak=0.82):
    peak = max((abs(s) for s in samples), default=1.0)
    scale = target_peak / peak if peak > 1e-6 else 1.0
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for s in samples:
            val = max(-1.0, min(1.0, s * scale))
            frames += struct.pack("<h", int(val * 32767))
        wf.writeframes(bytes(frames))


def synth_fox_syllable(dur_sec, f_start, f_peak, f_end, peak_pos=0.38, breath=0.22, vibrato_hz=26.0, vibrato_amt=0.025, f1=1180, f2=2550):
    n = int(SR * dur_sec)
    raw = [0.0] * n
    noise = [0.0] * n
    phase = 0.0
    rng = random.Random(int(f_start * 100 + f_peak))

    for i in range(n):
        t = i / SR
        u = i / max(1, n - 1)
        # Smooth vocal pitch contour (rise to peak_pos then fall smoothly)
        if u < peak_pos:
            k = u / peak_pos
            k_ease = math.sin(k * math.pi * 0.5)
            f = f_start + (f_peak - f_start) * k_ease
        else:
            k = (u - peak_pos) / max(1e-6, 1.0 - peak_pos)
            k_ease = k * k * (3.0 - 2.0 * k)
            f = f_peak + (f_end - f_peak) * k_ease

        f *= 1.0 + vibrato_amt * math.sin(2.0 * math.pi * vibrato_hz * t)
        phase += 2.0 * math.pi * f / SR

        # Warm vocal glottal wave (fundamental + 2nd & 3rd harmonics + soft saw edge)
        glottal = (
            0.55 * math.sin(phase)
            + 0.30 * math.sin(2.0 * phase)
            + 0.14 * math.sin(3.0 * phase)
            + 0.07 * math.sin(4.0 * phase)
        )

        # Crisp organic vocal amplitude envelope
        attack = min(1.0, u / 0.08)
        release = min(1.0, (1.0 - u) / 0.32)
        env = (attack ** 0.7) * (release ** 1.35)

        raw[i] = glottal * env
        # Soft breath puff strongest near the start of the yip
        breath_env = math.exp(-u * 6.5) * attack
        noise[i] = (rng.uniform(-1.0, 1.0)) * breath * breath_env

    # Pass glottal voice through dual cute-mammal vocal formants
    form1 = biquad_bandpass(raw, f1, q=2.4)
    form2 = biquad_bandpass(raw, f2, q=3.0)
    air = biquad_bandpass(noise, 2100, q=1.2)
    warm_body = biquad_lowpass(raw, 1900, q=0.8)

    out = [
        0.52 * warm_body[i] + 0.55 * form1[i] + 0.28 * form2[i] + 0.35 * air[i]
        for i in range(n)
    ]
    return out


def add_at(dest, src, offset_sec, gain=1.0):
    start = int(offset_sec * SR)
    for i, s in enumerate(src):
        idx = start + i
        if 0 <= idx < len(dest):
            dest[idx] += s * gain


def synth_chime(freq, dur_sec, gain=0.22):
    n = int(SR * dur_sec)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 0.008) * math.exp(-t * (5.5 / dur_sec))
        out[i] = (math.sin(2 * math.pi * freq * t) + 0.22 * math.sin(4 * math.pi * freq * t)) * env * gain
    return out


# 1-3. Three adorable fox "Yip!" variations for placing foxes
yip_configs = [
    ("fox_yip_1.wav", 0.19, 640, 1460, 920, 0.36, 783.99),
    ("fox_yip_2.wav", 0.18, 720, 1580, 1020, 0.34, 880.00),
    ("fox_yip_3.wav", 0.21, 590, 1340, 860, 0.40, 1046.50),
]
for fname, dur, f0, fp, f1, ppos, chime_f in yip_configs:
    buf = [0.0] * int(SR * 0.28)
    yip = synth_fox_syllable(dur, f0, fp, f1, peak_pos=ppos, breath=0.24)
    add_at(buf, yip, 0.0, 1.0)
    add_at(buf, synth_chime(chime_f, 0.22, 0.16), 0.03, 1.0)
    normalize_and_save(os.path.join(OUT_DIR, fname), buf, 0.85)

# 4. Happy Fox Giggle / Chatter on Victory! ("Yip-yip-yip-yiiiip!")
win_buf = [0.0] * int(SR * 1.05)
giggle_notes = [
    (0.00, 0.12, 760, 1280, 880),
    (0.13, 0.12, 860, 1420, 980),
    (0.26, 0.12, 950, 1560, 1080),
    (0.40, 0.25, 980, 1720, 1060),
]
for start, dur, f0, fp, f1 in giggle_notes:
    syl = synth_fox_syllable(dur, f0, fp, f1, peak_pos=0.35, breath=0.18, vibrato_hz=32.0, vibrato_amt=0.032)
    add_at(win_buf, syl, start, 0.92)
for idx, cf in enumerate([523.25, 659.25, 783.99, 1046.50]):
    add_at(win_buf, synth_chime(cf, 0.36, 0.20), 0.06 + idx * 0.11, 1.0)
normalize_and_save(os.path.join(OUT_DIR, "fox_giggle_win.wav"), win_buf, 0.86)

# 5. Gentle disappointed fox whimper on mistake ("Mmm-oww...")
err_buf = [0.0] * int(SR * 0.32)
whine = synth_fox_syllable(0.28, 760, 820, 320, peak_pos=0.16, breath=0.28, vibrato_hz=18.0, vibrato_amt=0.02, f1=720, f2=1650)
add_at(err_buf, whine, 0.0, 1.0)
normalize_and_save(os.path.join(OUT_DIR, "fox_whine_error.wav"), err_buf, 0.78)

# 6. Curious inquisitive fox chirp ("Mrrp?") for Hints / Locate
chirp_buf = [0.0] * int(SR * 0.22)
chirp = synth_fox_syllable(0.15, 520, 1280, 1180, peak_pos=0.72, breath=0.16, vibrato_hz=34.0, vibrato_amt=0.035, f1=1100, f2=2400)
add_at(chirp_buf, chirp, 0.0, 0.95)
add_at(chirp_buf, synth_chime(880.0, 0.18, 0.16), 0.02, 1.0)
normalize_and_save(os.path.join(OUT_DIR, "fox_chirp_hint.wav"), chirp_buf, 0.82)

# 7-8. Soft wooden tactile clicks for X mark & erase
x_buf = synth_chime(560.0, 0.075, 0.55)
erase_buf = synth_chime(370.0, 0.07, 0.45)
normalize_and_save(os.path.join(OUT_DIR, "tile_x.wav"), x_buf, 0.55)
normalize_and_save(os.path.join(OUT_DIR, "tile_erase.wav"), erase_buf, 0.48)

print("Generated 8 fox & tactile WAV assets in", OUT_DIR)
