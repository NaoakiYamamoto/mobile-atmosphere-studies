window.addEventListener("DOMContentLoaded", () => {

  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  let energy = 0;
  const maxEnergy = 160;
  const impulse = 35;
  const decay = 0.985; // ゆっくり減衰

  let time = 0;

  document.body.setAttribute("tabindex","0");
  document.body.focus();

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      energy = Math.min(energy + impulse, maxEnergy);
    }
  });

  function animate() {

    time++;

    // 減衰
    energy *= decay;

    // スナップ閾値
    if (energy < 2) {
      energy = 0;
    }

    const intensity = energy / maxEnergy;

    ctx.globalCompositeOperation = "source-over";

    if (energy === 0) {
      // 完全ブラック
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {

      // 残光（弱め）
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const flicker = Math.sin(time * 0.03) * (0.1 * intensity);

      const r = 255 * intensity;
      const g = 170 * intensity;
      const b = 255 * (1 - intensity) * 0.7;

      ctx.globalCompositeOperation = "lighter";

      // 水平グラデーション
      const gradient = ctx.createLinearGradient(
        0, canvas.height / 2,
        canvas.width, canvas.height / 2
      );

      gradient.addColorStop(
        0,
        `rgba(${r},${g},${b},${0.45 + flicker})`
      );

      gradient.addColorStop(
        1,
        `rgba(${r*0.8},${g*0.8},${b*0.8},${0.3 + flicker})`
      );

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    requestAnimationFrame(animate);
  }

  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  animate();
});