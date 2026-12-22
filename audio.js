/* =====================================================
   ANGRY MOM SIMULATOR - Procedural Cartoon Audio Engine
   (100% Web Audio API - zero external audio files!)
   ===================================================== */
window.AMS = window.AMS || {};

AMS.Audio = (function () {
  let ctx = null;
  let muted = false;
  let lastStepTime = 0;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    ensure();
  }

  function setMuted(val) {
    muted = !!val;
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function tone(freq, dur, type = "sine", vol = 0.12, endFreq = null, delay = 0) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noiseBurst(dur, vol = 0.1, filterFreq = 1200, delay = 0) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufSize = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  return {
    unlock,
    setMuted,
    isMuted,
    toggleMute() { return setMuted(!muted); },

    click() {
      tone(520, 0.06, "triangle", 0.08, 700);
    },

    step(running) {
      const t = performance.now();
      const gap = running ? 190 : 300;
      if (t - lastStepTime < gap) return;
      lastStepTime = t;
      tone(running ? 160 : 120, 0.04, "sine", running ? 0.045 : 0.028, 70);
    },

    pickup() {
      tone(380, 0.08, "triangle", 0.1, 680);
      tone(580, 0.09, "sine", 0.08, 880, 0.05);
    },

    drop() {
      tone(420, 0.09, "triangle", 0.09, 260);
    },

    scrub() {
      noiseBurst(0.11, 0.09, 2200);
      tone(660, 0.05, "sine", 0.04, 880, 0.04);
    },

    sweep() {
      noiseBurst(0.14, 0.075, 1400);
    },

    water() {
      noiseBurst(0.16, 0.07, 2600);
      tone(700 + Math.random() * 260, 0.08, "sine", 0.05, 520);
    },

    taskDone() {
      tone(523, 0.12, "triangle", 0.13);
      tone(659, 0.12, "triangle", 0.13, null, 0.09);
      tone(784, 0.16, "triangle", 0.14, null, 0.18);
      tone(1046, 0.25, "sine", 0.15, null, 0.27);
    },

    chaseStart() {
      tone(420, 0.16, "sawtooth", 0.09, 780);
      tone(420, 0.18, "sawtooth", 0.09, 880, 0.18);
    },

    furiousAlert() {
      tone(310, 0.14, "sawtooth", 0.11, 620);
      tone(380, 0.14, "sawtooth", 0.11, 760, 0.14);
      tone(460, 0.25, "sawtooth", 0.12, 920, 0.28);
    },

    bonk() {
      // Cartoon slipper/broom bonk + dizzy chirp
      tone(290, 0.14, "square", 0.16, 70);
      noiseBurst(0.08, 0.15, 900);
      tone(980, 0.11, "sine", 0.09, 1450, 0.1);
      tone(1280, 0.13, "sine", 0.08, 860, 0.22);
    },

    ballKick() {
      tone(190, 0.1, "triangle", 0.14, 75);
      noiseBurst(0.05, 0.08, 600);
    },

    ballBounce() {
      tone(240 + Math.random() * 60, 0.07, "sine", 0.07, 130);
    },

    crash() {
      // Vase shatter!
      noiseBurst(0.28, 0.16, 3000);
      tone(1100, 0.08, "triangle", 0.09, 420);
      tone(1450, 0.09, "triangle", 0.08, 520, 0.05);
      tone(920, 0.12, "triangle", 0.08, 300, 0.09);
    },

    snack() {
      noiseBurst(0.07, 0.08, 1800);
      noiseBurst(0.07, 0.08, 2200, 0.11);
      tone(480, 0.06, "sine", 0.05, 620, 0.18);
    },

    tvToggle() {
      tone(320, 0.07, "square", 0.06, 540);
    },

    gameBlip() {
      const f = 500 + Math.floor(Math.random() * 4) * 140;
      tone(f, 0.06, "square", 0.05, f * 1.25);
    },

    danceBeat() {
      tone(140, 0.08, "triangle", 0.09, 70);
      tone(440 + Math.random() * 200, 0.06, "sine", 0.04, 620, 0.07);
    },

    snore() {
      tone(130, 0.35, "sawtooth", 0.035, 95);
    },

    hide() {
      tone(600, 0.09, "sine", 0.08, 280);
    },

    escape() {
      tone(440, 0.1, "triangle", 0.1, 660);
      tone(660, 0.14, "triangle", 0.11, 990, 0.09);
    },

    phoneRing() {
      for (let i = 0; i < 3; i++) {
        tone(820, 0.07, "sine", 0.09, 820, i * 0.16);
        tone(1060, 0.07, "sine", 0.09, 1060, i * 0.16 + 0.07);
      }
    },

    apology() {
      tone(360, 0.12, "sine", 0.08, 490);
      tone(490, 0.16, "sine", 0.08, 560, 0.1);
    },

    gameOver() {
      tone(440, 0.22, "sawtooth", 0.11, 415);
      tone(415, 0.22, "sawtooth", 0.11, 392, 0.22);
      tone(392, 0.22, "sawtooth", 0.11, 349, 0.44);
      tone(330, 0.55, "sawtooth", 0.13, 180, 0.66);
    },

    victory() {
      const notes = [523, 659, 784, 1046, 784, 1046];
      notes.forEach((n, i) => tone(n, i === notes.length - 1 ? 0.35 : 0.13, "triangle", 0.13, null, i * 0.11));
    }
  };
})();
