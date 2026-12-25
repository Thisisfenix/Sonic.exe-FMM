// Freeplay de Bikini Horrors: selección de versión, V1, V2, V3, DLC y secretas.
// Las posiciones, tiempos y curvas vienen de los scripts del mod original
// (VSelectionState, BaseFreeplay, FreeplayV1/V2/V3, ShopState, ChooseSongMix, StartCredits).
(() => {
    'use strict';

    const SONGS = window.BH_SONGS;
    const DIALOGUES = { ...window.BH_DIALOGUES, ...window.BH_SHOP_DIALOGUES };
    const PHANES = window.BH_PHANES;
    const JUANJOSE = window.BH_JUANJOSE;
    const $ = id => document.getElementById(id);
    const img = name => `Assets/Images/${name}.webp`;
    const rand = (a, b) => a + Math.random() * (b - a);
    const key = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;

    // localStorage puede estar bloqueado (modo privado): el menú funciona igual
    const store = {
        get(k) { try { return localStorage.getItem('bh_' + k); } catch { return null; } },
        set(k, v) { try { localStorage.setItem('bh_' + k, v); } catch { /* sin guardado */ } }
    };

    // ── Tweens ───────────────────────────────────────────────────────────
    const ease = {
        linear: t => t,
        quadIn: t => t * t,
        backIn: t => t * t * (2.70158 * t - 1.70158),
        quartOut: t => 1 - Math.pow(1 - t, 4),
        elasticOut: t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t - .1) * 2 * Math.PI / .4) + 1,
        quadOut: t => t * (2 - t),
        quadInOut: t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t),
        expoIn: t => t <= 0 ? 0 : Math.pow(2, 10 * (t - 1)),
        expoOut: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
        bounceOut(t) {
            if (t < 1 / 2.75) return 7.5625 * t * t;
            if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + .75;
            if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + .9375;
            return 7.5625 * (t -= 2.625 / 2.75) * t + .984375;
        }
    };
    const tweens = new Map();
    // Un tween nuevo con el mismo nombre sustituye al anterior
    function tween(name, from, to, dur, fn, curve = ease.linear, delay = 0) {
        return new Promise(done => {
            tweens.set(name, { from, to, dur, fn, curve, t: -delay, done });
            if (!delay) fn(from);
        });
    }
    const wait = (name, s) => tween(name, 0, 1, s, () => {});
    const cancel = (...names) => names.forEach(n => tweens.delete(n));
    function updateTweens(dt) {
        for (const [name, w] of [...tweens]) {
            if (tweens.get(name) !== w) continue;
            w.t += dt;
            if (w.t < 0) continue;
            const p = w.dur ? Math.min(w.t / w.dur, 1) : 1;
            w.fn(w.from + (w.to - w.from) * w.curve(p));
            if (p >= 1) {
                if (tweens.get(name) === w) tweens.delete(name);
                w.done();
            }
        }
    }

    // ── Audio ────────────────────────────────────────────────────────────
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const actx = AudioCtx ? new AudioCtx() : null;
    const buffers = {};
    if (actx) {
        ['chains1', 'chains2', 'chains3', 'chains4', 'splat', 'freeplay_select', 'bubbles', 'sp0', 'sp1', 'sp2', 'sp3',
            'juanjose_0', 'juanjose_1', 'juanjose_2', 'juanjose_3', 'shop_scroll', 'engine_start', 'engine_vroom', 'cam_flash',
            'car_bounce1', 'car_bounce2', 'car_bounce3', 'car_bounce4', 'car_bounce5'].forEach(async n => {
            try {
                const data = await (await fetch(`Assets/Sounds/${n}.ogg`)).arrayBuffer();
                buffers[n] = await actx.decodeAudioData(data);
            } catch { /* formato no soportado: sigue sin ese efecto */ }
        });
    }
    // fadeOut: segundos hasta apagarse; con loop se repite mientras tanto
    function sfx(name, volume = 1, pitch = 1, fadeOut = 0, loop = false) {
        if (!actx || !buffers[name]) return null;
        const src = actx.createBufferSource();
        const gain = actx.createGain();
        src.buffer = buffers[name];
        src.playbackRate.value = pitch;
        gain.gain.value = volume;
        src.connect(gain).connect(actx.destination);
        src.loop = loop;
        src.start();
        if (fadeOut) {
            gain.gain.linearRampToValueAtTime(0, actx.currentTime + fadeOut);
            src.stop(actx.currentTime + fadeOut);
        }
        return src;
    }

    const music = new Audio();
    const unheardMusic = new Audio();
    let musicOn = false;
    function playMusic(path, loop = true) {
        musicOn = true;
        music.loop = loop;
        music.muted = false;
        if (!music.src.endsWith(path)) music.src = path;
        music.currentTime = 0;
        music.play().catch(() => {});
    }
    function stopMusic() {
        musicOn = false;
        music.pause();
        unheardMusic.pause();
    }
    // Los navegadores bloquean el audio hasta el primer gesto
    function unlockAudio() {
        if (actx && actx.state === 'suspended') actx.resume();
        if (musicOn && music.paused && !music.ended) music.play().catch(() => {});
    }
    addEventListener('pointerdown', unlockAudio);
    addEventListener('keydown', unlockAudio);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            music.pause();
            unheardMusic.pause();
        } else {
            unlockAudio();
            if (scene === 'freeplay' && special === 'unheard') unheardMusic.play().catch(() => {});
        }
    });

    // ── Escalado del lienzo ──────────────────────────────────────────────
    const stage = $('stage');
    let scene = 'select';
    let version = null;
    // En vertical (móvil) se encuadra solo la zona útil de cada escena:
    // x = [centro, ancho] y y = [arriba, abajo] del dibujo que se puede enseñar
    function portraitView() {
        if (mixOpen()) return { x: [630, 800], y: [-190, 683] };
        if (scene === 'select') return { x: [635, 1000], y: [20, 1060] };
        if (scene === 'soonScreen') return { x: [640, 640], y: [180, 540] };
        if (scene !== 'freeplay') return { x: [640, 1280], y: [0, 720] };
        if (entering) return { x: [640, 900], y: [0, 720] };
        return { x: talking ? [1000, 560] : look.focus, y: look.span };
    }
    function layout(pan) {
        const vw = innerWidth, vh = innerHeight, tall = vw < vh;
        const { x: [center, width], y: [top, bottom] } = tall ? portraitView() : { x: [640, 1280], y: [0, 720] };
        const scale = Math.min(vw / width, tall ? Infinity : vh / 720, vh / Math.min(bottom - top, 720));
        const x = vw / 2 - center * scale;
        const spare = vh - (bottom - top) * scale;
        // Si sobra alto se centra; si falta, se ve centrado el cartel sin salirse del dibujo
        const y = spare >= 0 ? spare / 2 - top * scale
            : Math.min(-top * scale, Math.max(vh - bottom * scale, vh / 2 - 330 * scale));
        stage.classList.toggle('pan', !!pan);
        stage.classList.toggle('tall', tall);
        stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
        // «Volver» siempre en la esquina de la pantalla y con tamaño de dedo
        const back = $('back');
        back.style.right = Math.max(0, (x + 1280 * scale - vw) / scale) + 6 + 'px';
        back.style.top = (tall ? (16 - y) / scale : 6) + 'px';
        back.style.scale = Math.max(1, .8 / scale);
    }
    addEventListener('resize', () => layout());

    // ── Transición diagonal (customTransitions) ──────────────────────────
    const wipe = $('wipe');
    let busy = false;
    // Con .6 del recorrido la máscara ya tapa toda la pantalla; a 1 s el recorrido completo
    const COVERED = .6;
    const setWipe = p => {
        wipe.style.transform = `translate(${1280 - 3280 * p}px, ${720 - 2720 * p}px) rotate(-45deg)`;
    };
    async function transition(change) {
        if (busy) return;
        busy = true;
        wipe.style.visibility = 'visible';
        await tween('wipe', 0, COVERED, COVERED, setWipe);
        await change();
        layout();
        busy = false;
        await tween('wipe', COVERED, 0, COVERED, setWipe);
        if (!busy) wipe.style.visibility = 'hidden';
    }

    const loaded = new Map();
    function preload(src) {
        if (!loaded.has(src)) {
            const i = new Image();
            i.src = src;
            loaded.set(src, i.decode().then(() => i, () => i));
        }
        return loaded.get(src);
    }

    function show(name) {
        scene = name;
        for (const s of ['select', 'freeplay', 'credits', 'soonScreen']) $(s).hidden = s !== name;
        $('mixes').hidden = true;
        $('back').hidden = name === 'credits' || name === 'soonScreen';
    }

    // ── Selección de versión ─────────────────────────────────────────────
    const vs = [...document.querySelectorAll('.vs')].map((el, i) => {
        // De izquierda a derecha: secretas, V1, V2, V3 y DLC
        const [left, top] = [[4, 574], [142, 57.5], [594, 57.5], [702, 57.5], [1130, 574]][i];
        el.style.left = left + 'px';
        el.style.top = top + 'px';
        el.addEventListener('pointerenter', () => { curVersion = i; });
        el.addEventListener('focus', () => { curVersion = i; });
        el.addEventListener('click', () => openVersion(el.dataset.v));
        return { el, scale: .9, alpha: .6 };
    });
    let curVersion = 1;
    function updateSelect(dt) {
        const k = Math.min(dt * 8, 1);
        vs.forEach((s, i) => {
            const on = i === curVersion;
            s.el.classList.toggle('on', on);
            s.scale += ((on ? .95 : .9) - s.scale) * k;
            s.alpha += ((on ? 1 : s.el.classList.contains('corner') ? .85 : .6) - s.alpha) * k;
            s.el.style.transform = `scale(${s.scale})`;
            s.el.style.opacity = s.alpha;
        });
    }
    function openSelect() {
        return transition(() => {
            leaveFreeplay();
            history.replaceState(null, '', location.pathname);
            show('select');
            playMusic('Assets/Music/freakyMenu.ogg');
        });
    }

    // ── Freeplay ─────────────────────────────────────────────────────────
    const el = {};
    for (const id of ['world', 'whiteBg', 'fade', 'bg', 'boat', 'eye', 'sign', 'border', 'cover', 'coverImg', 'title', 'titleText', 'soon', 'splat', 'phanes', 'rewatch', 'dialogue', 'dialogueText', 'keeper', 'keeperImg', 'bundle', 'money', 'flash']) el[id] = $(id);

    // x, y, ancho, alto ya escalados
    const LOOKS = {
        boat: {
            bg: [-95, -430, 1574.4, 1417.8], boat: [-100, -430, 1574.4, 1417.8],
            sign: [50, -150, 532.5, 807.9], border: [105, 135, 426, 426],
            cover: [110, 140, 416.75, 416.75], title: [318.4, 568], soon: 607, fit: 440, focus: [316, 540], span: [-150, 988]
        },
        paint: {
            bg: [-55, -90, 1390, 860.3], sign: [50, -20, 449.8, 911.7],
            border: [105, 115, 343, 343], cover: [110, 120, 333.4, 333.4],
            title: [280, 463], soon: 507, fit: 345, focus: [280, 500], span: [-192, 926]
        },
        shop: {
            bg: [-167.1, -139.1, 1894.2, 998.2], boat: [-155.9, -108.3, 1871.8, 936.6],
            border: [100, 125, 310, 310], cover: [105, 130, 300, 300],
            title: [255, 440], soon: 486, fit: 370, focus: [255, 430], span: [-108, 828]
        }
    };
    // Qué usa cada sección: aspecto, imágenes (el «barco» de la tienda es su fachada) y música
    const SECTIONS = {
        v1: { look: 'boat', bg: 'v1_bg', boat: 'v1_boat', sign: 'v1_sign', music: () => 'freeplay' },
        v2: { look: 'paint', bg: 'v2_bg', sign: 'v2_sign', extra: ['phanes', 'paint'], music: () => store.get('unheard') ? 'dim_light' : 'gnomes_garden' },
        v3: { look: 'boat', bg: 'v1_bg', boat: 'v1_boat', sign: 'v1_sign', lift: true, music: () => 'freeplay' },
        secret: { look: 'boat', bg: 'ice_bg', boat: 'ice_boat', sign: 'ice_sign', lift: true, music: () => 'prison_select' },
        dlc: { look: 'shop', bg: 'shop_back', boat: 'shop_front', extra: [...new Set(Object.values(JUANJOSE).map(p => p[0]))], music: () => 'terror-y-diversion' }
    };
    const PAINT = {
        'i-am-back': '#FF0000', 'wordle': '#00A500', 'fertility': '#FF0700', 'so-retro': '#F8BE35',
        'no-phone-zone': '#745603', 'chromosome': '#151515', 'daddatel': '#0021FC', 'try-and-trong': '#FFFFFF',
        'aloha-aloha': '#E3C8AA', 'go-to-eat': '#7C0004', 'pneumonoultramicroscopicsilicovolcanoconiosis': '#525E45',
        'carmaland-retake': '#2CFF6A', 'pop-a-corn': '#E309FF', 'spotting': '#009494', 'kaka': '#FFE461',
        'ayuda-por-favor': '#E43D74', 'la-playa': '#FFE461', 'for-you-someday': '#FFFFFF',
        'corre-corre-que-te-pillo': '#139BCC'
    };

    let cur = 0, entering = false, special = null;
    let groupY = 0, angle = 0, angleVel = 0, shake = 0, physics = 0, hue = 0;
    const ui = { y: 0, rot: 0 };
    const cam = { zoom: 1, x: 0, y: 0, shake: 0, bounce: 0, angle: 0 };
    let look = LOOKS.boat;

    const songs = () => SONGS[version];
    const song = () => songs()[cur];
    const isReady = s => s.mixes ? s.mixes.some(m => m.url) : !!s.url;
    const coverOf = s => `Assets/Covers/${s.cover || s.id}.webp`;

    function place(node, [x, y, w, h]) {
        Object.assign(node.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    }

    function openVersion(v) {
        const section = SECTIONS[v];
        const paint = section.look === 'paint', shop = section.look === 'shop';
        return transition(async () => {
            leaveFreeplay();
            version = v;
            curVersion = vs.findIndex(s => s.el.dataset.v === v);
            cur = Math.min(Math.max(parseInt(store.get('last_' + v), 10) || 0, 0), songs().length - 1);
            await Promise.all([
                document.fonts.load('35px KrabbyPatty').catch(() => {}),
                preload(coverOf(song())),
                ...[section.bg, section.boat, section.sign, ...(section.extra || [])].filter(Boolean).map(n => preload(img(n)))
            ]);

            look = LOOKS[section.look];
            el.world.className = section.look + '-look';
            for (const n of ['bg', 'boat', 'sign']) {
                el[n].hidden = !section[n];
                if (section[n]) { el[n].src = img(section[n]); place(el[n], look[n]); }
            }
            place(el.border, look.border);
            place(el.cover, look.cover);
            Object.assign(el.title.style, { left: look.title[0] - 320 + 'px', top: look.title[1] + 'px' });
            Object.assign(el.soon.style, { left: look.title[0] - 320 + 'px', top: look.soon + 'px' });
            el.splat.hidden = el.phanes.hidden = !paint;
            el.keeper.hidden = el.bundle.hidden = !shop;
            el.rewatch.hidden = !paint && !shop;
            el.eye.style.left = shop ? '786px' : '';
            el.dialogueText.style.color = shop ? '#0080ff' : '';

            history.replaceState(null, '', '#' + v);
            show('freeplay');
            playMusic(`Assets/Music/${section.music()}.ogg`);
            if (paint) phanesWave();
            if (shop) openShop();
            changeSelection(0);
            // El resto de carátulas, en segundo plano
            songs().forEach(s => preload(coverOf(s)));
        });
    }

    // Deja la escena limpia para volver a entrar
    function leaveFreeplay() {
        cancel('sign', 'zoom', 'eye', 'ui', 'splat', 'splatWait', 'fade', 'unheard', 'phanesOut', 'phanesWait', 'slide', 'box', 'camShake', 'seq', 'creditFade', 'creditText', 'mixIn', 'keeper', 'keeperIn', 'money', 'flash', 'bounce', 'tilt', 'engine');
        sequence++;
        if (engine) engine.stop();
        engine = null;
        entering = talking = false;
        special = null;
        groupY = angle = angleVel = shake = ui.y = ui.rot = 0;
        Object.assign(cam, { zoom: 1, x: 0, y: 0, shake: 0, bounce: 0, angle: 0 });
        Object.assign(phanes, { y: 0, exit: 0 });
        Object.assign(keeper, { move: null, y: 0, in: 0 });
        el.money.style.opacity = el.flash.style.opacity = 0;
        el.eye.style.opacity = el.fade.style.opacity = el.splat.style.opacity = el.whiteBg.style.opacity = 0;
        el.dialogue.hidden = true;
        el.bg.style.visibility = el.boat.style.visibility = el.phanes.style.visibility = '';
        el.title.style.color = '';
        unheardMusic.pause();
    }

    function changeSelection(change) {
        const n = songs().length;
        cur = (cur + change + n) % n;
        const s = song();
        el.coverImg.src = coverOf(s);
        el.cover.setAttribute('aria-label', 'Jugar ' + s.name);
        el.titleText.textContent = s.name.toUpperCase();
        // Los nombres larguísimos se encogen para que quepan en el cartel
        el.titleText.style.fontSize = '';
        const w = el.titleText.offsetWidth, max = look.fit - 60;
        if (w > max) el.titleText.style.fontSize = 35 * max / w + 'px';
        el.soon.hidden = isReady(s);
        store.set('last_' + version, cur);

        shake += 1.05;
        if (look === LOOKS.paint) {
            setSpecial(s.id);
            paintWobble(change);
        } else if (look === LOOKS.shop) {
            setSpecial(s.id);
            shopBounce(change);
        } else {
            sfx('chains' + Math.ceil(Math.random() * 4), 1);
            groupY = 15 + (shake - 1) * 10;
            angleVel += change * shake;
            setSpecial(s.id);
        }
    }

    // Canciones que cambian el menú entero al seleccionarlas
    function setSpecial(id) {
        const next = ['unheard', 'f-is-for-fevil', 'redkiller'].includes(id) ? id : null;
        if (next === special) return;
        cancel('fade', 'unheard');
        el.fade.style.opacity = 0;
        unheardMusic.pause();
        special = next;
        el.bg.style.visibility = el.boat.style.visibility = next && next !== 'redkiller' ? 'hidden' : '';
        el.world.classList.toggle('red', next === 'redkiller');
        el.phanes.style.visibility = el.whiteBg.style.opacity = '';
        // «muted» y no «volume»: iOS no deja cambiar el volumen desde la página
        music.muted = !!next;
        if (next === 'unheard') {
            el.whiteBg.style.opacity = 1;
            el.phanes.style.visibility = 'hidden';
            unheardMusic.src = 'Assets/Music/unheard_fp.ogg';
            unheardMusic.loop = true;
            unheardMusic.volume = .3;
            unheardMusic.play().catch(() => {});
            tween('fade', 1, 0, 2, v => { el.fade.style.opacity = v; });
        }
    }

    // Salpicadura de pintura y bote del cuadro (V2)
    const splat = { frame: -1, color: '#fff' };
    const SPLAT_FRAMES = [[4, 4, 565, 677, 1, 1], [573, 4, 566, 676, 1, 0], [1143, 4, 565, 670, 2, 1], [4, 685, 568, 666, 0, 1]];
    async function drawSplat(n) {
        const i = n < 1 ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3;
        if (i === splat.frame) return;
        splat.frame = i;
        const pic = await preload(img('paint'));
        const c = el.splat.getContext('2d');
        const [x, y, w, h, ox, oy] = SPLAT_FRAMES[i];
        c.globalCompositeOperation = 'source-over';
        c.clearRect(0, 0, 568, 678);
        c.drawImage(pic, x, y, w, h, ox, oy, w, h);
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = splat.color;
        c.fillRect(0, 0, 568, 678);
        c.globalCompositeOperation = 'destination-in';
        c.drawImage(pic, x, y, w, h, ox, oy, w, h);
    }
    function paintWobble(change) {
        if (song().id !== 'unheard') {
            sfx('splat', .3, rand(.8, 1.25));
            tween('camShake', 1, 0, .1, v => { cam.shake = v ? .005 : 0; });
            splat.color = PAINT[song().id];
            splat.frame = -1;
            tween('splat', 0, 9.6, .4, f => {
                drawSplat(Math.floor(f));
                el.splat.style.opacity = f < 2.4 ? .7 : .7 * (1 - (f - 2.4) / 7.2);
            });
        }
        const y = -15 - rand(0, 10), rot = rand(.5, 1.5) * change;
        tween('ui', 1, 0, .35, v => { ui.y = y * v; ui.rot = rot * v; }, ease.bounceOut);
    }

    function updateFreeplay(dt) {
        let y, a;
        if (look !== LOOKS.boat) {
            y = ui.y;
            a = ui.rot;
        } else {
            // Muelle del cartel, con el mismo paso fijo de 60 fps del juego
            for (physics = Math.min(physics + dt, .1); physics >= 1 / 60; physics -= 1 / 60) {
                shake *= .99;
                if (!tweens.has('sign')) groupY += (0 - groupY) * .25;
                angleVel = (angleVel - .1 * angle) * .82;
                angle += angleVel;
            }
            y = groupY;
            a = angle;
        }
        const t = `translateY(${y}px) rotate(${a}deg)`;
        for (const n of ['sign', 'border', 'cover', 'title', 'soon']) el[n].style.transform = t;
        el.splat.style.transform = `translateY(${y}px) rotate(${a}deg)`;

        if (song().id === 'mega-mortal-madness') {
            hue = (hue + dt * 100) % 360;
            el.title.style.color = `hsl(${hue} 100% 50%)`;
        } else if (el.title.style.color) el.title.style.color = '';

        const sx = cam.x + rand(-1, 1) * cam.shake * 1280, sy = cam.y + cam.bounce + rand(-1, 1) * cam.shake * 720;
        el.world.style.transform = `rotate(${cam.angle}deg) scale(${cam.zoom}) translate(${-sx}px, ${-sy}px)`;

        if (look === LOOKS.paint) updatePhanes(dt);
        else if (look === LOOKS.shop) updateKeeper(dt);
    }

    // ── Phanes (V2) ──────────────────────────────────────────────────────
    const OFFSETS = {
        default_talk: [0, 6], sad_talk: [0, 6], left_talk: [0, 6], wave: [120, 230], sad_wave: [150, 230],
        cool: [100, 0], excited: [0, -50], wait: [50, 50]
    };
    const FPS = { look_paper: 12, playa: 4 };
    const phanes = { anim: 'idle', time: 0, y: 0, exit: 0, drawn: '' };
    function phanesPlay(anim) {
        phanes.anim = anim;
        phanes.time = 0;
    }
    function phanesWave() {
        phanesPlay('wave');
        wait('phanesWait', 2).then(() => { if (!talking && !entering) phanesPlay('idle'); });
    }
    async function updatePhanes(dt) {
        phanes.time += dt;
        const frames = PHANES[phanes.anim];
        let i = Math.floor(phanes.time * (FPS[phanes.anim] || 24));
        i = phanes.anim === 'look_paper' ? Math.min(i, frames.length - 1) : i % frames.length;
        const y = phanes.y + phanes.exit;
        const id = phanes.anim + i + '|' + y;
        if (id === phanes.drawn) return;
        phanes.drawn = id;
        const pic = await preload(img('phanes'));
        const [sx, sy, w, h, fx, fy] = frames[i];
        const [ox, oy] = OFFSETS[phanes.anim] || [0, 0];
        const c = el.phanes.getContext('2d');
        c.setTransform(2, 0, 0, 2, 0, 0);
        c.clearRect(0, 0, 440, 800);
        c.imageSmoothingQuality = 'high';
        // 967.6 / 396.1: esquina del sprite (900, 340) escalado al 0.75 desde su centro
        c.drawImage(pic, sx, sy, w, h, 967.6 - 840 + (-fx - ox) * .75, 396.1 - 200 + y + (-fy - oy) * .75, w * .75, h * .75);
    }

    // ── Tienda de Juan José (ShopState) ──────────────────────────────────
    const keeper = { move: null, time: 0, params: {}, y: 0, in: 0 };
    let engine = null;
    // Movimientos de los diálogos: desplazamiento, giro y estirado según el tiempo
    const MOVES = {
        sign(t, { speed = 3, amplitude = 1 }) {
            // Se balancea sobre la punta del palo
            const a = Math.sin(t * speed) * amplitude, r = a * Math.PI / 180;
            return [540 * Math.sin(r), 540 * (1 - Math.cos(r)), a, 1, 1];
        },
        shake: (t, { amplitude = 10 }) => [rand(0, amplitude), rand(0, amplitude), 0, 1, 1],
        bounce(t, { speed = 3, amplitude = 58 }) {
            const b = Math.abs(Math.sin(t * speed));
            return [0, -b * amplitude, 0, 1 - b * .05, 1 + b * .05];
        },
        wave: t => [Math.sin(t * 2) * 45, Math.sin(t * 5) * 20, Math.sin(t * 2) * 3, Math.sin(t / 2), 1],
        'wave-fast': (t, { speed = 5 }) => [Math.sin(t * speed) * 45, Math.sin(t * 10) * 20, Math.sin(t * 4) * 3, Math.sin(t * speed / 4), 1],
        run: t => [30 * t * t, 0, 0, 1, 1],
        slide: t => [0, 15 * (1 - ease.expoOut(Math.min(t / .6, 1))), 0, 1, 1]
    };
    function keeperPose(name) {
        if (look !== LOOKS.shop) return;
        const [pic, ...box] = JUANJOSE[name];
        el.keeperImg.src = img(pic);
        place(el.keeperImg, box);
        el.keeper.style.opacity = 1;
    }
    function keeperLine(line) {
        if (line.anim) keeperPose(line.anim);
        Object.assign(keeper, { move: line.move || 'sign', time: 0, params: line.params || {} });
        el.keeper.style.opacity = line.move === 'hide' ? 0 : 1;
        const paid = line.special === 'money';
        cancel('money');
        el.money.style.opacity = paid ? 1 : 0;
        if (paid) tween('money', 400, 0, 1, v => { el.money.style.transform = `translateX(${v}px)`; }, ease.expoOut);
    }
    function updateKeeper(dt) {
        keeper.time += dt;
        const move = MOVES[keeper.move];
        const [x, y, a, sx, sy] = move ? move(keeper.time, keeper.params) : [0, 0, 0, 1, 1];
        el.keeper.style.transform = `translate(${x}px, ${y + keeper.in}px) rotate(${a}deg) scale(${sx}, ${sy})`;
    }
    async function openShop() {
        const my = sequence;
        keeperPose('wave');
        keeper.in = 640;
        sfx('engine_start', .7, rand(.7, 1));
        wait('engine', 1).then(() => { engine = sfx('engine_vroom', 1, .7, 10, true); });
        await wait('keeper', COVERED);
        await tween('keeperIn', 640, 0, .4, v => { keeper.in = v; }, ease.expoOut);
        if (my !== sequence || entering) return;
        if (!talking) keeperPose('idle');
        tween('keeperIn', 20, 0, .4, v => { keeper.in = v; }, ease.quartOut);
        if (!talking && !store.get('shop')) {
            store.set('shop', 1);
            await startDialogue('intro');
            if (my === sequence) layout(true);
        }
    }
    function shopBounce(change) {
        sfx('shop_scroll', .6, rand(.9, 1.1));
        sfx('car_bounce' + Math.ceil(Math.random() * 5), .7, rand(.8, 1), 2);
        tween('camShake', 1, 0, .07, v => { cam.shake = v ? .003 : 0; });
        const a = change * rand(-.3, 1);
        tween('bounce', -10, 0, .75, v => { cam.bounce = v; }, ease.elasticOut);
        tween('tilt', a, 0, .75, v => { cam.angle = v; }, ease.elasticOut);
    }

    // ── Diálogos (DialogueManager) ───────────────────────────────────────
    let talking = false;
    const talk = { lines: [], line: 0, shown: 0, timer: 0, typing: false, ready: false, done: null };
    const seen = id => !!store.get('seen_' + id);
    const canRewatch = () => look !== LOOKS.boat && !talking && !entering && !!DIALOGUES[song().id] && seen(song().id);
    const setBox = y => { el.dialogue.style.transform = `translateY(${y}px)`; };

    async function startDialogue(id) {
        talking = true;
        layout(true);
        cancel('phanesWait');
        Object.assign(talk, { lines: DIALOGUES[id], line: 0, typing: false, ready: false });
        el.dialogueText.textContent = '';
        el.dialogue.hidden = false;
        const ended = new Promise(r => { talk.done = r; });
        await tween('box', 920, 505, .6, setBox, ease.expoOut);
        talk.ready = true;
        startLine();
        return ended;
    }
    function startLine() {
        const line = talk.lines[talk.line];
        if (!line) return endDialogue();
        talk.shown = talk.timer = 0;
        talk.typing = true;
        el.dialogueText.textContent = '';
        if (look === LOOKS.shop) return keeperLine(line);
        phanesPlay(line.anim);
        tween('slide', 15, 0, .6, v => { phanes.y = v; }, ease.expoOut);
    }
    async function endDialogue() {
        talk.ready = false;
        keeper.move = null;
        await tween('box', 505, 920, .5, setBox, ease.quadIn);
        el.dialogue.hidden = true;
        talking = false;
        phanesPlay('idle');
        keeperPose('idle');
        talk.done();
    }
    function lineFinished() {
        talk.typing = false;
        if (look === LOOKS.paint && phanes.anim.includes('talk')) phanesPlay('idle');
    }
    function advanceDialogue() {
        if (!talk.ready) return;
        if (talk.typing) {
            el.dialogueText.textContent = talk.lines[talk.line].text;
            lineFinished();
        } else {
            talk.line++;
            startLine();
        }
    }
    function updateDialogue(dt) {
        if (!talk.ready || !talk.typing) return;
        talk.timer += dt;
        if (talk.timer <= .03) return;
        const text = talk.lines[talk.line].text;
        if (talk.shown >= text.length) return lineFinished();
        const ch = text[talk.shown++];
        el.dialogueText.textContent = text.slice(0, talk.shown);
        talk.timer = ch === '.' ? -.25 : ',!?'.includes(ch) ? -.12 : 0;
        sfx((look === LOOKS.shop ? 'juanjose_' : 'sp') + Math.floor(Math.random() * 4), .6, rand(.8, 1.2));
    }

    // ── Entrar a una canción ─────────────────────────────────────────────
    let sequence = 0;
    let picked = null;
    async function accept() {
        if (busy || entering || talking) return;
        const s = song();
        if (look !== LOOKS.boat && DIALOGUES[s.id] && !seen(s.id)) {
            store.set('seen_' + s.id, 1);
            const my = sequence;
            await startDialogue(s.id);
            if (my !== sequence) return;
        }
        if (s.mixes) return openMixes(s);
        if (s.id === 'unheard') store.set('unheard', 1);
        enterSong(s);
    }

    async function enterSong(s) {
        entering = true;
        picked = s;
        const my = ++sequence;
        layout(true);
        $('back').hidden = true;
        if (s.card !== false) preload(`Assets/Cards/${s.id}.webp`);
        sfx('freeplay_select');
        stopMusic();
        if (SECTIONS[version].lift) tween('sign', groupY, groupY - 1000, 2, v => { groupY = v; }, ease.quadIn);
        if (look === LOOKS.shop) {
            el.world.classList.remove('red');
            keeperPose('wave');
            tween('keeperIn', 0, 500, .75, v => { keeper.in = v; }, ease.backIn);
        }
        if (look === LOOKS.paint) {
            phanesPlay('wave');
            tween('phanesOut', 0, 500, 1, v => { phanes.exit = v; }, ease.expoIn);
        }
        if (s.eye !== false) {
            el.eye.src = `Assets/Ojitos/${s.id}.webp`;
            tween('eye', 0, .35, 4, v => { el.eye.style.opacity = v; }, ease.quadIn);
        }
        await tween('zoom', 0, 1, 4, v => {
            cam.zoom = 1 + 1.2 * v;
            cam.x = 300 * v;
            cam.y = -110 * v;
        }, ease.quadInOut);
        if (my !== sequence) return;
        el.fade.style.opacity = 1;
        if (s.id === 'abuela') {
            sfx('cam_flash');
            tween('flash', 1, 0, 1, v => { el.flash.style.opacity = v; });
        }
        await wait('seq', 2.5);
        if (my === sequence) startCredits(s);
    }

    async function startCredits(s) {
        if (s.card === false) return finish(s);
        const my = ++sequence;
        picked = s;
        const card = $('card'), fade = $('creditFade'), label = $('creditLabel'), names = $('creditNames'), video = $('bubbles');
        const text = v => { label.style.opacity = names.style.opacity = v; };
        const setFade = v => { fade.style.opacity = v; };
        fade.style.opacity = 1;
        card.style.opacity = 1;
        card.src = `Assets/Cards/${s.id}.webp`;
        video.style.visibility = 'hidden';
        text(0);
        show('credits');
        layout();
        await preload(card.src);
        if (my !== sequence) return;
        if (s.intro !== false) playMusic(`Assets/Intros/${s.id}.ogg`, false);

        await tween('creditFade', 1, 0, .6, setFade);
        await tween('creditFade', 0, 1, .5, setFade, ease.linear, 1.5);
        card.style.opacity = 0;
        const parts = [['MUSIC', 'music'], ['ART', 'art'], ['CODING', 'coding'], ['CHART', 'chart']];
        for (let i = 0; i < parts.length; i++) {
            setCredit(label, names, parts[i][0], (s.credits || {})[parts[i][1]] || []);
            if (i === 0) {
                text(1);
                await tween('creditFade', 1, 0, .4, setFade);
            } else {
                await tween('creditText', 0, 1, .4, text);
            }
            if (i < parts.length - 1) await tween('creditText', 1, 0, .4, text, ease.linear, 1.8);
        }
        sfx('bubbles');
        await wait('seq', 1.5);
        video.currentTime = 0;
        video.style.visibility = 'visible';
        video.play().catch(() => {});
        await tween('creditFade', 0, 1, .6, setFade);
        await wait('seq', 1);
        if (my === sequence) finish(s);
    }
    function setCredit(label, names, title, list) {
        label.textContent = title;
        names.textContent = list.join('\n');
        const top = 360 - (label.offsetHeight + 20 + names.offsetHeight) / 2;
        label.style.left = 590 - label.offsetWidth / 2 + 'px';
        label.style.top = top + 'px';
        names.style.left = 625 - names.offsetWidth / 2 + 'px';
        names.style.top = top + label.offsetHeight + 20 + 'px';
        label.style.transform = names.style.transform = 'rotate(-10deg)';
    }

    // Final de la entrada: al nivel, o aviso si todavía no tiene enlace
    function finish(s) {
        sequence++;
        cancel('zoom', 'eye', 'sign', 'seq', 'creditFade', 'creditText', 'phanesOut', 'keeperIn', 'flash');
        el.flash.style.opacity = 0;
        $('bubbles').pause();
        if (s.url) {
            stopMusic();
            $('creditFade').style.opacity = el.fade.style.opacity = 1;
            $('bubbles').style.visibility = 'hidden';
            location.href = s.url;
            return;
        }
        $('soonName').textContent = s.name.toUpperCase();
        show('soonScreen');
        layout();
        $('soonBack').focus({ preventScroll: true });
    }

    // ── Selector de mix ──────────────────────────────────────────────────
    let mixes = null, curMix = 0, mixReady = false;
    async function openMixes(s) {
        entering = true;
        mixes = s.mixes;
        mixReady = false;
        curMix = 0;
        $('mixes').hidden = false;
        layout(true);
        $('mixTitle').textContent = 'SELECT VERSION';
        const box = $('mixCovers');
        box.replaceChildren(...mixes.map((m, i) => {
            const b = document.createElement('button');
            const pic = new Image();
            pic.src = coverOf(m);
            pic.alt = '';
            b.append(pic);
            b.setAttribute('aria-label', m.name);
            b.style.left = 1280 / (mixes.length + 1) * (i + 1) - 135 + 'px';
            b.addEventListener('pointerenter', () => selectMix(i));
            b.addEventListener('click', () => { selectMix(i); acceptMix(); });
            return b;
        }));
        const my = sequence;
        await tween('mixIn', 0, 1, 1, v => {
            $('mixSign').style.top = -2000 + 1810 * v + 'px';
            $('mixTitle').style.top = -1440 + 1570 * v + 'px';
            [...box.children].forEach(b => {
                b.style.top = -1440 + 1725 * v + 'px';
                b.style.opacity = .7 * v;
            });
        }, ease.expoOut);
        if (my !== sequence || $('mixes').hidden) return;
        mixReady = true;
        selectMix(0);
    }
    function selectMix(i) {
        if (!mixReady) return;
        curMix = (i + mixes.length) % mixes.length;
        $('mixTitle').textContent = mixes[curMix].name.toUpperCase().replaceAll('-', ' ');
        [...$('mixCovers').children].forEach((b, n) => {
            b.style.transition = 'transform .5s cubic-bezier(.16, 1, .3, 1), opacity .2s';
            b.style.transform = n === curMix ? 'scale(1.2)' : '';
            b.style.opacity = n === curMix ? 1 : .7;
        });
    }
    function acceptMix() {
        if (!mixReady || busy) return;
        mixReady = false;
        stopMusic();
        const m = mixes[curMix];
        transition(() => { startCredits(m); });
    }
    function closeMixes() {
        cancel('mixIn');
        mixReady = false;
        entering = false;
        $('mixes').hidden = true;
        layout(true);
    }

    // ── Entrada: teclado, ratón y táctil ─────────────────────────────────
    const mixOpen = () => !$('mixes').hidden;
    function move(dir) {
        if (busy) return;
        if (scene === 'select') curVersion = (curVersion + dir + vs.length) % vs.length;
        else if (mixOpen()) selectMix(curMix + dir);
        else if (scene === 'freeplay' && !entering && !talking) changeSelection(dir);
    }
    function goBack() {
        if (busy) return;
        if (scene === 'select') location.href = '../../../freeplay.html';
        else if (mixOpen()) closeMixes();
        else if (scene === 'freeplay' && !entering) openSelect();
        else if (scene !== 'freeplay') openVersion(version);
    }
    // Saltar la animación de entrada o los créditos
    function skip() {
        if (busy) return;
        if (scene === 'freeplay' && entering && !mixOpen()) {
            cancel('zoom', 'eye', 'sign', 'seq', 'phanesOut');
            startCredits(picked);
        } else if (scene === 'credits') finish(picked);
    }

    addEventListener('keydown', e => {
        const k = key(e);
        if (k === 'ArrowLeft' || k === 'ArrowRight') {
            e.preventDefault();
            return move(k === 'ArrowLeft' ? -1 : 1);
        }
        if (e.repeat) return;
        if (k === 'Escape') return goBack();
        if (k !== 'Enter' && k !== ' ' && k !== 'z') return;
        // Un botón enfocado con Tab se activa solo
        const onButton = document.activeElement && document.activeElement.matches('button:focus-visible');
        if (onButton && !talking && k !== 'z' && scene !== 'credits' && !(entering && !mixOpen())) return;
        e.preventDefault();
        if (busy) return;
        if (scene === 'select') openVersion(vs[curVersion].el.dataset.v);
        else if (scene === 'soonScreen') openVersion(version);
        else if (scene === 'credits') skip();
        else if (talking) advanceDialogue();
        else if (mixOpen()) acceptMix();
        else if (entering) skip();
        else accept();
    });

    let wheelAt = 0;
    addEventListener('wheel', e => {
        const now = performance.now();
        if (now - wheelAt < 120 || !e.deltaY) return;
        wheelAt = now;
        move(e.deltaY > 0 ? 1 : -1);
    }, { passive: true });

    // Deslizar para cambiar de canción; el clic posterior al gesto se ignora
    let downX = null, swiped = false;
    addEventListener('pointerdown', e => { downX = e.clientX; swiped = false; });
    addEventListener('pointerup', e => {
        if (downX === null) return;
        const dx = e.clientX - downX;
        downX = null;
        if (Math.abs(dx) > 40 && scene === 'freeplay') {
            swiped = true;
            move(dx < 0 ? 1 : -1);
        }
    });
    addEventListener('pointercancel', () => { downX = null; });
    addEventListener('click', e => {
        // Tras un clic de ratón el foco no se queda en el botón: Enter sigue siendo «jugar»
        if (e.detail && document.activeElement) document.activeElement.blur();
        if (swiped) {
            swiped = false;
            e.stopPropagation();
            e.preventDefault();
            return;
        }
        if (busy) return;
        const locked = scene === 'credits' || (scene === 'freeplay' && !mixOpen() && (talking || entering));
        if (!locked || e.target === $('back')) return;
        e.stopPropagation();
        if (talking) advanceDialogue();
        else skip();
    }, true);

    $('prev').addEventListener('click', () => move(-1));
    $('next').addEventListener('click', () => move(1));
    el.cover.addEventListener('click', accept);
    el.rewatch.addEventListener('click', () => { if (canRewatch()) startDialogue(song().id).then(() => layout(true)); });
    $('back').addEventListener('click', goBack);
    $('soonBack').addEventListener('click', () => openVersion(version));

    // Al volver del nivel con el botón «atrás», la página puede venir congelada en negro
    addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

    // ── Bucle ────────────────────────────────────────────────────────────
    let last = performance.now();
    function frame(now) {
        const dt = Math.min((now - last) / 1000, .1);
        last = now;
        updateTweens(dt);
        if (scene === 'select') updateSelect(dt);
        else if (scene === 'freeplay') {
            updateFreeplay(dt);
            if (talking) updateDialogue(dt);
            el.rewatch.classList.toggle('on', canRewatch());
        }
        requestAnimationFrame(frame);
    }

    const start = location.hash.slice(1);
    if (SONGS[start]) {
        setWipe(COVERED);
        wipe.style.visibility = 'visible';
        show('select');
        openVersion(start);
    } else {
        playMusic('Assets/Music/freakyMenu.ogg');
        show('select');
    }
    layout();
    requestAnimationFrame(frame);
})();
