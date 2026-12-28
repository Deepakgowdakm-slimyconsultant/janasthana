// Janasthana: canvas shell, input, HUD. The rules live in engine.js.
import { TOTAL, PHASES, POWERS, createWorld, step, startFight, usePowerUp, phaseLabel } from './engine.js';

const TAU = Math.PI * 2;
const GOLD = '#f2c14e';
const GOLD_HI = '#ffe9a8';
const AMBER = '#e0913a';
const RED = '#d8453a';
const RED_DARK = '#8e2620';
const INK = '#0b0d13';
const BONE = '#efe6d6';
const rand = (a, b) => a + Math.random() * (b - a);

function sound() {
    let ac = null;
    let muted = false;
    const on = () => {
        if (ac) return ac;
        try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; }
        return ac;
    };
    const blip = (freq, dur, type, vol, slide) => {
        if (muted) return;
        const ctx = on();
        if (!ctx) return;
        try {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = type; o.frequency.setValueAtTime(freq, ctx.currentTime);
            if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), ctx.currentTime + dur);
            g.gain.setValueAtTime(vol, ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
            o.connect(g); g.connect(ctx.destination);
            o.start(); o.stop(ctx.currentTime + dur + 0.02);
        } catch {}
    };
    return {
        unlock() { const c = on(); if (c && c.state === 'suspended') c.resume().catch(() => {}); },
        toggle() { muted = !muted; return muted; },
        get muted() { return muted; },
        arrow() { blip(880, 0.05, 'triangle', 0.018, 0.6); },
        kill() { blip(180, 0.07, 'square', 0.02, 0.5); },
        hurt() { blip(120, 0.22, 'sawtooth', 0.05, 0.4); },
        power(i) { blip([320, 240, 420][i], 0.4, 'sine', 0.07, 1.9); },
        boss() { blip(70, 0.9, 'sawtooth', 0.06, 2.2); },
        win() { blip(520, 0.8, 'sine', 0.07, 2.4); }
    };
}

