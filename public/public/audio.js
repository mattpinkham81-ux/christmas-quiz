// Synthesised music + sound effects (Web Audio). No audio files needed.
window.XQAudio = (() => {
  let ctx = null, master, musicBus, sfxBus, cur = null, want = null;
  let muted = false;
  try { muted = localStorage.getItem("xq_mute") === "1"; } catch (e) {}

  const NOTE = { C: 0, "C#": 1, D: 2, Eb: 3, E: 4, F: 5, "F#": 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  const midi = (n) => { const m = n.match(/^([A-G][#b]?)(\d)$/); return NOTE[m[1]] + 12 * (+m[2] + 1); };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const f = (n) => hz(typeof n === "number" ? n : midi(n));

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.32; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
  }

  function unlock() {
    init(); if (!ctx) return;
    if (ctx.state !== "running") ctx.resume();
    if (want && !cur) music(want);
  }

  function tone(freq, t, d, o = {}) {
    if (!ctx) return;
    const { type = "sine", vol = 0.2, dest = sfxBus, attack = 0.006, release = 0.08, slideTo = null } = o;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + d);
    const rel = Math.min(release, d * 0.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol, Math.max(t + attack, t + d - rel));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(g); g.connect(dest); osc.start(t); osc.stop(t + d + 0.03);
  }

  function noise(t, d, vol, freq, type = "bandpass", dest = sfxBus) {
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * d));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.value = freq;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(flt); flt.connect(g); g.connect(dest); src.start(t);
  }

  const now = () => ctx.currentTime + 0.01;

  // ---------- sound effects ----------
  const sfx = {
    tap() { if (!ctx) return; const t = now(); tone(880, t, 0.09, { type: "triangle", vol: 0.25 }); tone(1320, t + 0.06, 0.14, { type: "triangle", vol: 0.25 }); },
    ping() { if (!ctx) return; const t = now(); tone(1568, t, 0.25, { type: "sine", vol: 0.15 }); tone(2093, t + 0.1, 0.3, { type: "sine", vol: 0.1 }); },
    join() { if (!ctx) return; const t = now(); tone(1175, t, 0.35, { type: "triangle", vol: 0.2 }); tone(1568, t + 0.12, 0.45, { type: "triangle", vol: 0.2 }); },
    next() { if (!ctx) return; const t = now(); tone(300, t, 0.3, { type: "triangle", vol: 0.15, slideTo: 1000 }); [784, 988, 1319].forEach((n, i) => tone(n, t + 0.2 + i * 0.09, 0.3, { type: "triangle", vol: 0.18 })); },
    tick() { if (!ctx) return; tone(1000, now(), 0.05, { type: "square", vol: 0.07 }); },
    timeup() { if (!ctx) return; const t = now(); tone(180, t, 0.55, { type: "sawtooth", vol: 0.16, slideTo: 120 }); tone(135, t, 0.55, { type: "square", vol: 0.1 }); },
    reveal(delay = 0) {
      if (!ctx) return; const t = now() + delay;
      for (let i = 0; i < 22; i++) noise(t + i * 0.04, 0.05, 0.05 + i * 0.004, 1100);
      const t2 = t + 0.9;
      noise(t2, 0.5, 0.15, 3000);
      [523.25, 659.25, 783.99, 1046.5].forEach((n) => tone(n, t2, 1.1, { type: "triangle", vol: 0.14, release: 0.6 }));
      [2093, 2637, 3136, 2349].forEach((n, i) => tone(n, t2 + 0.1 + i * 0.08, 0.5, { type: "sine", vol: 0.07 }));
    },
    correct() { if (!ctx) return; const t = now(); [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => tone(n, t + i * 0.09, 0.35, { type: "triangle", vol: 0.22 })); tone(2093, t + 0.4, 0.5, { vol: 0.08 }); },
    wrong() { if (!ctx) return; const t = now(); tone(392, t, 0.28, { type: "sawtooth", vol: 0.12, slideTo: 370 }); tone(330, t + 0.28, 0.28, { type: "sawtooth", vol: 0.12, slideTo: 300 }); tone(262, t + 0.56, 0.5, { type: "sawtooth", vol: 0.12, slideTo: 200 }); },
    bells() { if (!ctx) return; const t = now(); [1319, 1568, 1319, 1760, 2093].forEach((n, i) => tone(n, t + i * 0.12, 0.5, { type: "triangle", vol: 0.14 })); },
    fanfare() {
      if (!ctx) return; const t = now();
      const seq = [["G4", 0.18], ["C5", 0.18], ["E5", 0.18], ["G5", 0.7]];
      let p = t; seq.forEach(([n, d]) => { tone(f(n), p, d + 0.05, { type: "square", vol: 0.1 }); tone(f(n), p, d + 0.05, { type: "sawtooth", vol: 0.06 }); p += d; });
      [["C5", 0], ["E5", 0], ["G5", 0], ["C6", 0]].forEach(([n]) => tone(f(n), p - 0.7, 1.4, { type: "triangle", vol: 0.1, release: 0.8 }));
    },
  };

  // ---------- music ----------
  const shaker = (t, v = 0.03) => noise(t, 0.04, v, 7000, "highpass", musicBus);

  function melodySong(notes, bpm, vol, wave) {
    const ev = {}; let pos = 0;
    notes.forEach(([n, b]) => { ev[Math.round(pos * 2)] = [n, b]; pos += b; });
    const steps = Math.ceil(pos * 2), unit = 60 / bpm / 2;
    return {
      unit, steps,
      fn(s, t) {
        shaker(t, s % 2 ? 0.02 : 0.035);
        const e = ev[s]; if (!e) return;
        const d = e[1] * unit * 2 * 0.92;
        tone(f(e[0]), t, d, { type: wave, vol, dest: musicBus, release: 0.1 });
        tone(f(e[0]) * 2, t, d, { type: "sine", vol: vol * 0.35, dest: musicBus, release: 0.1 });
      },
    };
  }

  // Jingle Bells chorus (traditional, public domain)
  const bar1 = [["E5", 1], ["E5", 1], ["E5", 2], ["E5", 1], ["E5", 1], ["E5", 2], ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", .5], ["E5", 4]];
  const bar5 = [["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", .5], ["F5", 1], ["E5", 1], ["E5", 1], ["E5", .5], ["E5", .5]];
  const jingle = melodySong([
    ...bar1, ...bar5, ["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1], ["D5", 2], ["G5", 2],
    ...bar1, ...bar5, ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1], ["C5", 4],
  ], 150, 0.2, "triangle");

  // We Wish You a Merry Christmas (traditional, public domain)
  const wish = melodySong([
    ["D5", 1],
    ["G5", 1], ["G5", .5], ["A5", .5], ["G5", .5], ["F#5", .5], ["E5", 1], ["E5", 1], ["E5", 1],
    ["A5", 1], ["A5", .5], ["B5", .5], ["A5", .5], ["G5", .5], ["F#5", 1], ["D5", 1], ["D5", 1],
    ["B5", 1], ["B5", .5], ["C6", .5], ["B5", .5], ["A5", .5], ["G5", 1], ["E5", 1], ["D5", .5], ["D5", .5],
    ["E5", 1], ["A5", 1], ["F#5", 1], ["G5", 3],
  ], 135, 0.2, "triangle");

  // Bouncy original loop for the questions
  const chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 59, 62], [48, 52, 55]];
  const arp = [0, 1, 2, 1, 0, 1, 2, 1];
  const quiz = {
    unit: 60 / 124 / 2, steps: 64,
    fn(s, t) {
      const ch = chords[Math.floor(s / 8)], i = s % 8;
      shaker(t, i % 2 ? 0.015 : 0.03);
      tone(f(ch[arp[i]] + 12), t, 0.2, { type: "triangle", vol: 0.14, dest: musicBus });
      if (i % 4 === 0) tone(f(ch[0] - 12), t, 0.4, { type: "square", vol: 0.06, dest: musicBus, release: 0.2 });
      if (i === 2 || i === 6) tone(f(ch[2] + 12), t, 0.12, { type: "sine", vol: 0.08, dest: musicBus });
    },
  };
  const songs = { lobby: jingle, quiz, final: wish };

  function stopMusic() { if (cur) { clearInterval(cur.timer); cur = null; } }
  function music(name) {
    want = name;
    if (!ctx) return;
    if (cur && cur.name === name) return;
    stopMusic();
    if (!name || !songs[name]) return;
    const m = { name, song: songs[name], step: 0, t: ctx.currentTime + 0.15, timer: null };
    m.timer = setInterval(() => {
      if (ctx.state !== "running") { m.t = ctx.currentTime + 0.15; return; }
      while (m.t < ctx.currentTime + 0.4) { m.song.fn(m.step % m.song.steps, m.t); m.t += m.song.unit; m.step++; }
    }, 100);
    cur = m;
  }

  function setMuted(v) {
    muted = v; try { localStorage.setItem("xq_mute", v ? "1" : "0"); } catch (e) {}
    if (master) master.gain.value = v ? 0 : 1;
  }

  return { unlock, music, sfx, setMuted, isMuted: () => muted, ready: () => !!ctx };
})();
