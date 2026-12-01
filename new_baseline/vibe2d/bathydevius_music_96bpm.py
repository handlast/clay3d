import math
import numpy as np
import wave

# Custom Thematic Deep-Sea Quirky Science BGM (96.0 BPM exact: 1 beat = 0.625s, 2 bars = 5.00s, 8 shots = 40.00s!)
SR = 44100
DUR = 40.0
N = int(SR * DUR)
BEAT = 0.625  # 96.0 BPM
t = np.arange(N) / SR
mix = np.zeros(N, dtype=np.float64)

def add_note(start_s, freq, dur_s, amp=0.18, wave="kalimba"):
    i0 = int(start_s * SR)
    ln = int(dur_s * SR)
    if i0 >= N: return
    ln = min(ln, N - i0)
    tt = np.arange(ln) / SR
    if wave == "kalimba":
        env = np.exp(-tt * 7.5) * (1 - np.exp(-tt * 220))
        sig = np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 2.0 * tt) * np.exp(-tt * 14)
    elif wave == "sonar":
        env = np.exp(-tt * 2.8) * (1 - np.exp(-tt * 120))
        sig = np.sin(2 * np.pi * freq * tt) + 0.15 * np.sin(2 * np.pi * freq * 3.0 * tt)
    elif wave == "pad":
        env = np.minimum(1.0, tt / 0.18) * np.minimum(1.0, np.maximum(0.0, (dur_s - tt) / 0.35))
        sig = 0.6 * np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 1.5 * tt)
    elif wave == "bass":
        env = np.exp(-tt * 5.2) * (1 - np.exp(-tt * 180))
        sig = np.tanh(1.6 * np.sin(2 * np.pi * freq * tt) + 0.4 * np.sin(2 * np.pi * freq * 2 * tt))
    elif wave == "bell":
        env = np.exp(-tt * 3.2) * (1 - np.exp(-tt * 300))
        sig = np.sin(2 * np.pi * freq * tt) + 0.35 * np.sin(2 * np.pi * freq * 2.756 * tt) * np.exp(-tt * 6)
    else:
        env = np.exp(-tt * 8.0)
        sig = np.sin(2 * np.pi * freq * tt)
    mix[i0:i0 + ln] += amp * env * sig

def add_kick(start_s, amp=0.45):
    i0 = int(start_s * SR)
    ln = min(int(0.24 * SR), N - i0)
    if i0 >= N or ln <= 0: return
    tt = np.arange(ln) / SR
    f = 140.0 * np.exp(-tt * 28.0) + 46.0
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-tt * 12.0) * (1 - np.exp(-tt * 400))
    mix[i0:i0 + ln] += amp * env * np.sin(ph)

def add_snare(start_s, amp=0.26):
    i0 = int(start_s * SR)
    ln = min(int(0.16 * SR), N - i0)
    if i0 >= N or ln <= 0: return
    tt = np.arange(ln) / SR
    rng = np.random.default_rng(int(start_s * 1000) + 7)
    noise = rng.standard_normal(ln)
    env = np.exp(-tt * 24.0)
    body = np.sin(2 * np.pi * 195 * tt) * np.exp(-tt * 30.0)
    mix[i0:i0 + ln] += amp * (0.65 * noise * env + 0.45 * body)

def add_hihat(start_s, amp=0.07):
    i0 = int(start_s * SR)
    ln = min(int(0.055 * SR), N - i0)
    if i0 >= N or ln <= 0: return
    tt = np.arange(ln) / SR
    rng = np.random.default_rng(int(start_s * 1000) + 19)
    n_raw = rng.standard_normal(ln)
    hp = np.diff(n_raw, prepend=0)
    mix[i0:i0 + ln] += amp * np.exp(-tt * 65.0) * hp

def add_stamp(start_s, amp=0.38):
    # Punchy red-X rubber stamp / woodblock slam!
    add_kick(start_s, amp=amp * 0.9)
    add_snare(start_s, amp=amp * 0.7)
    add_note(start_s, 220.0, 0.14, amp=0.22, wave="kalimba")

def add_whoosh(start_s, dur_s=0.35, f0=300, f1=1200, amp=0.14):
    i0 = int(start_s * SR)
    ln = min(int(dur_s * SR), N - i0)
    if i0 >= N or ln <= 0: return
    tt = np.arange(ln) / SR
    u = tt / dur_s
    freq = f0 + (f1 - f0) * (u ** 1.5)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    env = np.sin(np.pi * u)
    mix[i0:i0 + ln] += amp * env * np.sin(ph)

# Musical scale (D minor / Dorian quirky deep-sea vibe: D, F, G, A, B, C)
D3, F3, G3, A3, C4 = 146.83, 174.61, 196.00, 220.00, 261.63
D4, E4, F4, G4, A4, Bb4, C5, D5, E5, F5, A5 = 293.66, 329.63, 349.23, 392.00, 440.00, 466.16, 523.25, 587.33, 659.25, 698.46, 880.00

