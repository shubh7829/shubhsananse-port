import * as THREE from "three";

/**
 * Minimal, razor-sharp isometric floor bracket label texture (`⌜ LABEL ⌟`).
 * Matches the reference video: transparent floating brackets + crisp text
 * with zero clunky box backdrop, remaining sharp at oblique 3D angles.
 */
export function createIsometricLabelTexture(
  label,
  isHighlighted,
  lightMode,
  maxAnisotropy = 16,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not create 2D canvas context for station label.");
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const x0 = 42;
  const y0 = 28;
  const x1 = 982;
  const y1 = 228;
  const bLen = 52;

  // Subtle clean floor scrim right inside brackets so gridlines never obscure text
  ctx.fillStyle = isHighlighted
    ? lightMode
      ? "rgba(224, 242, 254, 0.9)"
      : "rgba(6, 26, 38, 0.82)"
    : lightMode
      ? "rgba(255, 255, 255, 0.76)"
      : "rgba(7, 9, 13, 0.62)";
  ctx.fillRect(x0 + 6, y0 + 6, x1 - x0 - 12, y1 - y0 - 12);

  const bracketColor = isHighlighted
    ? lightMode
      ? "#0369a1"
      : "#78f6ff"
    : lightMode
      ? "#0f172a"
      : "#b8f7ff";

  const textColor = isHighlighted
    ? lightMode
      ? "#0c4a6e"
      : "#ffffff"
    : lightMode
      ? "#0f172a"
      : "#ffffff";

  // Razor-sharp 4-corner L-brackets
  ctx.strokeStyle = bracketColor;
  ctx.lineWidth = isHighlighted ? 14 : 11;
  ctx.lineCap = "square";

  // Top-left
  ctx.beginPath();
  ctx.moveTo(x0, y0 + bLen);
  ctx.lineTo(x0, y0);
  ctx.lineTo(x0 + bLen, y0);
  ctx.stroke();

  // Top-right
  ctx.beginPath();
  ctx.moveTo(x1 - bLen, y0);
  ctx.lineTo(x1, y0);
  ctx.lineTo(x1, y0 + bLen);
  ctx.stroke();

  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(x1, y1 - bLen);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x1 - bLen, y1);
  ctx.stroke();

  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(x0 + bLen, y1);
  ctx.lineTo(x0, y1);
  ctx.lineTo(x0, y1 - bLen);
  ctx.stroke();

  // Crisp, larger bold vector typography for instant readability near every 3D icon
  ctx.font = '700 84px "Space Mono", monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (!lightMode) {
    ctx.lineWidth = 10;
    ctx.strokeStyle = isHighlighted
      ? "rgba(0, 32, 46, 0.85)"
      : "rgba(6, 8, 12, 0.92)";
    ctx.strokeText(label, 512, 130);
  }

  ctx.fillStyle = textColor;
  ctx.fillText(label, 512, 130);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(16, maxAnisotropy || 8);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Supersampled floating credential badge sprite texture (above 3D cohort figures).
 */
