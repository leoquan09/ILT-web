function launchGame() {
  const win = window.open("about:blank", "_blank");
  if (!win) {
    alert("Pop-up blocked! Allow pop-ups and try again.");
    return;
  }

  const origin = window.location.origin;
  const doc = win.document;

  doc.title = "Desmos";

  // 1. Add the favicon using the full origin URL
  const link = doc.createElement("link");
  link.rel = "icon";
  link.type = "image/png";
  link.href = `${origin}/assets/images/desmos-logo.png`;
  doc.head.appendChild(link);

  // 2. Make the body fill the screen with zero margins
  doc.body.style.margin = "0";
  doc.body.style.overflow = "hidden";

  // 3. Load tetris.html cleanly inside a full-screen iframe
  const iframe = doc.createElement("iframe");
  iframe.src = `${origin}/tetris/tetris.html`;
  iframe.style.width = "100vw";
  iframe.style.height = "100vh";
  iframe.style.border = "none";
  doc.body.appendChild(iframe);

  // 4. Redirect the parent tab after the icon registers
  setTimeout(() => {
    window.location.href = "https://www.google.com";
  }, 150);
}

// --- Restore your missing canvas setup below ---
const canvas = document.getElementById("bgCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const SHAPES = [
  {
    color: "#22d3ee",
    blocks: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
    ],
  },
  {
    color: "#eab308",
    blocks: [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ],
  },
  {
    color: "#a855f7",
    blocks: [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
  },
  {
    color: "#22c55e",
    blocks: [
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
    ],
  },
  {
    color: "#ef4444",
    blocks: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1],
    ],
  },
  {
    color: "#3b82f6",
    blocks: [
      [0, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
  },
  {
    color: "#f97316",
    blocks: [
      [2, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
  },
];

const pieces = Array.from({ length: 18 }, () => {
  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  return {
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    speed: 0.4 + Math.random() * 0.6,
    size: 16 + Math.floor(Math.random() * 8),
    shape,
  };
});

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of pieces) {
    p.y += p.speed;
    if (p.y > canvas.height + 60) {
      p.y = -60;
      p.x = Math.random() * canvas.width;
    }
    ctx.fillStyle = p.shape.color;
    for (const [bx, by] of p.shape.blocks) {
      ctx.fillRect(p.x + bx * p.size, p.y + by * p.size, p.size, p.size);
    }
  }
  requestAnimationFrame(animate);
}

const crtStatic = document.getElementById("crtStatic");

function triggerGlitch() {
    crtStatic.classList.remove("glitch");

    // Restart the animation
    void crtStatic.offsetWidth;

    crtStatic.classList.add("glitch");

    // Random delay between glitches
    const nextGlitch = Math.random() * 7000 + 3000;

    setTimeout(triggerGlitch, nextGlitch);
}

// Start random static
setTimeout(triggerGlitch, 2000);

animate();
