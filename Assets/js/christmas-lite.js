// Decoración navideña de toda la web. Solo aparece en diciembre.
// Guirnalda, nieve que cae y nieve acumulada sobre los botones, que se desprende al tocarlos.
// No cambia los colores de las páginas ni recibe clics.
(() => {
    if (new Date().getMonth() !== 11) return;

    // Por página:
    //   under  elemento del que cuelga la guirnalda (sin él, del borde superior)
    //   underNarrow  lo mismo, solo en pantallas estrechas
    //   z      capa de la guirnalda          size  tamaño de las bombillas
    //   snow   cantidad de copos (1 = normal)
    //   caps   elementos que acumulan nieve   bare  sin guirnalda
    const PAGES = {
        index: { underNarrow: '.hud-top', caps: ['.version-btn', '.news-section'] },
        freeplay: { caps: ['#play', '#rail > *'] },
        storyMode: { caps: ['.play-btn', '.back-btn'] },
        encore: { caps: ['.info-panel', '.action-btn'], z: 9 },
        credits: { under: '.marquee-container.top', z: 9, caps: ['.tab-btn'] },
        credits_legacy: { caps: [] },
        soundtest: { caps: ['.action-btn'], snow: .7 },
        // Es un reproductor: poca nieve y bombillas pequeñas para no tapar los vídeos
        extras: { under: '.player-header', z: 3, size: .7, snow: .35, caps: [] },
        // Freeplays (nombre de su carpeta)
        FreeplayVsSonic: { bare: true }     // su título llega hasta el borde de arriba
    };
    // Donde haya uno de estos arriba, la guirnalda no lleva bombillas, para no taparlo
    const AVOID = '#back, .back-btn, .legacy-btn, .fullscreen-btn, #fullscreenBtn, #top > *, .version-btn, .mania-timer, .back-button, .modern-button, h1, .cascade-text, .score-text';
    const file = location.pathname.split('/').pop().replace('.html', '') || 'index';
    const folder = /\/Freeplays\/([^/]+)/.exec(location.pathname)?.[1];
    const page = { z: 2, size: folder ? .8 : 1, snow: 1, caps: [], ...PAGES[folder || file] };

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
    // Ruido fijo por posición, para que los dibujos no cambien entre fotogramas
    const noise = n => { const v = Math.sin(n * 91.7) * 43758.5453; return v - Math.floor(v); };

    let W = 0, H = 0;
    function layer(z, name) {
        const canvas = document.createElement('canvas');
        canvas.className = name;
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText = `position:fixed;left:0;top:0;margin:0;pointer-events:none;z-index:${z}`;
        document.body.append(canvas);
        return canvas;
    }
    function sizeCanvas(canvas, w, h, dpr) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return ctx;
    }
    function sprite(size, paint) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.translate(size / 2, size / 2);
        paint(ctx, size / 2);
        return canvas;
    }

    // ── Guirnalda ──
    const COLORS = [[255, 59, 48], [52, 208, 88], [255, 190, 40], [64, 140, 255], [255, 95, 196]];
    const RED = [255, 16, 16];
    const DROP = 74;                // alto del lienzo de la guirnalda
    const garland = { canvas: null, ctx: null, top: null, bulbs: [], swags: 0, span: 0, drawn: 0 };
    // Momento .exe: las luces se apagan una a una, vuelven todas en rojo y se recuperan
    let scareAt = rand(18, 35);

    const glows = new Map();
    function glow(color) {
        const key = color.join();
        if (!glows.has(key)) {
            glows.set(key, sprite(96, (c, r) => {
                const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
                g.addColorStop(0, `rgba(${key},.75)`);
                g.addColorStop(.35, `rgba(${key},.25)`);
                g.addColorStop(1, `rgba(${key},0)`);
                c.fillStyle = g;
                c.fillRect(-r, -r, r * 2, r * 2);
            }));
        }
        return glows.get(key);
    }
    const cableY = t => 3 + 4 * t * (1 - t) * 19 * page.size;
    function buildGarland() {
        garland.ctx = sizeCanvas(garland.canvas, W, DROP, Math.min(devicePixelRatio || 1, 2));
        garland.swags = Math.max(2, Math.round(W / (230 * page.size)));
        garland.span = W / garland.swags;
        garland.bulbs = [];
        for (let s = 0; s < garland.swags; s++) {
            for (const t of [.12, .37, .63, .88]) {
                const i = garland.bulbs.length;
                garland.bulbs.push({ x: (s + t) * garland.span, y: cableY(t), color: COLORS[i % COLORS.length], angle: 0, speed: 0, seed: noise(i + 1) });
            }
        }
        garland.drawn = -1;
    }
    // Brillo (0-1) y color de cada bombilla en este instante
    function bulbLight(b, i, time) {
        const pattern = Math.floor(time / 9) % 3;
        const wave = pattern === 0 ? Math.sin(time * 2.2 + i % 2 * Math.PI)      // alternas
            : pattern === 1 ? Math.sin(time * 2.6 - i * .9)                       // recorrido
            : Math.sin(time * 1.3 + b.seed * 6.3);                                // cada una a su aire
        const normal = .62 + .38 * wave;
        const t = time - scareAt, order = b.x / W;
        if (t < 0 || calm) return [normal, b.color];
        if (t < 1.8) return [t > order * 1.4 ? 0 : normal, b.color];
        if (t < 5.2) return [clamp((t - 1.8) / .5) * (.85 + .15 * Math.sin(t * 5)), RED];
        if (t < 6.6) return t - 5.2 > order ? [clamp((t - 5.2 - order) / .4) * normal, b.color] : [clamp(1 - (t - 5.2) * 3), RED];
        scareAt = time + rand(35, 70);
        return [normal, b.color];
    }
    function drawGarland(time, dt) {
        const { canvas, ctx, bulbs, swags, span } = garland;
        let top = 0;
        const under = page.under || (W < 700 && page.underNarrow);
        if (under) {
            const box = document.querySelector(under)?.getBoundingClientRect();
            top = box && box.height ? Math.round(box.bottom) : null;
        }
        if (top !== garland.top) {
            garland.top = top;
            canvas.style.display = top === null ? 'none' : '';
            canvas.style.top = (top || 0) + 'px';
        }
        if (top === null) return;

        ctx.clearRect(0, 0, W, DROP);
        // Cable trenzado: una pasada oscura y otra clara a trazos
        for (const [color, width, dash] of [['#0c2a17', 3.4, []], ['#2c7a48', 1.5, [5, 4]]]) {
            ctx.beginPath();
            for (let s = 0; s < swags; s++) {
                for (let n = 0; n <= 12; n++) ctx.lineTo((s + n / 12) * span, cableY(n / 12));
            }
            ctx.strokeStyle = color;
            ctx.lineWidth = width * page.size;
            ctx.setLineDash(dash);
            ctx.stroke();
        }
        ctx.setLineDash([]);

        bulbs.forEach((b, i) => {
            if (b.hidden) return;
            b.speed += (-46 * b.angle - 1.6 * b.speed + Math.sin(time * .9 + b.x / 160) * .9) * dt;
            b.angle = clamp(b.angle + b.speed * dt, -1, 1);
            const [light, color] = bulbLight(b, i, time), [r, g, bl] = color;
            const mix = (from, to) => Math.round(from + (to - from) * light);
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(b.angle);
            ctx.scale(page.size, page.size);
            // Casquillo
            ctx.fillStyle = '#143a22';
            ctx.fillRect(-3.5, -1, 7, 6);
            ctx.fillStyle = '#3d9159';
            ctx.fillRect(-3.5, 1, 7, 1.2);
            // Bombilla en forma de llama
            ctx.beginPath();
            ctx.moveTo(-3.5, 5);
            ctx.bezierCurveTo(-8, 10, -5.5, 17, 0, 22);
            ctx.bezierCurveTo(5.5, 17, 8, 10, 3.5, 5);
            ctx.closePath();
            ctx.fillStyle = `rgb(${mix(r * .3, r)},${mix(g * .3, g)},${mix(bl * .3, bl)})`;
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,.45)';
            ctx.lineWidth = 1;
            ctx.stroke();
            if (light > .02) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = light;
                ctx.drawImage(glow(color), -30, -18, 60, 60);
                ctx.globalCompositeOperation = 'source-over';
            }
            // Reflejo
            ctx.globalAlpha = .3 + .6 * light;
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.ellipse(-2, 10, 1.3, 3, .25, 0, 7);
            ctx.fill();
            ctx.restore();
        });
    }
    function clearBulbs() {
        const boxes = [...document.querySelectorAll(AVOID)].map(el => el.getBoundingClientRect())
            .filter(box => box.width && box.top < garland.top + 46 * page.size && box.bottom > garland.top);
        for (const b of garland.bulbs) b.hidden = boxes.some(box => b.x > box.left - 10 && b.x < box.right + 10);
    }
    // El ratón empuja las bombillas que roza
    function pushBulbs(e) {
        const y = e.clientY - (garland.top || 0);
        if (!garland.canvas || garland.top === null || y < 0 || y > 60) return;
        for (const b of garland.bulbs) {
            if (Math.abs(b.x - e.clientX) < 18) b.speed = clamp(b.speed - e.movementX * .35, -7, 7);
        }
    }

    // ── Nieve que cae ──
    const snow = { canvas: null, ctx: null, flakes: [] };
    // El borde azulado los hace visibles también sobre fondos claros
    const DOT = sprite(24, (c, r) => {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, '#fff');
        g.addColorStop(.55, 'rgba(255,255,255,.95)');
        g.addColorStop(.75, 'rgba(120,160,215,.45)');
        g.addColorStop(1, 'rgba(120,160,215,0)');
        c.fillStyle = g;
        c.fillRect(-r, -r, r * 2, r * 2);
    });
    const CRYSTALS = [[.45, .75], [.6], [.35, .55, .8]].map(branches => sprite(56, (c, r) => {
        for (const [color, width] of [['rgba(90,130,190,.55)', 6], ['#fff', 3]]) {
            c.strokeStyle = color;
            c.lineWidth = width;
            c.lineCap = 'round';
            for (let arm = 0; arm < 6; arm++) {
                c.beginPath();
                c.moveTo(0, 0);
                c.lineTo(0, -r + 4);
                for (const at of branches) {
                    const y = -at * (r - 4);
                    c.moveTo(-7, y - 6);
                    c.lineTo(0, y);
                    c.lineTo(7, y - 6);
                }
                c.stroke();
                c.rotate(Math.PI / 3);
            }
        }
    }));
    function newFlake(y) {
        const depth = rand(.3, 1), crystal = depth > .6 && Math.random() < .35;
        return {
            x: rand(0, W), y, depth,
            img: crystal ? CRYSTALS[Math.floor(rand(0, 3))] : DOT,
            size: crystal ? rand(12, 20) * depth : rand(4, 9) * depth,
            sway: rand(8, 26), phase: rand(0, 7), turn: rand(-.8, .8), alpha: rand(.55, 1) * depth
        };
    }
    function drawSnow(time, dt) {
        const { ctx, flakes } = snow;
        ctx.clearRect(0, 0, W, H);
        const wind = Math.sin(time * .13) * 16 + Math.sin(time * .41) * 9;
        flakes.forEach((f, i) => {
            f.y += (22 + 44 * f.depth) * dt;
            f.x += (wind * f.depth + Math.cos(time * .8 + f.phase) * f.sway * .6) * dt;
            if (f.y > H + 20) f = flakes[i] = newFlake(-20);
            if (f.x < -20) f.x += W + 40;
            else if (f.x > W + 20) f.x -= W + 40;
            ctx.globalAlpha = f.alpha;
            if (f.img === DOT) return ctx.drawImage(DOT, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
            const a = time * f.turn + f.phase, s = f.size / 56;
            ctx.save();
            ctx.translate(f.x, f.y);
            ctx.rotate(a);
            ctx.scale(s, s);
            ctx.drawImage(f.img, -28, -28);
            ctx.restore();
        });
        ctx.globalAlpha = 1;
    }

    // ── Nieve acumulada ──
    const HEAD = 16;                // sitio por encima del elemento
    const FULL = 45;                // segundos que tarda en acumularse del todo
    const caps = new Map();
    const clumps = [];
    let clumpCanvas = null, clumpCtx = null;

    class Cap {
        constructor(el) {
            this.el = el;
            this.grown = rand(.7, 1);
            this.seed = rand(0, 999);
            this.width = 0;
            this.step = -1;
            this.canvas = layer(60, 'snow-cap');
            this.canvas.style.display = 'none';
            this.drop = () => this.shake();
            el.addEventListener('pointerenter', this.drop);
            el.addEventListener('pointerdown', this.drop);
        }
        // Solo se dibuja si el borde superior del elemento está a la vista y nada lo tapa
        check() {
            const box = this.el.getBoundingClientRect();
            this.visible = box.width > 44 && box.height > 16 && box.top > 4 && box.top < H - 4 && [.2, .5, .8].some(t => {
                const x = box.left + box.width * t;
                const hit = x > 0 && x < W && document.elementFromPoint(x, box.top + 4);
                return hit && this.el.contains(hit);
            });
        }
        shake() {
            if (this.grown < .2 || !this.visible || calm) return;
            const box = this.el.getBoundingClientRect();
            const count = clamp(Math.round(box.width / 9), 6, 46);
            for (let i = 0; i < count; i++) {
                clumps.push({
                    x: box.left + (i + Math.random()) / count * box.width, y: box.top - rand(0, 6) * this.grown,
                    vx: rand(-45, 45), vy: rand(-70, 10), r: rand(1.5, 5) * this.grown, life: rand(.7, 1.2)
                });
            }
            this.grown = 0;
        }
        update(dt) {
            this.grown = Math.min(1, this.grown + dt / FULL);
            this.canvas.style.display = this.visible && this.grown > .03 ? '' : 'none';
            if (!this.visible) return;
            const box = this.el.getBoundingClientRect();
            this.canvas.style.transform = `translate(${box.left - 4}px, ${box.top - HEAD}px)`;
            const step = Math.floor(this.grown * 24);
            if (Math.abs(box.width - this.width) < 1 && step === this.step) return;
            this.width = box.width;
            this.step = step;
            this.paint(box);
        }
        paint({ width, height }) {
            const ctx = sizeCanvas(this.canvas, width + 8, HEAD + 14, Math.min(devicePixelRatio || 1, 2));
            const radius = Math.min(parseFloat(getComputedStyle(this.el).borderTopLeftRadius) || 0, height / 2);
            const from = 4 + radius * .45 - 3, to = 4 + width - radius * .45 + 3, wide = to - from;
            const tall = clamp(height * .2, 5, 12) * this.grown;
            const steps = Math.max(8, Math.round(wide / 7));
            // Ruido suave: montículos grandes más un poco de detalle
            const lump = (x, scale) => {
                const n = x / scale + this.seed, i = Math.floor(n), t = n - i, s = t * t * (3 - 2 * t);
                return noise(i) * (1 - s) + noise(i + 1) * s;
            };
            const points = [];
            for (let i = 0; i <= steps; i++) {
                const t = i / steps, x = from + wide * t;
                const edge = Math.min(1, Math.sqrt(Math.min(t, 1 - t) * wide / 12));
                points.push([x, HEAD - tall * edge * (.55 + .45 * lump(x, 34)) + 1, HEAD + 1.5 + (2 + tall * .55 * lump(x + 500, 13)) * edge * this.grown]);
            }
            const trace = () => {
                ctx.beginPath();
                ctx.moveTo(from, HEAD + 1);
                const smooth = list => list.forEach(([x, y], i) => {
                    const [nx, ny] = list[i + 1] || [x, y];
                    ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
                });
                smooth(points.map(p => [p[0], p[1]]));
                smooth(points.map(p => [p[0], p[2]]).reverse());
                ctx.closePath();
            };
            const shade = ctx.createLinearGradient(0, HEAD - tall, 0, HEAD + 8);
            shade.addColorStop(0, '#fff');
            shade.addColorStop(.6, '#f1f7ff');
            shade.addColorStop(1, '#b9d2ee');
            ctx.shadowColor = 'rgba(0,0,0,.4)';
            ctx.shadowBlur = 3;
            ctx.shadowOffsetY = 1.5;
            ctx.fillStyle = shade;
            trace();
            ctx.fill();
        }
        remove() {
            this.el.removeEventListener('pointerenter', this.drop);
            this.el.removeEventListener('pointerdown', this.drop);
            this.canvas.remove();
        }
    }
    function findCaps() {
        const found = page.caps.length ? [...document.querySelectorAll(page.caps.join())].slice(0, 12) : [];
        for (const [el, cap] of caps) {
            if (!found.includes(el)) {
                cap.remove();
                caps.delete(el);
            }
        }
        for (const el of found) if (!caps.has(el)) caps.set(el, new Cap(el));
    }
    function drawClumps(dt) {
        if (!clumps.length) {
            clumpCanvas?.remove();
            clumpCanvas = null;
            return;
        }
        if (!clumpCanvas) {
            clumpCanvas = layer(61, 'snow-clumps');
            clumpCtx = sizeCanvas(clumpCanvas, W, H, 1);
        }
        clumpCtx.clearRect(0, 0, W, H);
        for (let i = clumps.length - 1; i >= 0; i--) {
            const c = clumps[i];
            c.vy += 620 * dt;
            c.x += c.vx * dt;
            c.y += c.vy * dt;
            c.life -= dt;
            if (c.life <= 0) { clumps.splice(i, 1); continue; }
            clumpCtx.globalAlpha = clamp(c.life * 2.5);
            const size = c.r * 2.8;
            clumpCtx.drawImage(DOT, c.x - size / 2, c.y - size / 2, size, size);
        }
    }

    // ── Bucle ──
    let time = 0, last = 0, garlandDt = 0, nextCheck = 0;
    function resize() {
        W = innerWidth;
        H = innerHeight;
        if (garland.canvas) buildGarland();
        if (snow.canvas) {
            snow.ctx = sizeCanvas(snow.canvas, W, H, Math.min(devicePixelRatio || 1, 1.5));
            const count = Math.round(clamp(W * H / 13000, 28, 95) * page.snow);
            snow.flakes = Array.from({ length: count }, () => newFlake(rand(-20, H)));
        }
        if (clumpCanvas) clumpCtx = sizeCanvas(clumpCanvas, W, H, 1);
    }
    function frame(now) {
        const dt = Math.min((now - last) / 1000, .1);
        last = now;
        time += dt;
        garlandDt += dt;
        if (garland.canvas && garlandDt > 1 / 32) {       // a la guirnalda le bastan 30 imágenes por segundo
            drawGarland(time, garlandDt);
            garlandDt = 0;
        }
        if (snow.canvas) drawSnow(time, dt);
        if (time >= nextCheck) {
            nextCheck = time + .25;
            findCaps();
            clearBulbs();
            caps.forEach(c => c.check());
        }
        caps.forEach(c => c.update(dt));
        drawClumps(dt);
        requestAnimationFrame(frame);
    }
    function start() {
        if (!page.bare) garland.canvas = layer(page.z, 'christmas-lights');
        // El minijuego del menú tira abajo toda la página salvo lo que lleve esta clase
        if (!calm) snow.canvas = layer(1, 'snowflake');
        resize();
        addEventListener('resize', resize);
        if (!calm) addEventListener('pointermove', pushBulbs, { passive: true });
        // Con la pestaña oculta el navegador detiene requestAnimationFrame y con él todo esto
        requestAnimationFrame(t => { last = t; frame(t); });
    }
    if (document.body) start();
    else addEventListener('DOMContentLoaded', start);
})();