# 1. Warm Underwater Pad Progression across all 8 shots (each 5.0s = 2 bars)
chords = [
    (0.0,  [D3, A3, F4]),   # S1 Mystery
    (5.0,  [G3, D4, Bb4]),  # S2 Weird anatomy
    (10.0, [A3, E4, C5]),   # S3 Rejected guesses
    (15.0, [F3, C4, A4]),   # S4 DNA Reveal!
    (20.0, [D3, A3, F4]),   # S5 Split-screen contrast
    (25.0, [G3, D4, Bb4]),  # S6 Venus flytrap snap!
    (30.0, [A3, E4, C5]),   # S7 Predator & decoy escape!
    (35.0, [D3, A3, F4]),   # S8 Case closed cadence!
]
for st, freqs in chords:
    for f in freqs:
        add_note(st, f, 4.85 if st < 35 else 4.2, amp=0.065, wave="pad")

# 2. Groovy 96 BPM Drum & Bass Pocket (stops cleanly at 38.75s for musical closure!)
for b in range(62):  # 62 beats = 38.75s
    bt = b * BEAT
    bar_beat = b % 4
    # S1 starts light (sonar + kalimba), full groove kicks in at S2 (5.0s)!
    if bt >= 5.0:
        if bar_beat in (0, 2): add_kick(bt, amp=0.38)
        if bar_beat in (1, 3): add_snare(bt, amp=0.20)
        add_hihat(bt, amp=0.06)
        add_hihat(bt + BEAT * 0.5, amp=0.045)
        # Bouncy bass on beat 0 & 2.5
        root = [D3, G3, A3, F3, D3, G3, A3, D3][min(7, int(bt // 5.0))]
        if bar_beat == 0: add_note(bt, root * 0.5, 0.55, amp=0.24, wave="bass")
        if bar_beat == 2: add_note(bt + BEAT * 0.5, root * 0.75, 0.35, amp=0.18, wave="bass")

# 3. Playful Kalimba Curiosity Motif (interlocks with every shot!)
motif = [D5, F5, A4, C5, D5, A4, G4, F4]
for b in range(60):
    bt = b * BEAT
    if b % 2 == 0 or (bt >= 15.0 and b % 1 == 0):
        add_note(bt, motif[b % len(motif)], 0.38, amp=0.11, wave="kalimba")

# 4. EXACT VISUAL-TO-AUDIO DIALOGUE CUES (双向卡点音效！)
# S1 (0-5s): Deep-sea sonar pings on beat 1 & 5
add_note(0.0,  A5, 1.8, amp=0.16, wave="sonar")
add_note(2.5,  A5, 1.8, amp=0.14, wave="sonar")

# S2 (5-10s): 3 bright scan pings as 3 weird body parts highlight (beats 1, 3, 5 -> 5.625, 6.875, 8.125)
add_note(5.625, D5, 0.5, amp=0.20, wave="bell")
add_note(6.875, F5, 0.5, amp=0.20, wave="bell")
add_note(8.125, A5, 0.6, amp=0.22, wave="bell")

# S3 (10-15s): 3 giant RED-X rubber stamp slams (10.625, 11.875, 13.125)!
add_stamp(10.625, amp=0.42)
add_stamp(11.875, amp=0.42)
add_stamp(13.125, amp=0.46)

# S4 (15-20s): Rising DNA arpeggio (15.625..17.5) -> BIG REVEAL BELL CHORD at 17.50s!
for i, f in enumerate([D4, F4, A4, C5, D5, F5]):
    add_note(15.625 + i * 0.28, f, 0.45, amp=0.16, wave="kalimba")
for f in [F4, A4, C5, F5]:
    add_note(17.50, f, 1.8, amp=0.15, wave="bell")

# S5 (20-25s): Diagonal split wipe whoosh at 20.0s
add_whoosh(20.0, 0.35, 280, 950, amp=0.16)

# S6 (25-30s): Venus-flytrap SNAP SHUT at 27.50s (exact beat 1 of Bar 12)!
add_whoosh(27.15, 0.32, 400, 1400, amp=0.15)
add_kick(27.50, amp=0.62)
add_stamp(27.50, amp=0.48)

# S7 (30-35s): Bioluminescent decoy detach shimmer at 32.50s (exact beat 1 of Bar 14)!
for i, f in enumerate([C5, E5, G4*2, A5]):
    add_note(32.50 + i * 0.12, f, 1.2, amp=0.14, wave="bell")

# S8 (35-40s): Clean resolving "Case Closed!" cadence at 38.75s with natural resonant tail to 40.0s!
for f in [D4, A4, D5, F5]:
    add_note(38.75, f, 1.2, amp=0.16, wave="bell")
add_kick(38.75, amp=0.48)

# Soft limiter & stereo export
mix = np.tanh(mix * 1.15) * 0.88
pcm = np.clip(mix * 32767.0, -32767, 32767).astype(np.int16)
stereo = np.column_stack([pcm, pcm]).tobytes()
with wave.open("/working_dir/c_0bd52968032c1106/vibe2d_species/bathydevius_96bpm.wav", "wb") as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(stereo)
print("Generated bathydevius_96bpm.wav (40.00s @ 96.0 BPM)")
