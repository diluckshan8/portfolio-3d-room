import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function seededNoise(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createTitaniumFloorTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedoCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);
  const rand = seededNoise(4102);

  // Warm Sri Lankan polished titanium-cement base
  ctx.fillStyle = '#CFC8BC';
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Organic trowel clouds
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 58;
    const shade = Math.floor(194 + (rand() - 0.5) * 24);
    const warmR = Math.min(255, shade + 6);
    const warmG = Math.min(255, shade + 1);
    const warmB = Math.max(0, shade - 8);
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, `rgba(${warmR}, ${warmG}, ${warmB}, 0.22)`);
    grad.addColorStop(1, `rgba(${warmR}, ${warmG}, ${warmB}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bVal = Math.floor(128 + (rand() - 0.5) * 30);
    const bGrad = bCtx.createRadialGradient(x, y, 1, x, y, r * 0.8);
    bGrad.addColorStop(0, `rgba(${bVal}, ${bVal}, ${bVal}, 0.22)`);
    bGrad.addColorStop(1, `rgba(${bVal}, ${bVal}, ${bVal}, 0)`);
    bCtx.fillStyle = bGrad;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.8, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Subtle architectural expansion joints (2x2 slab grid)
  ctx.strokeStyle = 'rgba(110, 102, 92, 0.24)';
  ctx.lineWidth = 2;
  bCtx.strokeStyle = 'rgba(70, 70, 70, 0.55)';
  bCtx.lineWidth = 2;
  for (const pos of [0, size / 2]) {
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(pos, 0);
    bCtx.lineTo(pos, size);
    bCtx.moveTo(0, pos);
    bCtx.lineTo(size, pos);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

/**
 * Baked interior corner ambient occlusion map for the studio floor slab.
 * Darkens smoothly along the left wall (-X, u=0) and back wall (-Z, v=1)
 * for grounded Blender-Cycles-style architectural depth.
 */
export function createFloorAoTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);

  // Back wall crease along top edge (v=1 -> y=0 in canvas)
  const backGrad = ctx.createLinearGradient(0, 0, 0, size * 0.24);
  backGrad.addColorStop(0, 'rgba(65, 58, 48, 0.65)');
  backGrad.addColorStop(0.45, 'rgba(65, 58, 48, 0.22)');
  backGrad.addColorStop(1, 'rgba(65, 58, 48, 0)');
  ctx.fillStyle = backGrad;
  ctx.fillRect(0, 0, size, size * 0.24);

  // Left wall crease along left edge (u=0 -> x=0 in canvas)
  const leftGrad = ctx.createLinearGradient(0, 0, size * 0.24, 0);
  leftGrad.addColorStop(0, 'rgba(65, 58, 48, 0.65)');
  leftGrad.addColorStop(0.45, 'rgba(65, 58, 48, 0.22)');
  leftGrad.addColorStop(1, 'rgba(65, 58, 48, 0)');
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, size * 0.24, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createTeakWoodTextures(
  anisotropy: number,
  tone: 'warm' | 'dark' = 'warm',
): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 256;
  const [canvas, ctx] = makeCanvas(width, height);
  const [bCanvas, bCtx] = makeCanvas(width, height);
  const rand = seededNoise(tone === 'warm' ? 7711 : 3391);

  const baseR = tone === 'warm' ? 124 : 78;
  const baseG = tone === 'warm' ? 82 : 52;
  const baseB = tone === 'warm' ? 50 : 34;

  ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Longitudinal Burma teak grain streaks
  for (let i = 0; i < 160; i++) {
    const y = rand() * height;
    const h = 1 + rand() * 4.5;
    const shift = (rand() - 0.5) * 26;
    const r = Math.min(255, Math.max(0, Math.round(baseR + shift)));
    const g = Math.min(255, Math.max(0, Math.round(baseG + shift * 0.8)));
    const b = Math.min(255, Math.max(0, Math.round(baseB + shift * 0.6)));
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.42)`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const wave = (rand() - 0.5) * 8;
    ctx.bezierCurveTo(width * 0.33, y + wave, width * 0.66, y - wave, width, y + wave * 0.4);
    ctx.lineTo(width, y + h);
    ctx.lineTo(0, y + h);
    ctx.closePath();
    ctx.fill();

    const bv = Math.min(255, Math.max(0, Math.round(128 + shift * 1.4)));
    bCtx.fillStyle = `rgba(${bv}, ${bv}, ${bv}, 0.38)`;
    bCtx.fillRect(0, y, width, h);
  }

  // Fine dark pore flecks characteristic of oiled Sri Lankan teak
  for (let i = 0; i < 480; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const len = 6 + rand() * 24;
    ctx.fillStyle = 'rgba(32, 18, 10, 0.22)';
    ctx.fillRect(x, y, len, 1);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

export function createCaneWeaveTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#B89159';
  ctx.fillRect(0, 0, size, size);

  const step = 16;
  // Dark shadowed openings
  ctx.fillStyle = '#6A4D2A';
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      ctx.beginPath();
      ctx.arc(x + step * 0.5, y + step * 0.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Woven horizontal, vertical & diagonal rattan cane strands
  ctx.strokeStyle = '#DFC08D';
  ctx.lineWidth = 3.2;
  for (let i = 0; i < size; i += step) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(235, 210, 165, 0.65)';
  ctx.lineWidth = 2;
  for (let i = -size; i < size * 2; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.moveTo(i + size, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createMoodboardTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 340);

  // Natural linen/cork pinboard backing
  ctx.fillStyle = '#B89C78';
  ctx.fillRect(0, 0, 512, 340);

  // Subtle woven linen grid
  ctx.fillStyle = 'rgba(72, 52, 32, 0.08)';
  for (let y = 0; y < 340; y += 6) ctx.fillRect(0, y, 512, 1);
  for (let x = 0; x < 512; x += 6) ctx.fillRect(x, 0, 1, 340);

  // Helper to draw a tilted Polaroid card with brass tack
  const drawPolaroid = (
    cx: number,
    cy: number,
    angle: number,
    topColor: string,
    botColor: string,
    accent: string,
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(20, 16, 12, 0.25)';
    ctx.fillRect(-43, -51, 90, 110);
    ctx.fillStyle = '#F7F3EA';
    ctx.fillRect(-45, -54, 90, 110);
    const grad = ctx.createLinearGradient(0, -46, 0, 32);
    grad.addColorStop(0, topColor);
    grad.addColorStop(1, botColor);
    ctx.fillStyle = grad;
    ctx.fillRect(-37, -46, 74, 78);
    // Minimal composition silhouette
    ctx.fillStyle = accent;
    ctx.fillRect(-20, -10, 40, 26);
    // Brass pushpin
    ctx.fillStyle = '#D1A046';
    ctx.beginPath();
    ctx.arc(0, -49, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawPolaroid(86, 98, -0.07, '#E0A15A', '#5E4B3C', '#243028');
  drawPolaroid(206, 92, 0.05, '#2E5B45', '#1B3A2C', '#D9B675');
  drawPolaroid(332, 102, -0.04, '#8A3234', '#4B1F22', '#E8C582');
  drawPolaroid(436, 96, 0.08, '#95B1BF', '#435863', '#F0DEC0');

  // 35mm Black-and-White Contact Sheet Strip across lower left
  ctx.save();
  ctx.translate(155, 242);
  ctx.rotate(0.025);
  ctx.fillStyle = '#181A1B';
  ctx.fillRect(-130, -42, 260, 84);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#6E695E' : '#4E4A42';
    ctx.fillRect(-118 + i * 61, -24, 52, 48);
    // Sprocket holes
    ctx.fillStyle = '#B89C78';
    for (let s = 0; s < 3; s++) {
      ctx.fillRect(-114 + i * 61 + s * 17, -36, 8, 6);
      ctx.fillRect(-114 + i * 61 + s * 17, 30, 8, 6);
    }
  }
  // Red grease-pencil crop circle on frame 2
  ctx.strokeStyle = '#D14536';
  ctx.lineWidth = 3;
  ctx.strokeRect(-59, -26, 56, 52);
  ctx.restore();

  // Pantone / Studio Color Palette Swatch Card on lower right
  ctx.save();
  ctx.translate(392, 242);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#F7F3EA';
  ctx.fillRect(-74, -44, 148, 88);
  const swatches = ['#1B4332', '#C9963B', '#9C553B', '#4B3322', '#CFC8BC'];
  swatches.forEach((col, idx) => {
    ctx.fillStyle = col;
    ctx.fillRect(-62 + idx * 25, -30, 21, 52);
  });
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createColorCheckerTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 180);
  ctx.fillStyle = '#141618';
  ctx.fillRect(0, 0, 256, 180);

  const patches = [
    '#735244', '#C29682', '#627A9D', '#576C43', '#8580B1', '#67BDBA',
    '#D67E2C', '#505BA6', '#C15A63', '#5E3C6C', '#9DBC40', '#E0A32E',
    '#383D96', '#469449', '#AF363C', '#E7C71F', '#BB5695', '#0885A1',
    '#F3F3F2', '#C8C8C8', '#A0A0A0', '#7A7A79', '#555555', '#343434',
  ];

  const cols = 6;
  const rows = 4;
  const pad = 12;
  const gap = 6;
  const w = (256 - pad * 2 - gap * (cols - 1)) / cols;
  const h = (180 - pad * 2 - gap * (rows - 1)) / rows;

  patches.forEach((hex, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    ctx.fillStyle = hex;
    ctx.fillRect(pad + c * (w + gap), pad + r * (h + gap), w, h);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createBrassPlaqueTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 96);
  const grad = ctx.createLinearGradient(0, 0, 512, 96);
  grad.addColorStop(0, '#B9852E');
  grad.addColorStop(0.5, '#DCAC55');
  grad.addColorStop(1, '#A97624');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 96);

  ctx.strokeStyle = 'rgba(42, 28, 12, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 80);

  ctx.fillStyle = '#2B1D0D';
  ctx.font = '600 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PALMYRAH DREAMS · SRI LANKA', 256, 50);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createLimePlasterTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedoCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);
  const rand = seededNoise(9921);

  ctx.fillStyle = '#EFE9DD';
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 14 + rand() * 44;
    const h = 8 + rand() * 28;
    const delta = (rand() - 0.5) * 14;
    const r = Math.min(255, Math.max(0, Math.round(239 + delta)));
    const g = Math.min(255, Math.max(0, Math.round(233 + delta)));
    const b = Math.min(255, Math.max(0, Math.round(221 + delta)));
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.28)`;
    ctx.fillRect(x, y, w, h);

    const bTone = Math.round(128 + delta * 1.5);
    bCtx.fillStyle = `rgba(${bTone}, ${bTone}, ${bTone}, 0.26)`;
    bCtx.fillRect(x, y, w, h);
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1);
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

export function createPalmyrahRugTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#D5BC91';
  ctx.fillRect(0, 0, size, size);

  // Concentric woven reed coils
  for (let r = 8; r < 252; r += 5) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const isDarkBorder = r > 218 && r < 232;
    const isEmeraldBand = r > 186 && r < 204;
    if (isDarkBorder) {
      ctx.strokeStyle = '#3B2F25';
      ctx.lineWidth = 4.2;
    } else if (isEmeraldBand) {
      ctx.strokeStyle = '#1F4D3A';
      ctx.lineWidth = 4.2;
    } else {
      ctx.strokeStyle = r % 10 === 0 ? '#C7AA7B' : '#DFC79F';
      ctx.lineWidth = 3.8;
    }
    ctx.stroke();
  }

  // Radial stitch texture for woven Palmyrah look
  ctx.strokeStyle = 'rgba(92, 70, 42, 0.22)';
  ctx.lineWidth = 1.5;
  for (let a = 0; a < 72; a++) {
    const angle = (a / 72) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 14, cy + Math.sin(angle) * 14);
    ctx.lineTo(cx + Math.cos(angle) * 246, cy + Math.sin(angle) * 246);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createMonitorScreenTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 288);

  // Dark color-grading suite backdrop
  ctx.fillStyle = '#14191D';
  ctx.fillRect(0, 0, 512, 288);

  // Top bar
  ctx.fillStyle = '#1D2429';
  ctx.fillRect(0, 0, 512, 24);
  ctx.fillStyle = '#D4A553';
  ctx.font = '600 10px sans-serif';
  ctx.fillText('PALMYRAH RAW GRADE · HASSELBLAD 100C', 14, 15);

  // Center photo preview (golden Jaffna lagoon sunset abstraction)
  const photoX = 20;
  const photoY = 36;
  const photoW = 326;
  const photoH = 192;
  const skyGrad = ctx.createLinearGradient(photoX, photoY, photoX, photoY + photoH);
  skyGrad.addColorStop(0, '#D98E4E');
  skyGrad.addColorStop(0.55, '#F3C784');
  skyGrad.addColorStop(0.6, '#7C5D45');
  skyGrad.addColorStop(1, '#3D3B38');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(photoX, photoY, photoW, photoH);

  // Stylized palmyrah silhouettes on monitor canvas
  ctx.fillStyle = '#1E241E';
  const trunks = [
    { x: 220, h: 92 },
    { x: 248, h: 112 },
    { x: 274, h: 98 },
    { x: 298, h: 84 },
  ];
  for (const t of trunks) {
    ctx.fillRect(t.x, photoY + 114 - t.h, 4, t.h);
    ctx.beginPath();
    ctx.arc(t.x + 2, photoY + 114 - t.h, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Right inspector panel (histogram + color wheels + sliders)
  ctx.fillStyle = '#1A2126';
  ctx.fillRect(360, 36, 136, 236);

  // Mini RGB histogram
  ctx.fillStyle = '#252E35';
  ctx.fillRect(370, 48, 116, 46);
  ctx.fillStyle = 'rgba(217, 155, 67, 0.72)';
  ctx.beginPath();
  ctx.moveTo(370, 94);
  ctx.bezierCurveTo(395, 58, 430, 52, 486, 94);
  ctx.closePath();
  ctx.fill();

  // Sliders
  const sliderY = [116, 142, 168, 194, 220];
  const knobs = [0.68, 0.52, 0.78, 0.44, 0.62];
  sliderY.forEach((y, i) => {
    ctx.fillStyle = '#2E3942';
    ctx.fillRect(372, y, 112, 4);
    ctx.fillStyle = '#D4A553';
    ctx.fillRect(372, y, 112 * knobs[i], 4);
    ctx.fillStyle = '#F3EFE6';
    ctx.beginPath();
    ctx.arc(372 + 112 * knobs[i], y + 2, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Bottom filmstrip thumbnails
  const stripColors = ['#C48B4B', '#2E5142', '#7E3538', '#4F6D7A', '#B79D78', '#3F4B3B'];
  stripColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(20 + i * 55, 240, 46, 32);
    if (i === 0) {
      ctx.strokeStyle = '#E0AE56';
      ctx.lineWidth = 2;
      ctx.strokeRect(20 + i * 55, 240, 46, 32);
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(18, 22, 20, 0.42)');
  grad.addColorStop(0.55, 'rgba(18, 22, 20, 0.18)');
  grad.addColorStop(1, 'rgba(18, 22, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function createSunbeamSlatsTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, 'rgba(255, 232, 178, 0.48)');
  grad.addColorStop(0.75, 'rgba(255, 224, 160, 0.2)');
  grad.addColorStop(1, 'rgba(255, 224, 160, 0)');

  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = grad;
    ctx.fillRect(10, 24 + i * 36, 236, 17);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
