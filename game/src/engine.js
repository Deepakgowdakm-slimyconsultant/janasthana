// Janasthana: the fight engine. No DOM, no canvas. Pure state plus a step().
// Aranya Kanda 27-31: Khara empties the garrison, 14,000 rakshasas, and Rama fights alone.

export const TOTAL = 14000;

// The order is Valmiki's: the ordinary host first, then Dushana with his thousands,
// then the twelve captains, then Trishira, and Khara last, held back by rank.
export const PHASES = [
    { name: 'The vanguard', quota: 1500, rate: 22, mix: ['grunt'], boss: null },
    { name: "Khara's horde", quota: 1500, rate: 27, mix: ['grunt', 'brute'], boss: null },
    { name: 'Dushana', quota: 1200, rate: 31, mix: ['grunt', 'brute', 'archer'], boss: 'dushana' },
    { name: 'The twelve captains', quota: 12, rate: 3.5, mix: ['captain'], boss: null },
    { name: 'Trishira', quota: 1200, rate: 35, mix: ['grunt', 'brute', 'archer'], boss: 'trishira' },
    { name: 'Khara', quota: 740, rate: 42, mix: ['grunt', 'brute', 'archer'], boss: 'khara' }
];

const BOSS = {
    dushana: { r: 22, hp: 70, speed: 52, kills: 1500, name: 'Dushana' },
    trishira: { r: 23, hp: 90, speed: 58, kills: 2000, name: 'Trishira' },
    khara: { r: 27, hp: 240, speed: 46, kills: 4000, name: 'Khara' }
};

export const POWERS = [
    { key: 'Agneyastra', cd: 9, hint: 'fire ring' },
    { key: 'Vayavyastra', cd: 14, hint: 'cyclone' },
    { key: 'Varunastra', cd: 20, hint: 'shatter all' }
];

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function createWorld(width, height, opts = {}) {
    const w = {
        w: width, h: height,
        state: 'ready', // ready | playing | paused | won | lost
        time: 0,
        player: {
            x: width / 2, y: height * 0.66, r: 11,
            hp: 100, maxHp: 100, lives: 3,
            invuln: 0, fireCd: 0, aimX: 0, aimY: -1, faceX: 0, faceY: -1,
            speed: 168, hurt: 0, heal: 0
        },
        enemies: [], arrows: [], shots: [], parts: [], pops: [], drops: [],
        kills: 0, phase: 0, phaseSpawned: 0, spawnAcc: 0, gap: 0,
        boss: null, bossIntro: 0, banner: '', bannerLife: 0,
        cooldowns: [0, 0, 0], flash: 0, shake: 0,
        freeze: 0, tornado: null,
        maxAlive: opts.maxAlive || 170,
        stats: { arrows: 0, hits: 0, powerKills: 0 },
        god: false,
        events: [] // one-frame visual events the renderer drains
    };
    w.banner = PHASES[0].name;
    w.bannerLife = 2.2;
    return w;
}

export function startFight(w) {
    const fresh = createWorld(w.w, w.h, { maxAlive: w.maxAlive });
    Object.assign(w, fresh);
    w.state = 'playing';
    w.banner = PHASES[0].name;
    w.bannerLife = 2.2;
    if (PHASES[0].boss) spawnBoss(w);
    return w;
}

function spawnBoss(w) {
    const spec = BOSS[PHASES[w.phase].boss];
    if (!spec) return;
    const b = {
        boss: true, kind: PHASES[w.phase].boss, name: spec.name,
        x: w.w / 2, y: Math.max(74, w.h * 0.2), r: spec.r, hp: spec.hp, maxHp: spec.hp,
        speed: spec.speed, kills: spec.kills,
        shootCd: 2.4, chargeCd: 5.5, charge: 0, tel: 0, hitFlash: 0, vx: 0, vy: 0
    };
    w.enemies.push(b);
    w.boss = b;
    w.bossIntro = 1.6;
    w.banner = spec.name;
    w.bannerLife = 2.2;
}

