/* ============================================================
 * 輕微儀式音效模組（Web Audio API，不需外掛音檔）
 * ============================================================ */
const TarotAudio = (() => {
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  let ctx = null;
  let enabled = true;
  try {
    const saved = localStorage.getItem("tarot_sound_enabled");
    if (saved === "0") enabled = false;
  } catch (e) {}

  function updateBtnUI() {
    if (!soundToggleBtn) return;
    soundToggleBtn.textContent = enabled ? "🔊 音效開" : "🔇 靜音";
    soundToggleBtn.classList.toggle("is-muted", !enabled);
  }

  function ensureCtx() {
    if (!enabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playNoiseBurst(duration, freq, gainPeak, delaySec = 0) {
    const ac = ensureCtx();
    if (!ac) return;
    const start = ac.currentTime + delaySec;
    const sampleLen = Math.max(1, Math.floor(ac.sampleRate * duration));
    const buf = ac.createBuffer(1, sampleLen, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / sampleLen, 1.8);
    }
    const src = ac.createBufferSource();
    src.buffer = buf;

    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(freq, start);
    filter.Q.setValueAtTime(1.4, start);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(start);
    src.stop(start + duration + 0.02);
  }

  function playChime(freq, duration = 0.28, gainPeak = 0.045, delaySec = 0) {
    const ac = ensureCtx();
    if (!ac) return;
    const start = ac.currentTime + delaySec;
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  updateBtnUI();
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener("click", () => {
      enabled = !enabled;
      try {
        localStorage.setItem("tarot_sound_enabled", enabled ? "1" : "0");
      } catch (e) {}
      updateBtnUI();
      if (enabled) playChime(660, 0.16, 0.04);
    });
  }

  let lastHoverTime = 0;
  let lastCardHoverTime = 0;

  return {
    playHover() {
      try {
        const now = performance.now();
        if (now - lastHoverTime < 65) return;
        lastHoverTime = now;
        playChime(1120, 0.045, 0.018, 0);
      } catch (e) {}
    },
    playCardHover() {
      try {
        const now = performance.now();
        if (now - lastCardHoverTime < 75) return;
        lastCardHoverTime = now;
        playNoiseBurst(0.055, 1650, 0.036, 0);
        playChime(920, 0.055, 0.012, 0.005);
      } catch (e) {}
    },
    playSpread() {
      try {
        const steps = 14;
        for (let i = 0; i < steps; i++) {
          const freq = 900 + i * 75;
          const gain = 0.034 * (0.75 + 0.25 * Math.sin((i / (steps - 1)) * Math.PI));
          playNoiseBurst(0.06, freq, gain, i * 0.052);
        }
      } catch (e) {}
    },
    playFlip() {
      try {
        playNoiseBurst(0.09, 1350, 0.06);
      } catch (e) {}
    },
    playShuffle() {
      try {
        for (let i = 0; i < 5; i++) {
          playNoiseBurst(0.085, 950 + i * 110, 0.05, i * 0.12);
        }
      } catch (e) {}
    },
    playSelect() {
      try {
        playChime(587.3, 0.24, 0.042, 0);
        playChime(880, 0.32, 0.036, 0.08);
      } catch (e) {}
    },
    playComplete() {
      try {
        playChime(523.25, 0.28, 0.04, 0);
        playChime(659.25, 0.3, 0.038, 0.1);
        playChime(783.99, 0.42, 0.042, 0.2);
      } catch (e) {}
    }
  };
})();