export function createGame(canvas, opts = {}) {
    const ctx = canvas.getContext('2d');
    const snd = sound();
    const dpr = Math.min(2, (opts.dpr || window.devicePixelRatio || 1));
    let world = createWorld(360, 480, { maxAlive: opts.maxAlive });
    let raf = 0, last = 0, running = true;
    let bg = null, trees = [];
    let cw = 360, ch = 480;
    const keys = new Set();
    let stick = null;          // {id, bx, by, x, y}
    const pointer = { x: null, y: null, active: false, type: 'mouse' };
    let hintLife = 6;
    let muted = false;
    let frames = 0;
    let lastHurt = 0;
    let lastKills = 0;

    const layout = () => {
        const rect = canvas.getBoundingClientRect();
        cw = Math.max(240, Math.round(rect.width));
        // A zero-height box (an old browser ignoring the CSS aspect box, a hidden
        // tab) would otherwise leave the world at 240 x 320 and draw off-screen.
        const rh = rect.height >= 80 ? rect.height : Math.round(cw * 4 / 3);
        ch = Math.max(320, Math.round(rh));
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        world.w = cw; world.h = ch;
        world.player.x = Math.min(world.player.x, cw - 14);
        world.player.y = Math.min(world.player.y, ch - 14);
        if (world.state === 'ready') { world.player.x = cw / 2; world.player.y = ch * 0.66; }
        buildBackground();
    };

    const buildBackground = () => {
        bg = document.createElement('canvas');
        bg.width = Math.round(cw * dpr); bg.height = Math.round(ch * dpr);
        const g = bg.getContext('2d');
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        const grad = g.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, '#070a10');
        grad.addColorStop(0.55, '#0d121b');
        grad.addColorStop(1, '#121a1d');
        g.fillStyle = grad; g.fillRect(0, 0, cw, ch);
        // A dim moon over Dandakaranya.
        const moon = g.createRadialGradient(cw * 0.74, ch * 0.16, 2, cw * 0.74, ch * 0.16, ch * 0.22);
        moon.addColorStop(0, 'rgba(206,222,235,0.28)');
        moon.addColorStop(0.25, 'rgba(150,180,205,0.09)');
        moon.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = moon; g.fillRect(0, 0, cw, ch);
        // Tree line: three depths of silhouette.
        trees = [];
        for (let layer = 0; layer < 3; layer++) {
            const baseY = ch * (0.24 + layer * 0.09);
            const n = 9 + layer * 4;
            const alpha = 0.30 + layer * 0.16;
            g.fillStyle = `rgba(4,7,10,${alpha})`;
            for (let i = 0; i < n; i++) {
                const x = rand(-20, cw + 20);
                const h = rand(ch * 0.12, ch * 0.26) * (1 - layer * 0.12);
                const wdt = h * rand(0.3, 0.5);
                g.beginPath();
                g.moveTo(x, baseY - h);
                g.lineTo(x + wdt / 2, baseY);
                g.lineTo(x - wdt / 2, baseY);
                g.closePath();
                g.fill();
            }
        }
        // Ground haze.
        const haze = g.createLinearGradient(0, ch * 0.3, 0, ch);
        haze.addColorStop(0, 'rgba(70,110,110,0)');
        haze.addColorStop(0.6, 'rgba(58,92,88,0.10)');
        haze.addColorStop(1, 'rgba(20,40,40,0.30)');
        g.fillStyle = haze; g.fillRect(0, ch * 0.3, cw, ch * 0.7);
        // Embers drifting in the dark.
        for (let i = 0; i < 40; i++) {
            g.fillStyle = `rgba(226,150,70,${rand(0.05, 0.22)})`;
            const r = rand(0.5, 1.6);
            g.beginPath(); g.arc(rand(0, cw), rand(ch * 0.1, ch), r, 0, TAU); g.fill();
        }
    };

    // ---------- drawing ----------
    const drawRama = (p) => {
        const pulse = 0.6 + 0.4 * Math.sin(world.time * 4);
        const aura = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 46);
        aura.addColorStop(0, `rgba(255,206,120,${0.24 + pulse * 0.07})`);
        aura.addColorStop(1, 'rgba(255,180,80,0)');
        ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(p.x, p.y, 46, 0, TAU); ctx.fill();

        const flick = p.invuln > 0 && Math.floor(world.time * 14) % 2 === 0;
        ctx.globalAlpha = flick ? 0.45 : 1;

        // Shadow, so the gold reads against the glow.
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 13, 10, 3.4, 0, 0, TAU); ctx.fill();

        // Dhoti
        ctx.fillStyle = AMBER;
        ctx.beginPath();
        ctx.moveTo(p.x - 7, p.y + 12); ctx.lineTo(p.x + 7, p.y + 12);
        ctx.lineTo(p.x + 5.5, p.y - 2); ctx.lineTo(p.x - 5.5, p.y - 2);
        ctx.closePath(); ctx.fill();
        // Shoulders
        ctx.fillStyle = '#d98f2f';
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 3, 7, 4, 0, 0, TAU); ctx.fill();
        // Head and crown
        ctx.fillStyle = '#f8e3b6';
        ctx.beginPath(); ctx.arc(p.x, p.y - 10, 5.6, 0, TAU); ctx.fill();
        ctx.strokeStyle = GOLD_HI; ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.arc(p.x, p.y - 12, 5.4, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();

        // The bow, held out along the aim.
        const ang = Math.atan2(p.aimY, p.aimX);
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(ang);
        ctx.strokeStyle = GOLD_HI; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.arc(11, 0, 13, -1.15, 1.15); ctx.stroke();
        const t1x = 11 + Math.cos(-1.15) * 13, t1y = Math.sin(-1.15) * 13;
        const t2x = 11 + Math.cos(1.15) * 13, t2y = Math.sin(1.15) * 13;
        ctx.strokeStyle = 'rgba(255,244,214,0.8)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(t1x, t1y); ctx.lineTo(t2x, t2y); ctx.stroke();
        // The nocked arrow.
        ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(24, 0); ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
    };

    const drawEnemy = (e) => {
        const t = world.time;
        const bob = Math.sin(t * 5 + (e.wob || 0)) * 1.5;
        const x = e.x, y = e.y + (e.boss ? 0 : bob);
        const hurt = e.hitFlash > 0;
        if (e.boss) {
            const r = e.r;
            const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.2);
            glow.addColorStop(0, e.tel > 0 ? 'rgba(255,120,90,0.5)' : 'rgba(200,50,40,0.28)');
            glow.addColorStop(1, 'rgba(120,20,20,0)');
            ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, TAU); ctx.fill();
            ctx.fillStyle = hurt ? '#e2604f' : '#a82b24';
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
                const a = (i / 10) * TAU + t * 0.4;
                const rr = i % 2 === 0 ? r * 1.25 : r * 0.78;
                ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
            }
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#2a0708';
            ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, TAU); ctx.fill();
            ctx.fillStyle = '#ff7a4a';
            ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.12, 2.6, 0, TAU); ctx.arc(x + r * 0.3, y - r * 0.12, 2.6, 0, TAU); ctx.fill();
            // Head count: Trishira has three.
            if (e.kind === 'trishira') {
                for (const dx of [-r * 0.55, r * 0.55]) {
                    ctx.fillStyle = '#7d1d18';
                    ctx.beginPath(); ctx.arc(x + dx, y - r * 0.55, r * 0.42, 0, TAU); ctx.fill();
                }
            }
        } else {
            const r = e.r;
            const ang = Math.atan2(world.player.y - y, world.player.x - x);
            ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
            ctx.fillStyle = hurt ? '#ffd2c8' : e.kind === 'captain' ? '#b03a2e' : e.kind === 'brute' ? RED_DARK : RED;
            ctx.beginPath();
            if (e.kind === 'brute') {
                ctx.moveTo(r * 1.15, 0);
                ctx.lineTo(0, r); ctx.lineTo(-r, r * 0.7);
                ctx.lineTo(-r * 0.8, 0); ctx.lineTo(-r, -r * 0.7);
                ctx.lineTo(0, -r); ctx.closePath();
            } else {
                ctx.moveTo(r * 1.25, 0); ctx.lineTo(0, r * 0.85);
                ctx.lineTo(-r * 0.9, 0); ctx.lineTo(0, -r * 0.85);
                ctx.closePath();
            }
            ctx.fill();
            ctx.fillStyle = '#ff6b4a';
            ctx.beginPath();
            ctx.arc(r * 0.35, -r * 0.3, 1.5, 0, TAU);
            ctx.arc(r * 0.35, r * 0.3, 1.5, 0, TAU);
            ctx.fill();
            if (e.kind === 'captain') {
                ctx.strokeStyle = 'rgba(255,224,170,0.9)'; ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.arc(0, 0, r * 1.35, 0, TAU); ctx.stroke();
            }
            if (e.kind === 'archer') {
                ctx.strokeStyle = 'rgba(255,140,90,0.85)'; ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.arc(r * 0.6, 0, r * 0.7, -1, 1); ctx.stroke();
            }
            ctx.restore();
        }
    };

    const drawHud = () => {
        const p = world.player;
        const w = cw;
        // Kills
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillStyle = GOLD_HI;
        ctx.font = '700 26px Georgia, "Times New Roman", serif';
        const kt = world.kills.toLocaleString('en-IN');
        ctx.fillText(kt, 14, 12);
        const kw = ctx.measureText(kt).width;
        ctx.fillStyle = 'rgba(239,230,214,0.45)';
        ctx.font = '400 13px -apple-system, "Helvetica Neue", Arial, sans-serif';
        ctx.fillText(' / 14,000', 14 + kw, 22);
        ctx.fillStyle = 'rgba(239,230,214,0.62)';
        ctx.font = '600 10px -apple-system, "Helvetica Neue", Arial, sans-serif';
        ctx.fillText(phaseLabel(world).toUpperCase(), 14, 44);

        // Health bar
        const bw = Math.min(150, w - 130), bx = 14, by = 60;
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(bx, by, bw, 6);
        const frac = Math.max(0, p.hp / p.maxHp);
        ctx.fillStyle = frac > 0.5 ? '#e8c86a' : frac > 0.25 ? '#e0913a' : '#d8453a';
        ctx.fillRect(bx, by, bw * frac, 6);
        // Lives
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(bx + bw + 14 + i * 13, by + 3, 3.6, 0, TAU);
            ctx.fillStyle = i < p.lives ? GOLD : 'rgba(255,255,255,0.16)';
            ctx.fill();
        }
        // Pause and sound, top right.
        ctx.fillStyle = 'rgba(239,230,214,0.45)';
        ctx.fillRect(w - 108, 13, 3, 12);
        ctx.fillRect(w - 102, 13, 3, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.font = '11px -apple-system, Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(muted ? 'sound off' : 'sound on', w - 12, 14);

        // Progress rail
        const railY = by + 14, railW = w - 28;
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.fillRect(14, railY, railW, 2);
        ctx.fillStyle = 'rgba(242,193,78,0.75)';
        ctx.fillRect(14, railY, railW * (world.kills / TOTAL), 2);

        // Power buttons
        const btns = powerButtons();
        for (let i = 0; i < btns.length; i++) {
            const b = btns[i];
            const ready = world.cooldowns[i] <= 0;
            ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU);
            ctx.fillStyle = ready ? 'rgba(242,193,78,0.16)' : 'rgba(255,255,255,0.05)';
            ctx.fill();
            ctx.lineWidth = 1.6;
            ctx.strokeStyle = ready ? 'rgba(255,233,168,0.9)' : 'rgba(255,255,255,0.18)';
            ctx.stroke();
            if (!ready) {
                const fracCd = 1 - world.cooldowns[i] / POWERS[i].cd;
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r - 1, -Math.PI / 2, -Math.PI / 2 + TAU * fracCd);
                ctx.strokeStyle = 'rgba(242,193,78,0.5)'; ctx.lineWidth = 3; ctx.stroke();
            }
            ctx.fillStyle = ready ? GOLD_HI : 'rgba(239,230,214,0.4)';
            ctx.font = '700 14px Georgia, serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(['I', 'II', 'III'][i], b.x, b.y - 3);
            ctx.font = '600 6.5px -apple-system, Arial, sans-serif';
            ctx.fillStyle = ready ? 'rgba(255,233,168,0.7)' : 'rgba(239,230,214,0.35)';
            ctx.fillText(['AGNI', 'VAYU', 'VARUNA'][i], b.x, b.y + 8);
        }

        // Stick
        if (stick) {
            ctx.beginPath(); ctx.arc(stick.bx, stick.by, 34, 0, TAU);
            ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.5; ctx.stroke();
            const dx = stick.x - stick.bx, dy = stick.y - stick.by;
            const d = Math.hypot(dx, dy) || 1, cl = Math.min(d, 34);
            ctx.beginPath(); ctx.arc(stick.bx + (dx / d) * cl, stick.by + (dy / d) * cl, 13, 0, TAU);
            ctx.fillStyle = 'rgba(242,193,78,0.35)'; ctx.fill();
        }

        if (hintLife > 0) {
            ctx.globalAlpha = Math.min(1, hintLife);
            ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
            ctx.fillStyle = 'rgba(239,230,214,0.55)';
            ctx.font = '600 10px -apple-system, Arial, sans-serif';
            ctx.fillText(touchLike ? 'drag anywhere to move' : 'WASD or arrows to move, mouse to aim', w / 2, ch * 0.44);
            ctx.globalAlpha = 1;
        }
    };

    // Buttons shrink with the arena so a 300px phone keeps a playfield.
    const powerButtons = () => {
        const r = Math.max(16, Math.min(23, cw * 0.058));
        const gap = r * 2 + 10;
        const baseY = ch - r - 16;
        const right = cw - r - 14;
        return [
            { x: right, y: baseY, r },
            { x: right - gap, y: baseY - 5, r },
            { x: right - gap * 2, y: baseY, r }
        ];
    };

    // Each gap is the distance from the line above, so the block stays tight on any height.
    const centerText = (lines, y0) => {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        let y = y0;
        lines.forEach((line, i) => {
            if (i > 0) y += line.gap;
            ctx.font = line.font;
            ctx.fillStyle = line.color;
            ctx.fillText(line.text, cw / 2, y);
        });
    };

    const drawOverlay = () => {
        const s = world.state;
        if (s === 'playing') return;
        ctx.fillStyle = 'rgba(6,8,12,0.74)';
        ctx.fillRect(0, 0, cw, ch);
        const sans = '-apple-system, "Helvetica Neue", Arial, sans-serif';
        if (s === 'ready') {
            centerText([
                { text: 'JANASTHANA', font: '700 30px Georgia, serif', color: GOLD_HI, gap: 0 },
                { text: 'Aranya Kanda 27-31', font: `400 12px ${sans}`, color: 'rgba(239,230,214,0.62)', gap: 24 },
                { text: 'Khara emptied the garrison: fourteen', font: `400 13px ${sans}`, color: BONE, gap: 38 },
                { text: 'thousand rakshasas against one man.', font: `400 13px ${sans}`, color: BONE, gap: 19 },
                { text: touchLike ? 'Drag to move. Tap I II III for the astras.' : 'WASD or arrows. Mouse aims. 1 2 3 for the astras.', font: `600 11px ${sans}`, color: 'rgba(239,230,214,0.78)', gap: 34 },
                { text: touchLike ? 'TAP TO FIGHT' : 'CLICK OR PRESS ENTER', font: '700 15px Georgia, serif', color: GOLD, gap: 32 }
            ], ch * 0.30);
        } else if (s === 'paused') {
            centerText([
                { text: 'Held', font: '700 26px Georgia, serif', color: GOLD_HI, gap: 0 },
                { text: touchLike ? 'Tap to go on' : 'Press P to go on', font: `400 12px ${sans}`, color: BONE, gap: 26 }
            ], ch * 0.44);
        } else if (s === 'won') {
            centerText([
                { text: 'KHARA FALLS', font: '700 28px Georgia, serif', color: GOLD_HI, gap: 0 },
                { text: '14,000 rakshasas. One man.', font: `400 13px ${sans}`, color: BONE, gap: 28 },
                { text: `${Math.floor(world.time / 60)}m ${String(Math.floor(world.time % 60)).padStart(2, '0')}s  ·  ${world.player.lives} ${world.player.lives === 1 ? 'life' : 'lives'} left`, font: `600 12px ${sans}`, color: 'rgba(239,230,214,0.72)', gap: 22 },
                { text: touchLike ? 'TAP TO FIGHT AGAIN' : 'CLICK OR PRESS R TO FIGHT AGAIN', font: '700 13px Georgia, serif', color: GOLD, gap: 34 }
            ], ch * 0.36);
        } else if (s === 'lost') {
            centerText([
                { text: 'RAMA FALLS', font: '700 26px Georgia, serif', color: '#e88a7a', gap: 0 },
                { text: `${world.kills.toLocaleString('en-IN')} of 14,000 down`, font: `400 13px ${sans}`, color: BONE, gap: 28 },
                { text: touchLike ? 'TAP TO RISE AGAIN' : 'CLICK OR PRESS R TO RISE AGAIN', font: '700 13px Georgia, serif', color: GOLD, gap: 34 }
            ], ch * 0.40);
        }
    };

    const drawBossBar = () => {
        const b = world.enemies.find((e) => e.boss);
        if (!b) return;
        const bw = Math.min(220, cw - 90), bx = (cw - bw) / 2, by = ch - 92;
        ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.font = '700 11px Georgia, serif';
        ctx.fillStyle = 'rgba(255,214,200,0.9)';
        ctx.fillText(b.name.toUpperCase(), cw / 2, by - 5);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(bx, by, bw, 5);
        ctx.fillStyle = '#d8453a';
        ctx.fillRect(bx, by, bw * Math.max(0, b.hp / b.maxHp), 5);
    };

    const draw = () => {
        const sh = world.shake;
        ctx.save();
        if (sh > 0.2) ctx.translate(rand(-sh, sh) * 0.4, rand(-sh, sh) * 0.4);
        if (bg) ctx.drawImage(bg, 0, 0, cw, ch);
        else { ctx.fillStyle = INK; ctx.fillRect(0, 0, cw, ch); }

        // Drops
        for (const d of world.drops) {
            const yy = d.y + Math.sin(d.bob) * 3;
            ctx.beginPath(); ctx.arc(d.x, yy, d.r, 0, TAU);
            ctx.fillStyle = 'rgba(160,235,190,0.9)'; ctx.fill();
            ctx.strokeStyle = 'rgba(220,255,235,0.9)'; ctx.lineWidth = 1.4; ctx.stroke();
            ctx.fillStyle = '#0b3d2a'; ctx.font = '700 9px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('+', d.x, yy);
        }

        // Freeze wash
        if (world.freeze > 0) {
            ctx.fillStyle = `rgba(120,190,235,${0.05 + 0.05 * Math.sin(world.time * 9)})`;
            ctx.fillRect(0, 0, cw, ch);
        }

        for (const e of world.enemies) drawEnemy(e);

        // Enemy shots
        for (const s of world.shots) {
            ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU);
            ctx.fillStyle = 'rgba(255,110,80,0.9)'; ctx.fill();
            ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 1.9, 0, TAU);
            ctx.fillStyle = 'rgba(255,90,60,0.16)'; ctx.fill();
        }

        // Arrows
        ctx.lineCap = 'round';
        for (const a of world.arrows) {
            const len = 16;
            const n = Math.hypot(a.vx, a.vy) || 1;
            ctx.strokeStyle = 'rgba(255,226,150,0.95)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(a.x - (a.vx / n) * len, a.y - (a.vy / n) * len);
            ctx.stroke();
        }

        drawRama(world.player);

        // Cyclone
        if (world.tornado) {
            const t = world.tornado;
            for (let i = 0; i < 3; i++) {
                const rr = t.r * (1 - i * 0.26);
                ctx.beginPath();
                ctx.arc(t.x + Math.sin(world.time * 8 + i) * 5, t.y + Math.cos(world.time * 7 + i) * 5, rr, 0, TAU);
                ctx.strokeStyle = `rgba(190,235,225,${0.35 - i * 0.08})`;
                ctx.lineWidth = 2.5;
                ctx.stroke();
            }
        }

        // Particles
        for (const q of world.parts) {
            ctx.globalAlpha = Math.max(0, Math.min(1, q.life * 2.4));
            ctx.fillStyle = q.red ? '#e0654a' : '#ffe0a0';
            ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Pops
        for (const q of world.pops) {
            ctx.globalAlpha = Math.min(1, q.life * 2);
            ctx.fillStyle = '#ffe9a8';
            ctx.font = `700 ${q.size}px Georgia, serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(q.text, q.x, q.y);
        }
        ctx.globalAlpha = 1;

        // Banner
        if (world.bannerLife > 0 && world.state === 'playing' && !world.enemies.some((e) => e.boss)) {
            const a = Math.min(1, world.bannerLife * 1.4);
            ctx.globalAlpha = a;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 19px Georgia, serif';
            ctx.fillStyle = GOLD_HI;
            ctx.fillText(world.banner.toUpperCase(), cw / 2, ch * 0.30);
            ctx.globalAlpha = 1;
        }

        ctx.restore();

        // Hurt vignette
        if (world.flash > 0) {
            const g = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.2, cw / 2, ch / 2, ch * 0.75);
            g.addColorStop(0, 'rgba(200,40,30,0)');
            g.addColorStop(1, `rgba(200,40,30,${Math.min(0.55, world.flash)})`);
            ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
        }

        if (world.state === 'playing') { drawHud(); drawBossBar(); }
        drawOverlay();
    };

    // ---------- input ----------
    // Touch wording for anything phone-shaped, so the hint is right even where touch is not reported.
    const touchLike = (opts.touch != null) ? opts.touch : (typeof window !== 'undefined'
        && ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 640));

    const moveVec = () => {
        let mx = 0, my = 0;
        if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
        if (keys.has('d') || keys.has('arrowright')) mx += 1;
        if (keys.has('w') || keys.has('arrowup')) my -= 1;
        if (keys.has('s') || keys.has('arrowdown')) my += 1;
        if (stick) {
            const dx = stick.x - stick.bx, dy = stick.y - stick.by;
            const d = Math.hypot(dx, dy);
            if (d > 6) { mx += dx / 34; my += dy / 34; }
        }
        return { moveX: mx, moveY: my };
    };

    const toLocal = (ev) => {
        const rect = canvas.getBoundingClientRect();
        return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    };

    const hitButton = (x, y) => {
        const btns = powerButtons();
        for (let i = 0; i < btns.length; i++) {
            const b = btns[i];
            if ((x - b.x) ** 2 + (y - b.y) ** 2 < (b.r + 12) ** 2) return i;
        }
        return -1;
    };

    const onPointerDown = (ev) => {
        ev.preventDefault();
        snd.unlock();
        const { x, y } = toLocal(ev);
        pointer.type = ev.pointerType || 'mouse';
        if (world.state === 'ready' || world.state === 'won' || world.state === 'lost') {
            restart();
            // The finger or mouse that starts the fight also steers it, so the
            // first gesture is not swallowed.
            stick = { id: ev.pointerId, bx: x, by: y, x, y };
            try { canvas.setPointerCapture(ev.pointerId); } catch {}
            return;
        }
        if (world.state === 'paused') { world.state = 'playing'; return; }
        if (y < 32 && x > cw - 116 && x < cw - 88) { world.state = 'paused'; return; }
        if (y < 32 && x > cw - 74) { muted = snd.toggle(); return; }
        const bi = hitButton(x, y);
        if (bi >= 0) { if (usePowerUp(world, bi)) snd.power(bi); return; }
        stick = { id: ev.pointerId, bx: x, by: y, x, y };
        hintLife = Math.min(hintLife, 0.6);
        try { canvas.setPointerCapture(ev.pointerId); } catch {}
    };

    const onPointerMove = (ev) => {
        const { x, y } = toLocal(ev);
        if (stick && ev.pointerId === stick.id) {
            stick.x = x; stick.y = y;
            ev.preventDefault();
            return;
        }
        if ((ev.pointerType || 'mouse') === 'mouse') { pointer.x = x; pointer.y = y; pointer.active = true; }
    };

    const onPointerUp = (ev) => {
        if (stick && ev.pointerId === stick.id) {
            stick = null;
            try { canvas.releasePointerCapture(ev.pointerId); } catch {}
        }
    };

    const onKeyDown = (ev) => {
        const k = ev.key.toLowerCase();
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
        keys.add(k);
        if (k === 'enter' && world.state === 'ready') { snd.unlock(); restart(); return; }
        if (k === 'r' && (world.state === 'won' || world.state === 'lost')) { restart(); return; }
        if (k === 'p' || k === 'escape') {
            if (world.state === 'playing') world.state = 'paused';
            else if (world.state === 'paused') world.state = 'playing';
            return;
        }
        if (world.state !== 'playing') return;
        const map = { '1': 0, j: 0, '2': 1, k: 1, '3': 2, l: 2 };
        if (k in map) { const i = map[k]; if (usePowerUp(world, i)) snd.power(i); }
    };
    const onKeyUp = (ev) => keys.delete(ev.key.toLowerCase());
    const onBlur = () => { keys.clear(); stick = null; if (world.state === 'playing') world.state = 'paused'; };

    // Listen on the field around the canvas as well: a tap anywhere in the black
    // box starts and steers the game even if the canvas itself is not the target
    // (some in-app browsers route touches to the wrapper).
    const surface = canvas.parentElement || canvas;
    surface.addEventListener('pointerdown', onPointerDown, { passive: false });
    surface.addEventListener('pointermove', onPointerMove, { passive: false });
    surface.addEventListener('pointerup', onPointerUp);
    surface.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    // ---------- loop ----------
    const restart = () => {
        world = startFight(world);
        world.w = cw; world.h = ch;
        world.player.x = cw / 2; world.player.y = ch * 0.66;
        lastKills = 0;
        hintLife = 5;
        if (PHASES[0].boss) {}
    };

    const frame = (ts) => {
        if (!running) return;
        raf = requestAnimationFrame(frame);
        if (!last) last = ts;
        let dt = (ts - last) / 1000;
        last = ts;
        if (dt > 0.05) dt = 0.05;
        if (world.state === 'playing') {
            const mv = moveVec();
            const aim = pointer.active ? { aimX: pointer.x, aimY: pointer.y } : {};
            step(world, dt, { ...mv, ...aim });
            if (world.kills !== lastKills) {
                if (world.kills - lastKills >= 3) snd.kill();
                lastKills = world.kills;
            }
            if (world.player.hurt > 0 && world.player.hurt > 0.3) snd.hurt();
            for (const ev of world.events) {
                if (ev.type === 'power') snd.power(ev.index);
                if (ev.type === 'bossDown') snd.win();
            }
            world.events.length = 0;
            hintLife = Math.max(0, hintLife - dt);
        } else {
            step(world, dt, {});
        }
        if (world.state === 'won') snd.win && (world.state = 'won');
        draw();
        frames++;
    };
    raf = requestAnimationFrame(frame);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => layout()) : null;
    if (ro) ro.observe(canvas);
    layout();
    // Paint once straight away. If requestAnimationFrame is throttled or never
    // fires (a hidden tab, some in-app webviews), the field would otherwise be an
    // empty black box instead of the title screen.
    try { draw(); } catch {}

    const api = {
        get world() { return world; },
        restart,
        pause() { if (world.state === 'playing') world.state = 'paused'; },
        resume() { if (world.state === 'paused') world.state = 'playing'; },
        layout,
        destroy() {
            running = false;
            cancelAnimationFrame(raf);
            if (ro) ro.disconnect();
            surface.removeEventListener('pointerdown', onPointerDown);
            surface.removeEventListener('pointermove', onPointerMove);
            surface.removeEventListener('pointerup', onPointerUp);
            surface.removeEventListener('pointercancel', onPointerUp);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('blur', onBlur);
        },
        // Test hooks: real play uses the same step(), these only drive it faster.
        debug: {
            state: () => ({
                state: world.state, kills: world.kills, hp: world.player.hp, lives: world.player.lives,
                enemies: world.enemies.length, phase: world.phase, time: world.time,
                boss: world.enemies.some((e) => e.boss), bossHp: world.enemies.find((e) => e.boss)?.hp ?? null,
                arrows: world.stats.arrows, hits: world.stats.hits, frames
            }),
            god(on) { world.god = !!on; },
            power(i) { return usePowerUp(world, i); },
            setAim(x, y) { pointer.x = x; pointer.y = y; pointer.active = true; },
            clearAim() { pointer.active = false; },
            fastForward(seconds, dt = 1 / 60) {
                const n = Math.round(seconds / dt);
                for (let i = 0; i < n && world.state === 'playing'; i++) step(world, dt, { moveX: 0, moveY: 0 });
                return api.debug.state();
            }
        }
    };
    return api;
}