function spawnWave(w) {
    const p = PHASES[w.phase];
    const room = w.maxAlive - w.enemies.length;
    const cap = p.mix[0] === 'captain' ? 2 : 2 + Math.floor(Math.random() * 4);
    const group = Math.max(0, Math.min(cap, p.quota - w.phaseSpawned, room));
    if (!group) return 0;
    const edge = Math.floor(Math.random() * 4);
    const t = Math.random();
    let bx, by;
    if (edge === 0) { bx = t * w.w; by = -18; }
    else if (edge === 1) { bx = w.w + 18; by = t * w.h; }
    else if (edge === 2) { bx = t * w.w; by = w.h + 18; }
    else { bx = -18; by = t * w.h; }
    const spread = rand(0, TAU);
    for (let i = 0; i < group; i++) {
        const kind = p.mix[Math.floor(Math.random() * p.mix.length)];
        const a = spread + i * 0.5;
        const rr = i * 11;
        const e = {
            boss: false, kind,
            x: bx + Math.cos(a) * rr + rand(-6, 6),
            y: by + Math.sin(a) * rr + rand(-6, 6),
            r: kind === 'captain' ? 15 : kind === 'brute' ? 13 : kind === 'archer' ? 9 : 8,
            hp: kind === 'captain' ? 12 : kind === 'brute' ? 5 : kind === 'archer' ? 2 : 1,
            kills: kind === 'captain' ? 30 : 1,
            speed: kind === 'captain' ? 58 : kind === 'brute' ? 44 : kind === 'archer' ? 52 : rand(64, 92),
            wob: rand(0, TAU), shootCd: rand(1.5, 3.5), hitFlash: 0
        };
        w.enemies.push(e);
    }
    w.phaseSpawned += group;
    return group;
}

function addKills(w, n, x, y, power) {
    w.kills = Math.min(TOTAL, w.kills + n);
    if (n >= 4) w.pops.push({ x, y, text: '+' + n, life: 0.9, size: Math.min(26, 13 + n * 0.35) });
    if (power) w.stats.powerKills += n;
    // A healing drop every 40 kills.
    if (Math.floor(w.kills / 40) !== Math.floor((w.kills - n) / 40) && w.drops.length < 3) {
        w.drops.push({ x: rand(40, w.w - 40), y: rand(60, w.h - 60), r: 8, life: 12, bob: rand(0, TAU) });
    }
}

function killEnemy(w, e, power) {
    if (e.dead) return;
    e.dead = true;
    addKills(w, e.kills || 1, e.x, e.y, power);
    const count = e.boss ? 26 : e.kind === 'brute' ? 7 : 4;
    for (let i = 0; i < count && w.parts.length < 420; i++) {
        const a = rand(0, TAU), s = rand(30, e.boss ? 210 : 130);
        w.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.25, 0.7), r: rand(1.2, e.boss ? 4 : 2.6), red: true });
    }
    if (e.boss) {
        w.shake = 18;
        w.boss = null;
        w.events.push({ type: 'bossDown', name: e.name });
    }
}

function damageBossOrKill(w, e, dmg, power) {
    if (e.boss) {
        e.hp -= dmg;
        e.hitFlash = 0.12;
        if (e.hp <= 0) killEnemy(w, e, power);
    } else killEnemy(w, e, power);
}

function hurtPlayer(w, dmg) {
    const p = w.player;
    if (p.invuln > 0 || w.god) return;
    p.hp -= dmg;
    p.invuln = 0.85;
    p.hurt = 0.35;
    w.flash = 0.5;
    w.shake = Math.max(w.shake, 7);
    if (p.hp <= 0) {
        p.lives -= 1;
        w.shake = 20;
        w.flash = 0.9;
        if (p.lives <= 0) {
            p.hp = 0;
            w.state = 'lost';
            w.banner = 'Rama falls';
            w.bannerLife = 3;
        } else {
            p.hp = p.maxHp;
            p.invuln = 2.6;
            // The fury of a fall: the ring around Rama clears.
            for (const e of w.enemies) if (!e.boss && Math.hypot(e.x - p.x, e.y - p.y) < 150) killEnemy(w, e);
            w.enemies = w.enemies.filter((e) => !e.dead);
            w.pops.push({ x: p.x, y: p.y - 30, text: 'Rama rises', life: 1.4, size: 18 });
        }
    }
}

