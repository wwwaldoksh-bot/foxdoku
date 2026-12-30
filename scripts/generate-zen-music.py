"""
Generates a seamless 16-second loopable Japanese Zen Koto & wind-chime ambient WAV
for native Android/iOS background music (independent from Fox SFX).
"""
import math
import os
import struct
import wave

SR = 22050  # Compact, silky warm tone for ambient background loop
DUR = 16.0
N = int(SR * DUR)
OUT_PATH = "/home/antigravity/foxdoku/assets/sounds/zen_koto_loop.wav"
os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)

# Japanese Yo pentatonic scale (D4, E4, G4, A4, B4, D5, E5, G5)
MELODY = [
    (0.0,  293.66, 2.8, 0.34),  # D4
    (1.0,  440.00, 2.4, 0.28),  # A4
    (2.0,  392.00, 2.6, 0.30),  # G4
    (3.0,  587.33, 3.0, 0.26),  # D5
    (4.5,  493.88, 2.5, 0.26),  # B4
    (5.5,  440.00, 2.8, 0.28),  # A4
    (7.0,  329.63, 3.0, 0.30),  # E4
    (8.0,  659.25, 3.2, 0.24),  # E5
    (9.5,  587.33, 2.6, 0.26),  # D5
    (10.5, 440.00, 2.8, 0.28),  # A4
    (12.0, 392.00, 3.0, 0.32),  # G4
    (13.0, 493.88, 2.6, 0.26),  # B4
    (14.0, 440.00, 2.6, 0.28),  # A4
    (15.0, 329.63, 2.2, 0.24),  # E4 (wraps softly into D4)
]

buf = [0.0] * N

# 1. Ultra-soft warm drone pad (D3 + A3) with slow breathing LFO (exact 16s cycle)
for i in range(N):
    t = i / SR
    lfo = 0.65 + 0.35 * math.sin(2.0 * math.pi * (t / DUR) * 2.0)
    pad = (
        0.10 * math.sin(2.0 * math.pi * 146.83 * t)
        + 0.06 * math.sin(2.0 * math.pi * 220.00 * t)
    ) * lfo
    buf[i] += pad

# 2. Gentle plucked Koto / harp notes wrapped seamlessly around the 16s loop
for start_s, freq, note_dur, amp in MELODY:
    start_idx = int(start_s * SR)
    note_len = int(note_dur * SR)
    for k in range(note_len):
        t = k / SR
        attack = min(1.0, t / 0.015)
        decay = math.exp(-t * (3.4 / note_dur))
        # Plucked string harmonics (higher overtones decay faster for warm koto timbre)
        val = (
            1.00 * math.sin(2.0 * math.pi * freq * t)
            + 0.38 * math.sin(4.0 * math.pi * freq * t) * math.exp(-t * 3.0)
            + 0.14 * math.sin(6.0 * math.pi * freq * t) * math.exp(-t * 6.0)
        ) * attack * decay * amp
        buf[(start_idx + k) % N] += val

# Normalize gently for cozy background volume
peak = max(abs(x) for x in buf) or 1.0
scale = 0.68 / peak

with wave.open(OUT_PATH, "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    frames = bytearray()
    for x in buf:
        v = max(-1.0, min(1.0, x * scale))
        frames += struct.pack("<h", int(v * 32767))
    wf.writeframes(bytes(frames))

print(f"Generated seamless Zen Koto loop: {OUT_PATH} ({os.path.getsize(OUT_PATH)//1024}KB)")
