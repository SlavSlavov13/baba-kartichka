(() => {
  // =========================================================
  // 1. Traditional Bulgarian Health Wishes (Благословии за здраве)
  // =========================================================
  const HEALTH_WISHES = [
    "„Да си здрава като дряново клонче и светла като коледна свещичка!“",
    "„Нека всяко утро те посреща с бодрост, лекота и топла усмивка!“",
    "„Да ти е здраво сърцето, бистър умът и силни краката за още много щастливи години!“",
    "„Колкото снежинки падат на Коледа, толкова дни в здраве и мир да ти дари Господ!“",
    "„Да грее огнището ти с топлина, а домът ти да е пълен със здраве, обич и берекет!“",
    "„Да си ни жива и здрава, мила Бабчо — ти си най-голямото ни богатство и благословия!“",
    "„Сурва, весела и здрава година — пълна с топли прегръдки и светли празници!“"
  ];

  let wishIndex = 0;

  // =========================================================
  // 2. Dual-Mode Continuous Looping Music
  //    - If /music.mp3 exists, loops it seamlessly.
  //    - Otherwise plays a warm, continuous looping Balkan
  //      Christmas melody via Web Audio API ("Тиха нощ" folk arrangement).
  // =========================================================
  const bgAudio = document.getElementById("bg-audio");
  const musicBar = document.getElementById("music-bar");
  const musicToggleBtn = document.getElementById("music-toggle-btn");
  const musicIcon = document.getElementById("music-icon");
  const musicLabel = document.getElementById("music-label");
  const musicBadge = document.getElementById("music-source-badge");

  let audioMode = "checking"; // "mp3" | "synth"
  let isPlaying = false;
  let audioCtx = null;
  let masterGain = null;
  let synthTimer = null;
  let noteStep = 0;

  // Gentle "Тиха нощ, свята нощ" (Silent Night) in warm F major (frequency Hz, beats)
  const MELODY = [
    [392.0, 1.5], [440.0, 0.5], [392.0, 1.0], [329.63, 3.0],
    [392.0, 1.5], [440.0, 0.5], [392.0, 1.0], [329.63, 3.0],
    [587.33, 2.0], [587.33, 1.0], [493.88, 3.0],
    [523.25, 2.0], [523.25, 1.0], [392.0, 3.0],
    [440.0, 2.0], [440.0, 1.0], [523.25, 1.5], [493.88, 0.5], [440.0, 1.0],
    [392.0, 1.5], [440.0, 0.5], [392.0, 1.0], [329.63, 3.0],
    [440.0, 2.0], [440.0, 1.0], [523.25, 1.5], [493.88, 0.5], [440.0, 1.0],
    [392.0, 1.5], [440.0, 0.5], [392.0, 1.0], [329.63, 3.0],
    [587.33, 2.0], [587.33, 1.0], [698.46, 1.5], [587.33, 0.5], [493.88, 1.0],
    [523.25, 3.0], [659.25, 3.0],
    [523.25, 1.5], [392.0, 0.5], [329.63, 1.0], [392.0, 1.5], [349.23, 0.5], [293.66, 1.0],
    [261.63, 4.5]
  ];

  // Warm drone/pad harmony chords
  const BASS_DRONE = [130.81, 196.0, 174.61, 196.0]; // C3, G3, F3, G3

  async function detectMp3() {
    try {
      const res = await fetch("/music.mp3", { method: "HEAD" });
      if (res.ok) {
        audioMode = "mp3";
        musicBadge.textContent = "Коледна песен";
        return;
      }
    } catch (_) {
      // Fallback to built-in melody
    }
    audioMode = "synth";
    musicBadge.textContent = "Тиха нощ";
  }

  function ensureSynth() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.24;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function playWarmNote(freq, durationSec, isHarmony = false) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc.type = isHarmony ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = audioCtx.createGain();
    overtoneGain.gain.value = isHarmony ? 0.04 : 0.12;

    const peak = isHarmony ? 0.14 : 0.42;
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(peak, now + 0.06);
    noteGain.gain.exponentialRampToValueAtTime(peak * 0.55, now + durationSec * 0.55);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.35);

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.4);
    overtone.stop(now + durationSec + 0.4);
  }

  function scheduleNextNote() {
    if (!isPlaying || audioMode !== "synth") return;

    const [freq, beats] = MELODY[noteStep % MELODY.length];
    const beatMs = 540;
    const durationSec = (beats * beatMs) / 1000;

    playWarmNote(freq, durationSec, false);
    if (noteStep % 4 === 0) {
      const bass = BASS_DRONE[Math.floor(noteStep / 4) % BASS_DRONE.length];
      playWarmNote(bass, durationSec * 1.8, true);
    }

    noteStep = (noteStep + 1) % MELODY.length;
    synthTimer = setTimeout(scheduleNextNote, beats * beatMs);
  }

  function updateMusicUI() {
    musicIcon.textContent = isPlaying ? "🔊" : "🔇";
    musicLabel.textContent = isPlaying ? "Музика: Вкл." : "Музика: Изкл.";
    musicToggleBtn.setAttribute("aria-pressed", String(isPlaying));
  }

  async function startMusic() {
    if (audioMode === "checking") {
      await detectMp3();
    }

    isPlaying = true;
    updateMusicUI();

    if (audioMode === "mp3") {
      bgAudio.loop = true;
      bgAudio.volume = 0.65;
      try {
        await bgAudio.play();
      } catch (_) {
        // Fallback to Web Audio if MP3 fails to play
        audioMode = "synth";
        ensureSynth();
        scheduleNextNote();
      }
    } else {
      ensureSynth();
      clearTimeout(synthTimer);
      scheduleNextNote();
    }
  }

  function stopMusic() {
    isPlaying = false;
    updateMusicUI();
    if (audioMode === "mp3") {
      bgAudio.pause();
    }
    clearTimeout(synthTimer);
  }

  musicToggleBtn.addEventListener("click", () => {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  });

  // Pre-check if user uploaded public/music.mp3
  detectMp3();

  // =========================================================
  // 3. Open Card Interaction (Wax Seal Tap)
  // =========================================================
  const envelopeScreen = document.getElementById("envelope-screen");
  const openCardBtn = document.getElementById("open-card-btn");
  const cardWrapper = document.getElementById("card-wrapper");

  openCardBtn.addEventListener("click", () => {
    envelopeScreen.classList.add("fade-out");
    cardWrapper.classList.remove("hidden");
    musicBar.classList.remove("hidden");
    startMusic();

    setTimeout(() => {
      envelopeScreen.classList.add("hidden");
    }, 700);
  });

  // =========================================================
  // 4. Interactive Health Candle Wish Switcher
  // =========================================================
  const wishDisplay = document.getElementById("wish-display");
  const newWishBtn = document.getElementById("new-wish-btn");
  const candleFlame = document.getElementById("candle-flame");

  newWishBtn.addEventListener("click", () => {
    wishIndex = (wishIndex + 1) % HEALTH_WISHES.length;
    wishDisplay.style.opacity = "0";

    candleFlame.classList.remove("boost");
    void candleFlame.offsetWidth;
    candleFlame.classList.add("boost");

    setTimeout(() => {
      wishDisplay.textContent = HEALTH_WISHES[wishIndex];
      wishDisplay.style.opacity = "1";
    }, 200);
  });

  // =========================================================
  // 5. Gentle Golden & White Snowfall Canvas
  // =========================================================
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const FLAKES_COUNT = Math.min(65, Math.floor(width / 18));
  const flakes = Array.from({ length: FLAKES_COUNT }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.6 + 1.1,
    speedY: Math.random() * 0.8 + 0.35,
    drift: Math.random() * 0.6 - 0.3,
    phase: Math.random() * Math.PI * 2,
    gold: Math.random() < 0.22
  }));

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resizeCanvas);

  function animateSnow() {
    ctx.clearRect(0, 0, width, height);

    for (const f of flakes) {
      f.y += f.speedY;
      f.phase += 0.012;
      f.x += Math.sin(f.phase) * 0.45 + f.drift;

      if (f.y > height + 10) {
        f.y = -10;
        f.x = Math.random() * width;
      }
      if (f.x > width + 10) f.x = -10;
      if (f.x < -10) f.x = width + 10;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.gold
        ? "rgba(244, 214, 140, 0.58)"
        : "rgba(255, 250, 240, 0.72)";
      ctx.fill();
    }

    requestAnimationFrame(animateSnow);
  }

  animateSnow();
})();