function usePower(w, i) {
    if (w.state !== 'playing' || w.cooldowns[i] > 0) return false;
    const p = w.player;
    w.cooldowns[i] = POWERS[i].cd;
    w.events.push({ type: 'power', index: i });
    if (i === 0) {
        w.flash = Math.max(w.flash, 0.35);
        w.shake = Math.max(w.shake, 8);
        for (const e of [...w.enemies]) {
            if (Math.hypot(e.x - p.x, e.y - p.y) < 215) damageBossOrKill(w, e, 45, true);
        }
        w.enemies = w.enemies.filter((e) => !e.dead);
        for (let k = 0; k < 30 && w.parts.length < 420; k++) {
            const a = rand(0, TAU);
            w.parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * rand(120, 330), vy: Math.sin(a) * rand(120, 330), life: rand(0.3, 0.6), r: rand(1.5, 3), red: false });
        }
    } else if (i === 1) {
        const len = Math.hypot(p.aimX, p.aimY) || 1;
        w.tornado = { x: p.x, y: p.y, vx: (p.aimX / len) * 210, vy: (p.aimY / len) * 210, life: 3.4, r: 58, tick: 0 };
    } else {
        w.freeze = 3.2;
        for (const e of [...w.enemies]) {
            if (!e.boss) damageBossOrKill(w, e, 99, true);
            else damageBossOrKill(w, e, 60, true);
        }
        w.enemies = w.enemies.filter((e) => !e.dead);
    }
    return true;
}

