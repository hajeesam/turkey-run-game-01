// Every pixel: the farm, the barn, the kitchen, the turkey, the farmer,
// the HUD and the screens. Canvas 2D only, no images, no fonts from the
// network: the autumn palette is flat colours and bold shapes that read
// at a glance even when the screenshot is shrunk to a contact sheet.
import {
  ESCAPE_DISTANCE,
  GAP_CORNER,
  GAP_MAX,
  GROUND_Y,
  TURKEY_HEIGHT,
  TURKEY_WIDTH,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawTurkey(ctx, x, y, phase, sliding, invincible, hidden) {
  ctx.save();
  if (invincible > 0 && Math.floor(invincible * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  if (hidden) ctx.globalAlpha = 0.45;
  const bodyY = sliding ? y + 22 : y;
  const tailColors = ['#C0392B', '#E67E22', '#D4AC0D', '#7D6608', '#935116'];
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.save();
    ctx.translate(x + 14, bodyY + 26);
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -34, 11, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F9E79F';
    ctx.beginPath();
    ctx.ellipse(0, -34, 5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#6E4B1F';
  ctx.beginPath();
  ctx.ellipse(x + 32, bodyY + 28, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8B5A2B';
  ctx.beginPath();
  ctx.ellipse(x + 32, bodyY + 30, 22, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5D3A17';
  ctx.beginPath();
  ctx.ellipse(x + 28, bodyY + 26, 16, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
  if (!sliding) {
    ctx.fillStyle = '#7E5109';
    ctx.beginPath();
    ctx.arc(x + 56, bodyY + 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E67E22';
    ctx.beginPath();
    ctx.moveTo(x + 66, bodyY - 2);
    ctx.lineTo(x + 80, bodyY + 3);
    ctx.lineTo(x + 66, bodyY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#C0392B';
    ctx.beginPath();
    ctx.ellipse(x + 62, bodyY + 12, 4, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x + 59, bodyY - 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1A1A1A';
    ctx.beginPath();
    ctx.arc(x + 60, bodyY - 2, 2, 0, Math.PI * 2);
    ctx.fill();
    const swing = Math.sin(phase) * 12;
    ctx.strokeStyle = '#E67E22';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 24, bodyY + 48);
    ctx.lineTo(x + 24 + swing, bodyY + 58);
    ctx.moveTo(x + 40, bodyY + 48);
    ctx.lineTo(x + 40 - swing, bodyY + 58);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#7E5109';
    ctx.beginPath();
    ctx.arc(x + 58, bodyY + 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E67E22';
    ctx.beginPath();
    ctx.moveTo(x + 66, bodyY + 9);
    ctx.lineTo(x + 79, bodyY + 13);
    ctx.lineTo(x + 66, bodyY + 17);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFarmer(ctx, x, y, phase, state) {
  ctx.save();
  const searching = state === 'search';
  ctx.strokeStyle = '#2C3E50';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  const swing = Math.sin(phase * 1.4) * 14;
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 78);
  ctx.lineTo(x + 22 + swing, y + 104);
  ctx.moveTo(x + 44, y + 78);
  ctx.lineTo(x + 44 - swing, y + 104);
  ctx.stroke();
  ctx.fillStyle = '#2E86C1';
  ctx.fillRect(x + 8, y + 40, 52, 44);
  ctx.fillStyle = '#C0392B';
  ctx.fillRect(x + 8, y + 40, 52, 26);
  ctx.fillStyle = '#2E86C1';
  ctx.fillRect(x + 16, y + 22, 10, 22);
  ctx.fillRect(x + 40, y + 22, 10, 22);
  ctx.fillStyle = '#F0C8A0';
  ctx.beginPath();
  ctx.arc(x + 34, y + 12, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#EDEDED';
  ctx.beginPath();
  ctx.arc(x + 34, y + 22, 13, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#F4D03F';
  ctx.beginPath();
  ctx.ellipse(x + 34, y + 0, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 20, y - 18, 28, 18);
  ctx.fillStyle = '#1A1A1A';
  if (searching) {
    ctx.beginPath();
    ctx.arc(x + 28, y + 10, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 40, y + 10, 2.5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '?', x + 62, y - 22, 26, '#FFFFFF', 'center');
  } else {
    ctx.fillRect(x + 25, y + 6, 7, 3);
    ctx.fillRect(x + 37, y + 6, 7, 3);
  }
  ctx.strokeStyle = '#7E5109';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 62, y + 96);
  ctx.lineTo(x + 62, y + 8);
  ctx.stroke();
  ctx.strokeStyle = '#B0BEC5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 54, y + 8);
  ctx.lineTo(x + 54, y - 8);
  ctx.moveTo(x + 62, y + 8);
  ctx.lineTo(x + 62, y - 10);
  ctx.moveTo(x + 70, y + 8);
  ctx.lineTo(x + 70, y - 8);
  ctx.stroke();
  ctx.restore();
}

function drawObstacle(ctx, o, time) {
  if (o.kind === 'fence') {
    ctx.fillStyle = '#8D6E63';
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = '#6D4C41';
    ctx.fillRect(o.x - 4, o.y + 8, o.w + 8, 8);
    ctx.fillRect(o.x - 4, o.y + 38, o.w + 8, 8);
    ctx.fillStyle = '#A1887F';
    ctx.fillRect(o.x + 4, o.y - 6, 8, 12);
    ctx.fillRect(o.x + o.w - 12, o.y - 6, 8, 12);
    return;
  }
  if (o.kind === 'bale') {
    ctx.fillStyle = '#D4AC0D';
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9A7D0A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 12, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  if (o.kind === 'pumpkin') {
    ctx.save();
    ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
    ctx.rotate(o.roll || 0);
    ctx.fillStyle = '#E67E22';
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#CA6F1E';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(i * 10, 0, 8, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#229954';
    ctx.fillRect(-3, -32, 6, 10);
    ctx.restore();
    return;
  }
  if (o.kind === 'branch') {
    ctx.fillStyle = '#6E4B1F';
    ctx.fillRect(o.x, o.y + 12, o.w, 12);
    ctx.fillStyle = '#229954';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(o.x + 12 + i * 18, o.y + 8, 14, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, 'SLIDE!', o.x + o.w / 2, o.y - 14, 18, '#FFFFFF', 'center');
    return;
  }
  if (o.kind === 'haystack') {
    ctx.fillStyle = '#D4AC0D';
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + o.h);
    ctx.quadraticCurveTo(o.x + o.w / 2, o.y - 34, o.x + o.w, o.y + o.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9A7D0A';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(o.x + o.w / 2 + i * 16, o.y + 6);
      ctx.lineTo(o.x + o.w / 2 + i * 22, o.y + o.h - 8);
      ctx.stroke();
    }
    text(ctx, 'HIDE: HOLD DOWN', o.x + o.w / 2, o.y - 14, 15, '#FFFFFF', 'center');
  }
}

function drawFlame(ctx, o, time) {
  ctx.fillStyle = '#7B7D7D';
  ctx.fillRect(o.x - 6, GROUND_Y - 26, o.w + 12, 26);
  ctx.fillStyle = '#5D6D7E';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(o.x + 6 + i * 16, GROUND_Y - 20, 8, 4);
  const on = (o.cycle % o.period) < o.period * 0.55;
  if (on) {
    const flick = Math.sin(time * 22 + o.seed * 9) * 8;
    ctx.fillStyle = '#F39C12';
    ctx.beginPath();
    ctx.moveTo(o.x + 4, GROUND_Y - 24);
    ctx.quadraticCurveTo(o.x + 10 + flick, o.y - 10, o.x + o.w / 2, o.y - 26 + flick * 0.4);
    ctx.quadraticCurveTo(o.x + o.w - 10 - flick, o.y - 10, o.x + o.w - 4, GROUND_Y - 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FDEDEC';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, GROUND_Y - 44, 12, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    text(ctx, 'WAIT...', o.x + o.w / 2, o.y - 16, 16, '#FFFFFF', 'center');
  }
}

function drawKnife(ctx, k) {
  if (k.warn > 0) {
    ctx.fillStyle = 'rgba(231, 76, 60, 0.35)';
    ctx.beginPath();
    ctx.ellipse(k.x + k.w / 2, GROUND_Y + 4, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '!', k.x + k.w / 2, GROUND_Y - 40, 34, '#E74C3C', 'center');
    return;
  }
  ctx.save();
  ctx.translate(k.x + k.w / 2, k.y + k.h / 2);
  ctx.rotate(0.5);
  ctx.fillStyle = '#B0BEC5';
  ctx.beginPath();
  ctx.moveTo(-6, -28);
  ctx.lineTo(6, -28);
  ctx.lineTo(10, 8);
  ctx.lineTo(0, 26);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6E4B1F';
  ctx.fillRect(-5, 22, 10, 14);
  ctx.restore();
}

function drawPickup(ctx, p) {
  const py = p.y + Math.sin(p.bob) * 4;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#F1C40F';
    ctx.beginPath();
    ctx.ellipse(p.x + 13, py + 13, 12, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#229954';
    ctx.beginPath();
    ctx.ellipse(p.x + 13, py - 4, 8, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#FDEDEC';
    ctx.beginPath();
    ctx.ellipse(p.x + 13, py + 13, 8, 18, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F9E79F';
    ctx.beginPath();
    ctx.ellipse(p.x + 13, py + 13, 4, 12, 0.6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'SHIELD', p.x + 13, py - 22, 13, '#FDEDEC', 'center');
  }
}

function drawBackground(ctx, stage, distance, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, stage.sky[0]);
  gradient.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Sun, below the HUD bar so it never fights the score text.
  ctx.fillStyle = '#FDEBD0';
  ctx.beginPath();
  ctx.arc(1140, 190, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F9E79F';
  ctx.beginPath();
  ctx.arc(1140, 190, 34, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 12) % 1500) - 120;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 8, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Far hills.
  ctx.fillStyle = 'rgba(120, 72, 20, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 500);
  for (let x = 0; x <= VIEW_WIDTH; x += 80) {
    ctx.lineTo(x, 500 - Math.sin((x + distance * 0.6) * 0.006) * 26);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Fence posts scrolling by.
  ctx.fillStyle = '#8D6E63';
  const offset = (distance * 34) % 170;
  for (let x = -offset; x < VIEW_WIDTH + 170; x += 170) {
    ctx.fillRect(x, GROUND_Y - 66, 10, 66);
    ctx.fillRect(x - 80, GROUND_Y - 52, 170, 7);
    ctx.fillRect(x - 80, GROUND_Y - 32, 170, 7);
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 14);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  for (let i = 0; i < 8; i += 1) {
    const gx = ((i * 211 + distance * 34) % 1400) - 60;
    ctx.fillRect(gx, GROUND_Y + 40 + (i % 3) * 22, 46, 6);
  }
  if (stage.name === 'KITCHEN') {
    // Kitchen tiles and the great oven at the back.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    for (let x = 0; x < VIEW_WIDTH; x += 96) {
      ctx.fillRect(x, 150, 2, 320);
    }
    for (let y = 150; y < 470; y += 64) {
      ctx.fillRect(0, y, VIEW_WIDTH, 2);
    }
    ctx.fillStyle = '#5D6D7E';
    ctx.fillRect(60, 300, 220, 170);
    ctx.fillStyle = '#2C3E50';
    ctx.fillRect(90, 330, 160, 110);
    ctx.fillStyle = '#F39C12';
    ctx.fillRect(90, 330, 160, 14);
    text(ctx, 'OVEN', 170, 400, 26, '#FDEDEC', 'center');
  }
  if (stage.name === 'BARN') {
    ctx.fillStyle = '#7B241C';
    ctx.beginPath();
    ctx.moveTo(80, 470);
    ctx.lineTo(80, 300);
    ctx.lineTo(220, 230);
    ctx.lineTo(360, 300);
    ctx.lineTo(360, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FDEDEC';
    ctx.beginPath();
    ctx.moveTo(220, 300);
    ctx.lineTo(280, 360);
    ctx.lineTo(160, 360);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHud(ctx, state, best) {
  ctx.fillStyle = 'rgba(20, 12, 4, 0.55)';
  roundRect(ctx, 12, 10, VIEW_WIDTH - 24, 64, 12);
  ctx.fill();
  text(ctx, `SCORE ${state.score}`, 28, 42, 28, '#FFD54F');
  text(ctx, `${Math.floor(state.distance)} m / ${ESCAPE_DISTANCE} m`, 330, 42, 24, '#FFFFFF');
  text(ctx, state.stage.name, 640, 42, 24, '#F9E79F', 'center');
  let hearts = '';
  for (let i = 0; i < 3; i += 1) hearts += i < state.lives ? '♥' : '♡';
  text(ctx, hearts, 760, 42, 30, '#E74C3C');
  if (state.shield) text(ctx, 'SHIELD', 880, 42, 20, '#FDEDEC');
  text(ctx, `BEST ${best}`, 1140, 42, 20, '#FFFFFF', 'right');
  // Farmer gap bar: the closer the farmer, the redder the bar.
  const barX = 28;
  const barY = 84;
  const barW = 320;
  const barH = 18;
  ctx.fillStyle = 'rgba(20, 12, 4, 0.55)';
  roundRect(ctx, barX - 6, barY - 6, barW + 12, barH + 12, 8);
  ctx.fill();
  const ratio = state.gap / GAP_MAX;
  ctx.fillStyle = ratio > 0.5 ? '#58D68D' : ratio > 0.25 ? '#F39C12' : '#E74C3C';
  roundRect(ctx, barX, barY, Math.max(4, barW * ratio), barH, 6);
  ctx.fill();
  text(ctx, state.farmerState === 'search' ? 'FARMER IS SEARCHING...' : state.gap <= GAP_CORNER ? 'FARMER IS RIGHT BEHIND YOU!' : 'FARMER', barX + barW + 14, barY + 9, 18, '#FFFFFF');
  // Distance progress: farmyard, barn, kitchen, freedom.
  const progX = 900;
  const progW = 340;
  ctx.fillStyle = 'rgba(20, 12, 4, 0.55)';
  roundRect(ctx, progX - 6, barY - 6, progW + 12, barH + 12, 8);
  ctx.fill();
  ctx.fillStyle = '#F39C12';
  roundRect(ctx, progX, barY, Math.max(4, progW * Math.min(1, state.distance / ESCAPE_DISTANCE)), barH, 6);
  ctx.fill();
  text(ctx, 'FARM  BARN  KITCHEN  FREEDOM', progX + progW / 2, barY + 34, 13, '#FFFFFF', 'center');
  if (state.suspicion > 0) {
    text(ctx, `SUSPICION ${Math.floor(state.suspicion)}%`, 640, 118, 20, '#F39C12', 'center');
  }
}

function dimScreen(ctx, alpha) {
  ctx.fillStyle = `rgba(20, 10, 2, ${alpha})`;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}

function drawTitle(ctx, best) {
  dimScreen(ctx, 0.45);
  text(ctx, 'TURKEY RUN', 640, 150, 92, '#FFD54F', 'center');
  text(ctx, 'Escape the Thanksgiving Table', 640, 218, 34, '#FFFFFF', 'center');
  text(ctx, 'Giblet the turkey is on the menu tonight. Outrun Farmer Bram,', 640, 300, 24, '#FDEDEC', 'center');
  text(ctx, 'dodge the oven and the carving knives, and run 1000 m to freedom.', 640, 332, 24, '#FDEDEC', 'center');
  text(ctx, 'SPACE / CLICK — jump      DOWN — slide & hide in haystacks', 640, 396, 24, '#FFFFFF', 'center');
  text(ctx, 'Corn scores. Golden feathers shield you. P pauses, M mutes.', 640, 428, 24, '#FFFFFF', 'center');
  ctx.fillStyle = '#C0392B';
  roundRect(ctx, 490, 470, 300, 64, 14);
  ctx.fill();
  text(ctx, 'START RUN', 640, 502, 30, '#FFFFFF', 'center');
  if (best > 0) text(ctx, `BEST SCORE ${best}`, 640, 570, 22, '#FFD54F', 'center');
  text(ctx, 'A complete game: farmyard, barn, kitchen — and one very hungry farmer.', 640, 640, 18, '#F9E79F', 'center');
}

function drawPaused(ctx) {
  dimScreen(ctx, 0.5);
  text(ctx, 'PAUSED', 640, 320, 64, '#FFFFFF', 'center');
  text(ctx, 'Press P or click to keep running', 640, 380, 24, '#FDEDEC', 'center');
}

function drawOver(ctx, state, best) {
  dimScreen(ctx, 0.55);
  text(ctx, 'CAUGHT!', 640, 220, 84, '#E74C3C', 'center');
  text(ctx, 'Farmer Bram got his Thanksgiving dinner after all.', 640, 300, 26, '#FFFFFF', 'center');
  text(ctx, `Distance ${Math.floor(state.distance)} m   •   Score ${state.score}`, 640, 360, 28, '#FFD54F', 'center');
  text(ctx, `Best ${best}`, 640, 404, 22, '#FFFFFF', 'center');
  ctx.fillStyle = '#C0392B';
  roundRect(ctx, 490, 450, 300, 64, 14);
  ctx.fill();
  text(ctx, 'RUN AGAIN', 640, 482, 30, '#FFFFFF', 'center');
  text(ctx, 'Tip: corn pushes the farmer back. Haystacks hide you — but not forever.', 640, 560, 20, '#F9E79F', 'center');
}

function drawEscaped(ctx, state, best) {
  dimScreen(ctx, 0.45);
  text(ctx, 'ESCAPED!', 640, 200, 92, '#58D68D', 'center');
  text(ctx, 'Giblet ran 1000 m, out of the farm, past the kitchen —', 640, 280, 26, '#FFFFFF', 'center');
  text(ctx, 'and into the woods. No turkey dinner this Thanksgiving!', 640, 312, 26, '#FFFFFF', 'center');
  text(ctx, `Score ${state.score}  •  Best ${best}`, 640, 372, 28, '#FFD54F', 'center');
  ctx.fillStyle = '#229954';
  roundRect(ctx, 490, 420, 300, 64, 14);
  ctx.fill();
  text(ctx, 'RUN AGAIN', 640, 452, 30, '#FFFFFF', 'center');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let time = 0;

  function draw(state, screen, best) {
    time += 1 / 60;
    ctx.save();
    if (state.shake > 0) {
      const mag = state.shake * 14;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    drawBackground(ctx, state.stage, state.distance, time);
    // Farmer: screen x from the gap (100 = far off-screen left, 0 = on the turkey).
    const farmerX = state.turkey.x - 90 - (state.gap / GAP_MAX) * 260;
    if (farmerX > -140) {
      drawFarmer(ctx, farmerX, GROUND_Y - 108, state.turkey.runPhase, state.farmerState);
    }
    for (const o of state.obstacles) {
      if (o.kind === 'flame') drawFlame(ctx, o, time);
      else drawObstacle(ctx, o, time);
    }
    for (const k of state.knives) drawKnife(ctx, k);
    for (const p of state.pickups) {
      if (!p.taken) drawPickup(ctx, p);
    }
    // The turkey, hidden inside a haystack when it hides.
    if (!state.hidden) {
      drawTurkey(ctx, state.turkey.x, state.turkey.y, state.turkey.runPhase, state.turkey.sliding, state.turkey.invincible, false);
    }
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, state, best);
    if (screen === SCREEN_TITLE) drawTitle(ctx, best);
    else if (screen === SCREEN_PAUSED) drawPaused(ctx);
    else if (screen === SCREEN_OVER) drawOver(ctx, state, best);
    else if (screen === SCREEN_ESCAPED) drawEscaped(ctx, state, best);
    // Corner warning: red edges pulse while the farmer is right behind.
    if (screen === SCREEN_PLAY && state.farmerState === 'corner') {
      const pulse = 0.12 + 0.08 * Math.sin(time * 10);
      ctx.fillStyle = `rgba(231, 76, 60, ${pulse})`;
      ctx.fillRect(0, 0, VIEW_WIDTH, 26);
      ctx.fillRect(0, VIEW_HEIGHT - 26, VIEW_WIDTH, 26);
      ctx.fillRect(0, 0, 26, VIEW_HEIGHT);
      ctx.fillRect(VIEW_WIDTH - 26, 0, 26, VIEW_HEIGHT);
    }
    ctx.restore();
  }

  // Canvas button zones the shell checks on click (title / end screens).
  function buttonAt(x, y, screen) {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_ESCAPED) {
      const by = screen === SCREEN_TITLE ? 470 : screen === SCREEN_OVER ? 450 : 420;
      return x >= 490 && x <= 790 && y >= by && y <= by + 64;
    }
    return false;
  }

  return { draw, buttonAt };
}