export function createCredentialSpriteTexture(
  title,
  role,
  isSelected,
  lightMode,
  maxAnisotropy = 16,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 280;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not create 2D canvas context for credential badge.");
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = isSelected
    ? lightMode
      ? "rgba(224, 242, 254, 0.96)"
      : "rgba(8, 38, 52, 0.95)"
    : lightMode
      ? "rgba(255, 255, 255, 0.94)"
      : "rgba(10, 13, 20, 0.94)";
  ctx.strokeStyle = isSelected
    ? lightMode
      ? "#0284c7"
      : "#9cfaff"
    : lightMode
      ? "#64748b"
      : "rgba(120, 246, 255, 0.55)";
  ctx.lineWidth = isSelected ? 8 : 5;
  ctx.fillRect(28, 24, 968, 232);
  ctx.strokeRect(28, 24, 968, 232);

  // Left indicator bar
  ctx.fillStyle = isSelected
    ? lightMode
      ? "#0284c7"
      : "#9cfaff"
    : lightMode
      ? "#94a3b8"
      : "#334155";
  ctx.fillRect(28, 24, 18, 232);

  ctx.fillStyle = isSelected
    ? lightMode
      ? "#0369a1"
      : "#d8ffff"
    : lightMode
      ? "#0f172a"
      : "#f8fafc";
  ctx.font = '700 44px "Space Mono", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(title.slice(0, 29), 76, 108);

  ctx.fillStyle = lightMode ? "#334155" : "#94a3b8";
  ctx.font = '600 32px "Space Mono", monospace';
  ctx.fillText(role.slice(0, 38), 76, 184);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(16, maxAnisotropy || 8);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Bright electric neon HUD displays for 3D monitors, holo-CV sheets, and consoles.
 */
export function createScreenHudTexture(kind, lightMode, maxAnisotropy = 16) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = lightMode ? "#0c2233" : "#082230";
  const accent = "#8cfaff";
  const accentDim = "rgba(140, 250, 255, 0.36)";
  const bright = "#f0ffff";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 384);

  // Crisp glowing inner illumination gradient
  const grad = ctx.createRadialGradient(256, 192, 20, 256, 192, 280);
  grad.addColorStop(0, "rgba(140, 250, 255, 0.28)");
  grad.addColorStop(1, "rgba(6, 22, 34, 0.05)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  // Outer electric neon frame
  ctx.strokeStyle = bright;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 364);

  // Header strip
  ctx.fillStyle = "rgba(140, 250, 255, 0.28)";
  ctx.fillRect(16, 16, 480, 46);
  ctx.fillStyle = bright;
  ctx.font = '700 21px "Space Mono", monospace';
  ctx.textBaseline = "middle";

  if (kind === "works") {
    ctx.fillText("WORKS // 07 SYSTEMS ONLINE", 28, 39);
    const widths = [295, 220, 345, 200, 315, 255, 290];
    widths.forEach((w, i) => {
      ctx.fillStyle = i % 2 === 0 ? bright : accent;
      ctx.fillRect(32, 86 + i * 38, w, 16);
    });
    ctx.strokeStyle = bright;
    ctx.lineWidth = 5;
    ctx.strokeRect(380, 92, 92, 92);
    ctx.beginPath();
    ctx.arc(426, 270, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = bright;
    ctx.fillRect(410, 122, 32, 32);
  } else if (kind === "resume") {
    ctx.fillText("CV // SHUBH SANANSE", 28, 39);
    ctx.fillStyle = bright;
    ctx.fillRect(30, 80, 240, 20);
    ctx.fillStyle = accent;
    ctx.fillRect(30, 110, 170, 11);

    for (let s = 0; s < 4; s++) {
      const y = 144 + s * 55;
      ctx.fillStyle = "rgba(140, 250, 255, 0.22)";
      ctx.fillRect(30, y, 452, 42);
      ctx.fillStyle = bright;
      ctx.fillRect(30, y, 10, 42);
      ctx.fillStyle = bright;
      ctx.fillRect(52, y + 10, 200 + (s % 2) * 90, 9);
      ctx.fillStyle = accent;
      ctx.fillRect(52, y + 26, 360 - s * 28, 7);
    }
  } else if (kind === "about") {
    ctx.fillText("PROFILE // FULL-STACK + AI", 28, 39);
    const nodes = [
      [110, 140],
      [215, 110],
      [185, 225],
      [95, 290],
      [255, 285],
    ];
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    nodes.forEach(([nx, ny], idx) => {
      if (idx === 0) ctx.moveTo(nx, ny);
      else ctx.lineTo(nx, ny);
    });
    ctx.closePath();
    ctx.stroke();
    nodes.forEach(([nx, ny]) => {
      ctx.fillStyle = bright;
      ctx.beginPath();
      ctx.arc(nx, ny, 11, 0, Math.PI * 2);
      ctx.fill();
    });
    [0.88, 0.76, 0.94, 0.68, 0.84].forEach((ratio, i) => {
      const y = 104 + i * 48;
      ctx.fillStyle = accentDim;
      ctx.fillRect(300, y, 174, 22);
      ctx.fillStyle = bright;
      ctx.fillRect(300, y, 174 * ratio, 22);
    });
  } else if (kind === "experience") {
    ctx.fillText("TIMELINE // FTI INTERNSHIP", 28, 39);
    ctx.strokeStyle = bright;
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let x = 28; x <= 484; x += 14) {
      const y = 210 + Math.sin(x * 0.05) * 62 * Math.cos(x * 0.014);
      if (x === 28) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let m = 0; m < 5; m++) {
      const mx = 68 + m * 94;
      ctx.fillStyle = bright;
      ctx.fillRect(mx - 11, 316, 22, 22);
    }
  } else {
    ctx.fillText("UPLINK // SIGNAL READY", 28, 39);
    ctx.strokeStyle = bright;
    ctx.lineWidth = 5;
    [44, 86, 128].forEach((r) => {
      ctx.beginPath();
      ctx.arc(256, 214, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.fillStyle = bright;
    ctx.beginPath();
    ctx.arc(256, 214, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(16, maxAnisotropy || 8);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial glow sprite texture for neon beacons and light halos.
 */
export function createRadialGlowTexture(
  innerColor = "#ffffff",
  outerColor = "#6ef7ff",
) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.32, outerColor);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