export function step(w, dt, input) {
    if (w.state !== 'playing') {
        // Idle worlds still breathe so the title screen is alive.
        w.time += dt;
        for (const p of w.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
        w.parts = w.parts.filter((p) => p.life > 0);
        w.flash = Math.max(0, w.flash - dt * 2);
        return;
    }
    w.time += dt;
    w.flash = Math.max(0, w.flash - dt * 2.2);
    w.shake = Math.max(0, w.shake - dt * 42);
    w.freeze = Math.max(0, w.freeze - dt);
    w.bannerLife = Math.max(0, w.bannerLife - dt);
    w.bossIntro = Math.max(0, w.bossIntro - dt);
    for (let i = 0; i < 3; i++) w.cooldowns[i] = Math.max(0, w.cooldowns[i] - dt);

    const p = w.player;
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurt = Math.max(0, p.hurt - dt);
    p.heal = Math.max(0, p.heal - dt);

    // Movement
    let mx = clamp(input.moveX || 0, -1, 1), my = clamp(input.moveY || 0, -1, 1);
    const mag = Math.hypot(mx, my);
    if (mag > 1) { mx /= mag; my /= mag; }
    p.x = clamp(p.x + mx * p.speed * dt, 14, w.w - 14);
    p.y = clamp(p.y + my * p.speed * dt, 14, w.h - 14);
    if (mag > 0.15) { p.faceX = mx; p.faceY = my; }

    // Aim: the pointer when the player used one, else the nearest rakshasa.
    let ax = 0, ay = 0;
    if (input.aimX != null) { ax = input.aimX - p.x; ay = input.aimY - p.y; }
    if (!ax && !ay) {
        let best = null, bd = 1e9;
        for (const e of w.enemies) {
            const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
            if (d < bd) { bd = d; best = e; }
        }
        if (best) { ax = best.x - p.x; ay = best.y - p.y; }
        else { ax = p.faceX; ay = p.faceY; }
    }
    const alen = Math.hypot(ax, ay) || 1;
    p.aimX = ax / alen; p.aimY = ay / alen;

    // The bow fires itself; the player steers.
    p.fireCd -= dt;
    const fireEvery = 0.115;
    while (p.fireCd <= 0) {
        p.fireCd += fireEvery;
        const spread = rand(-0.05, 0.05);
        const c = Math.cos(spread), s = Math.sin(spread);
        const dx = p.aimX * c - p.aimY * s, dy = p.aimX * s + p.aimY * c;
        w.arrows.push({ x: p.x + dx * 14, y: p.y + dy * 14, vx: dx * 640, vy: dy * 640, life: 1.15, pierce: 4, hit: new Set() });
        w.stats.arrows++;
    }

    // Arrows
    for (const a of w.arrows) {
        a.x += a.vx * dt; a.y += a.vy * dt; a.life -= dt;
        if (a.x < -20 || a.x > w.w + 20 || a.y < -20 || a.y > w.h + 20) a.life = 0;
        if (a.life <= 0) continue;
        for (const e of w.enemies) {
            if (e.dead || a.hit.has(e)) continue;
            const rr = e.r + 6;
            if ((e.x - a.x) ** 2 + (e.y - a.y) ** 2 < rr * rr) {
                a.hit.add(e);
                w.stats.hits++;
                damageBossOrKill(w, e, e.boss ? 5 : 3, false);
                a.pierce -= 1;
                for (let k = 0; k < 3 && w.parts.length < 420; k++) {
                    const ang = rand(0, TAU);
                    w.parts.push({ x: a.x, y: a.y, vx: Math.cos(ang) * 70, vy: Math.sin(ang) * 70, life: 0.22, r: 1.4, red: false });
                }
                if (a.pierce <= 0) { a.life = 0; break; }
            }
        }
    }
    w.arrows = w.arrows.filter((a) => a.life > 0);
    w.enemies = w.enemies.filter((e) => !e.dead);

    // Enemies
    const frozen = w.freeze > 0;
    for (const e of w.enemies) {
        e.hitFlash = Math.max(0, e.hitFlash - dt);
        if (frozen && !e.boss) continue;
        const dx = p.x - e.x, dy = p.y - e.y;
        const d = Math.hypot(dx, dy) || 1;
        if (e.boss) {
            e.chargeCd -= dt;
            if (e.tel > 0) {
                e.tel -= dt;
                e.vx *= 0.86; e.vy *= 0.86;
                if (e.tel <= 0) { e.charge = 0.55; e.vx = (dx / d) * 430; e.vy = (dy / d) * 430; }
            } else if (e.charge > 0) {
                e.charge -= dt;
            } else {
                e.vx += ((dx / d) * e.speed - e.vx) * Math.min(1, dt * 2.2);
                e.vy += ((dy / d) * e.speed - e.vy) * Math.min(1, dt * 2.2);
                if (e.chargeCd <= 0 && d < 320) { e.tel = 0.7; e.chargeCd = rand(5.5, 7.5); }
            }
            e.x = clamp(e.x + e.vx * dt, e.r, w.w - e.r);
            e.y = clamp(e.y + e.vy * dt, e.r, w.h - e.r);
            e.shootCd -= dt;
            if (e.shootCd <= 0 && w.freeze <= 0) {
                e.shootCd = rand(2.2, 3.4);
                const shots = e.kind === 'khara' ? 5 : e.kind === 'trishira' ? 3 : 2;
                const base = Math.atan2(dy, dx);
                for (let i = 0; i < shots; i++) {
                    const a = base + (i - (shots - 1) / 2) * 0.26;
                    w.shots.push({ x: e.x, y: e.y, vx: Math.cos(a) * 165, vy: Math.sin(a) * 165, life: 4, r: 5 });
                }
            }
        } else {
            const wob = Math.sin(w.time * 2.4 + e.wob) * 0.34;
            const ca = Math.cos(wob), sa = Math.sin(wob);
            const ux = (dx / d) * ca - (dy / d) * sa, uy = (dx / d) * sa + (dy / d) * ca;
            e.x += ux * e.speed * dt;
            e.y += uy * e.speed * dt;
            if (e.kind === 'archer') {
                e.shootCd -= dt;
                if (e.shootCd <= 0 && d < 340) {
                    e.shootCd = rand(2.6, 4.2);
                    w.shots.push({ x: e.x, y: e.y, vx: (dx / d) * 150, vy: (dy / d) * 150, life: 3.4, r: 4 });
                }
            }
        }
        const rr = e.r + p.r - 2;
        if ((e.x - p.x) ** 2 + (e.y - p.y) ** 2 < rr * rr) {
            hurtPlayer(w, e.boss ? 18 : e.kind === 'brute' ? 12 : 8);
            if (!e.boss) { e.x -= (dx / d) * 16; e.y -= (dy / d) * 16; }
        }
    }

    // Enemy projectiles
    for (const s of w.shots) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
        if ((s.x - p.x) ** 2 + (s.y - p.y) ** 2 < (s.r + p.r) ** 2) { hurtPlayer(w, 9); s.life = 0; }
    }
    w.shots = w.shots.filter((s) => s.life > 0);

    // Cyclone
    if (w.tornado) {
        const t = w.tornado;
        t.x += t.vx * dt; t.y += t.vy * dt; t.life -= dt;
        if (t.x < -60 || t.x > w.w + 60 || t.y < -60 || t.y > w.h + 60) t.life = 0;
        t.tick -= dt;
        const hitAll = t.tick <= 0;
        if (hitAll) t.tick = 0.09;
        for (const e of [...w.enemies]) {
            if (Math.hypot(e.x - t.x, e.y - t.y) < t.r + e.r) {
                if (e.boss) { if (hitAll) damageBossOrKill(w, e, 2, true); }
                else killEnemy(w, e, true);
            }
        }
        w.enemies = w.enemies.filter((e) => !e.dead);
        if (t.life <= 0) w.tornado = null;
    }

    // Drops
    for (const d of w.drops) {
        d.life -= dt; d.bob += dt * 3;
        if ((d.x - p.x) ** 2 + (d.y - p.y) ** 2 < (d.r + p.r + 6) ** 2) {
            p.hp = Math.min(p.maxHp, p.hp + 15);
            p.heal = 0.5;
            d.life = 0;
            w.pops.push({ x: d.x, y: d.y, text: '+15', life: 0.8, size: 14 });
        }
    }
    w.drops = w.drops.filter((d) => d.life > 0);

    // Particles and pops
    for (const q of w.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.94; q.vy *= 0.94; q.life -= dt; }
    w.parts = w.parts.filter((q) => q.life > 0);
    for (const q of w.pops) { q.y -= 26 * dt; q.life -= dt; }
    w.pops = w.pops.filter((q) => q.life > 0);

    // Phase flow
    const phase = PHASES[w.phase];
    if (w.gap > 0) {
        w.gap -= dt;
        if (w.gap <= 0) {
            w.phase += 1;
            w.phaseSpawned = 0;
            w.spawnAcc = 0;
            const np = PHASES[w.phase];
            w.banner = np.name;
            w.bannerLife = 2.2;
            if (np.boss) spawnBoss(w);
        }
    } else {
        if (w.phaseSpawned < phase.quota) {
            w.spawnAcc += phase.rate * dt;
            while (w.spawnAcc >= 1 && w.phaseSpawned < phase.quota) {
                const made = spawnWave(w);
                if (!made) { w.spawnAcc = 0; break; }
                w.spawnAcc -= made; // the rate is rakshasas per second, not groups per second
            }
        }
        const bossUp = w.enemies.some((e) => e.boss);
        if (w.phaseSpawned >= phase.quota && w.enemies.length === 0 && !bossUp) {
            if (w.phase >= PHASES.length - 1) {
                w.kills = TOTAL;
                w.state = 'won';
                w.drops.length = 0;
                w.banner = 'Khara falls';
                w.bannerLife = 4;
            } else {
                w.gap = 1.4;
            }
        }
    }
    return w;
}

export function usePowerUp(w, i) { return usePower(w, i); }

export function powerReady(w, i) { return w.cooldowns[i] <= 0 && w.state === 'playing'; }

export function phaseLabel(w) {
    const p = PHASES[Math.min(w.phase, PHASES.length - 1)];
    return p.name;
}
