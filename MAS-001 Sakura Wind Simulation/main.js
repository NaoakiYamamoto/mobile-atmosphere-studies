let windLevel = 0;
let audioCtx;

const settings = [
  { amount: 3,  wind: 0,   sway: 5  },
  { amount: 6,  wind: 60,  sway: 20 },
  { amount: 10, wind: 120, sway: 40 },
  { amount: 16, wind: 200, sway: 70 },
  // ★ レベル4は突風
  { amount: 28, wind: 650, sway: 140 }
];

document.addEventListener("click", changeWind);
document.addEventListener("keydown", changeWind);

function changeWind() {
  windLevel = (windLevel + 1) % 5;
  spawnByLevel();
  playWindSound();
}

function spawnByLevel() {
  const s = settings[windLevel];
  let i = 0;
  const interval = setInterval(() => {
    createPetal(s);
    i++;
    if (i >= s.amount) clearInterval(interval);
  }, windLevel === 4 ? 30 : 80); // 突風は生成も速く
}

function createPetal(s) {
  const petal = document.createElement("div");
  petal.classList.add("petal");
  document.body.appendChild(petal);

  const duration = windLevel === 4 ? 9 : 14; // 突風は速く流れる

  gsap.set(petal, {
    x: Math.random() * window.innerWidth,
    y: -20,
    rotation: Math.random() * 360,
    scale: gsap.utils.random(0.8, 1.2)
  });

  // 重力
  gsap.to(petal, {
    y: window.innerHeight + 60,
    duration: duration,
    ease: "none"
  });

  const direction = Math.random() > 0.5 ? 1 : -1;

  // 横風（レベル4は急加速）
  gsap.to(petal, {
    x: `+=${direction * gsap.utils.random(s.wind * 0.8, s.wind)}`,
    duration: duration,
    ease: windLevel === 4 ? "power4.out" : "power1.out"
  });

  // 揺れ
  gsap.to(petal, {
    x: `+=${s.sway}`,
    duration: duration / 3,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut"
  });

  // 回転（突風は激しく）
  gsap.to(petal, {
    rotation: `+=${windLevel === 4 ? 720 : 360 * (1 + windLevel)}`,
    duration: duration,
    ease: "none"
  });

  // フェード
  gsap.to(petal, {
    opacity: 0,
    duration: duration,
    ease: "power1.out",
    onComplete: () => petal.remove()
  });
}

// 正弦波（突風は低音強め）
function playWindSound() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "sine";

  const baseFreq = 80;
  const freq = windLevel === 4 ? 60 : baseFreq + windLevel * 40;
  osc.frequency.value = freq;

  gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(
    windLevel === 4 ? 0.05 : 0.02 + windLevel * 0.01,
    audioCtx.currentTime + 0.2
  );
  gain.gain.linearRampToValueAtTime(
    0.0001,
    audioCtx.currentTime + 2
  );

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + 2);
}