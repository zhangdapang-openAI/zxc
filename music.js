// The same D minor motif is played as a music-box air, a chase, and a boss march.
(() => {
  'use strict';
  const bpm = {menu: 94, play: 142, boss: 170, pause: 0, over: 72};
  const limits = {
    click: .045, select: .07, start: .25, slash: .13, shot: .105, kill: .075,
    clang: .115, draw: .12, arrow: .12, impact: .095, throw: .136,
    holy: .144, scythe: .14, graze: .25, danger: .68,
    coin: .072, gem: .065, hit: .21, level: .27, heal: .24, blast: .29, bolt: .17,
    boss: .75, relic: .35, unlock: .5, lose: .6, win: .6
  };
  const frequent = new Set(['slash','clang','draw','arrow','impact','throw','holy',
    'scythe','shot','blast','bolt','kill','coin','gem']);
  let density = 0, lastTrigger = 0, strikeNumber = 0;
  const recent = Object.create(null);
  const pitch = n => 440 * 2 ** ((n - 69) / 12);
  let ctx, out, fx, band, noise, waves, timer;
  let mode = 'menu', unlocked = false, muted = false;
  let step = 0, next = 0, sparkle = 0, variant = 0;
  const silent = () => !unlocked || muted || document.hidden;

  function channel(destination, gain) {
    const node = ctx.createGain();
    node.gain.value = gain;
    node.connect(destination);
    return node;
  }
  function setup() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      ctx = new Audio({latencyHint: 'interactive'});
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -13;
      limiter.knee.value = 8;
      limiter.ratio.value = 4;
      limiter.attack.value = .003;
      limiter.release.value = .13;
      limiter.connect(ctx.destination);
      out = channel(limiter, 0);
      // Truncated harmonics keep the chip timbres round on small speakers.
      const wave = values => ctx.createPeriodicWave(
        new Float32Array(values.length), new Float32Array(values)
      );
      waves = {
        lead: wave([0,1,.37,.23,0,.11,.08,0,.05]),
        reed: wave([0,1,0,.24,0,.095,0,.03]),
        bass: wave([0,1,.53,.33,.2,.08,.06,.03]),
        pluck: wave([0,1,.18,.06,.14,0,0,.08,0,.02])
      };
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      let seed = 673;
      for (let i = 0; i < data.length; ++i) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        data[i] = seed / 2147483648 - 1;
      }
      ctx.onstatechange = sync;
    } catch {
      if (ctx) ctx.close().catch(() => {});
      ctx = null;
    }
  }

  // Per-voice envelopes end on silence. All sources have an absolute stop time.
  function voice(bus, timbre, at, hz, end, len, vol, attack = .004, pan = 0) {
    let src, frequency;
    const env = channel(bus, 0);
    if (pan && ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner();
      stereo.pan.value = pan;
      env.disconnect();
      env.connect(stereo);
      stereo.connect(bus);
    }
    if (timbre === 'noise') {
      src = ctx.createBufferSource();
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = .8;
      src.connect(filter);
      filter.connect(env);
      frequency = filter.frequency;
    } else {
      src = ctx.createOscillator();
      if (waves[timbre]) src.setPeriodicWave(waves[timbre]);
      else src.type = timbre;
      frequency = src.frequency;
      src.connect(env);
    }
    frequency.setValueAtTime(hz, at);
    if (end !== hz) frequency.exponentialRampToValueAtTime(end, at + len * .76);
    const amp = env.gain;
    amp.setValueAtTime(0, at);
    amp.linearRampToValueAtTime(vol, at + attack);
    amp.exponentialRampToValueAtTime(vol * .47, at + len * .6);
    amp.exponentialRampToValueAtTime(.0001, at + len);
    src.start(at);
    src.stop(at + len + .002);
  }

  // Bass, fifth and keyboard voicings, followed by sixteen bars of lead notes.
  // Each melody event uses [sixteenth, MIDI pitch, duration in sixteenths].
  const chords = {
    d:[38,45,57,62,65,69], b:[34,41,58,62,65,70], g:[31,38,55,58,62,67],
    a:[33,40,57,61,64,67], c:[36,43,55,60,64,67], f:[41,48,57,60,65,69]
  };
  const changes = 'dbgadcbagfcbgbda';
  const melody = [
    [[0,69,3],[3,72,1],[4,74,5],[10,69,2],[12,77,3],[15,76,1]],
    [[0,74,6],[6,72,2],[8,70,3],[12,65,3]],
    [[0,67,3],[3,69,1],[4,70,4],[9,74,2],[12,79,3]],
    [[0,76,5],[6,73,2],[8,69,4],[12,67,2],[14,64,2]],
    [[0,65,3],[3,69,1],[4,74,5],[10,76,2],[12,77,4]],
    [[0,76,6],[7,72,1],[8,67,4],[14,69,2]],
    [[0,70,4],[5,69,2],[8,65,3],[12,62,4]],
    [[0,64,6],[8,61,3],[12,57,2]],
    [[0,62,8],[10,67,2],[13,70,3]],
    [[0,69,7],[8,65,4]],
    [[4,64,3],[8,67,4],[14,72,2]],
    [[0,70,8]],
    [[0,74,3],[3,70,1],[4,67,4],[9,70,2],[12,74,4]],
    [[0,77,5],[6,74,2],[8,70,4],[14,72,2]],
    [[0,69,5],[6,65,2],[8,62,4],[12,65,3]],
    [[0,64,4],[4,61,3],[8,57,4],[14,64,2]]
  ];
  const arp = [2,3,4,3,5,4,3,4];
  function sixteenth(index, t, beat) {
    const bar = (index >> 4) & 15, i = index & 15;
    const boss = mode === 'boss', battle = boss || mode === 'play';
    const c = chords[changes[bar]], respite = !boss && bar >= 8 && bar < 12;
    const note = (kind, n, length, gain, pan = 0, wait = 0, rise = .006) => {
      const hz = pitch(n);
      voice(band, kind, t + wait * beat, hz, hz, length * beat, gain, rise, pan);
    };
    if (mode === 'over') {
      if (i % 4 === 0) note('pluck', c[arp[i >> 2]], 5, .042, i ? .2 : -.2);
      if (!i) note('sine', c[0] + 12, 12, .075, 0, 0, .055);
      return;
    }
    if (!i || (!battle && i === 8)) {
      note('reed', c[3] - 12, battle ? 15 : 8, .035, -.24, 0, .08);
      note('triangle', c[4] - 12, battle ? 14 : 9, .046, .24, 0, .08);
    }
    if (!battle && !i) note('sine', c[0], 13, .12, 0, 0, .038);
    if (i % 2 === 0 && (!respite || !(i % 4))) {
      note('pluck', c[arp[i >> 1]], battle ? 1.73 : 2.9, battle ? .043 : .05, (i % 4 ? .34 : -.34));
    }
    for (const [on, midi, dur] of melody[bar]) {
      if (on !== i) continue;
      note(battle ? 'lead' : 'pluck', midi, dur * .94, respite ? .066 : .088, -.06);
      if (boss) note('reed', midi - 12, dur * .87, .053, .16);
      else note('triangle', midi, dur + .3, .022, .35, 2.85);
      if (!battle) note('sine', midi + 12, 1.5, .028, .12);
    }
    if (!battle) return;
    if (i % 2 === 0 || (boss && i % 4 === 3)) {
      const n = c[i % 8 === 6 ? 1 : 0] + (i % 8 === 2 ? 12 : 0);
      note('bass', n, boss ? 1.21 : 1.81, i % 4 ? .095 : .148);
    }
    if (!respite && (i % 8 === 0 || i === 10 || (boss && i % 4 === 0))) {
      voice(band,'sine',t,158,44,.148,.22);
    }
    if (i % 8 === 4 || (i >= 14 && bar % 4 === 3)) {
      voice(band,'noise',t,3300,900,.114,.144,.002,-.13);
      voice(band,'triangle',t,212,126,.09,.078);
    } else if (i % 4 === 2 || (boss && i % 2 === 0)) {
      voice(band,'noise',t,7200,5100,.049,.045,.002,.23);
    }
  }

  function schedule() {
    if (!band || ctx.state !== 'running' || silent()) return;
    const now = ctx.currentTime, beat = 15 / bpm[mode];
    // Drop missed beats when a tab stalls instead of replaying a backlog.
    if (next < now) {
      step += Math.floor((now - next) / beat);
      next = now + .012;
    }
    while (next < now + .145) {
      sixteenth(step++, next, beat);
      next += beat;
    }
  }
  function retire(bus) {
    if (!bus) return;
    bus.gain.setTargetAtTime(0, ctx.currentTime, .013);
    setTimeout(() => bus.disconnect(), 100);
  }
  function stopBand() {
    clearInterval(timer);
    retire(band);
    band = null;
  }
  function sync() {
    if (!ctx) return;
    if (silent() || ctx.state !== 'running') {
      out.gain.setTargetAtTime(0, ctx.currentTime, .006);
      stopBand();
      retire(fx);
      fx = null;
      return;
    }
    if (!fx) {
      fx = channel(out, .94);
      density = lastTrigger = 0;
      for (const key in recent) delete recent[key];
      out.gain.setTargetAtTime(.86, ctx.currentTime, .009);
    }
    if (!band && bpm[mode]) {
      band = channel(out, mode === 'boss' ? .6 : .7);
      next = ctx.currentTime + .016;
      schedule();
      timer = setInterval(schedule, 52);
    }
  }
  function unlock() {
    unlocked = true;
    if (silent()) return;
    if (!ctx || ctx.state === 'closed') setup();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    else if (!fx) sync();
  }
  function mute(value) {
    muted = Boolean(value);
    if (silent()) sync();
    else unlock();
  }
  function scene(name) {
    if (!Object.hasOwn(bpm, name) || name === mode) return;
    stopBand();
    if (name !== 'pause' && mode !== 'pause') step = 0;
    mode = name;
    sync();
  }

  function play(id) {
    if (!fx || silent() || !Object.hasOwn(limits, id)) return;
    const t = ctx.currentTime + .003;
    const elapsed = t - (recent[id] ?? -Infinity);
    if (elapsed < limits[id]) return;
    recent[id] = t;
    // Let the first transient through, then soften busy combinations. Alerts and
    // level-ups bypass this bus trim so they still read in a crowded fight.
    let trim = 1, bend = 1;
    if (frequent.has(id)) {
      density *= Math.exp(-12 * (t - lastTrigger));
      trim = (.62 + .38 * Math.min(1, elapsed / .4)) / Math.sqrt(1 + .23 * density);
      density += 1;
      lastTrigger = t;
      bend = 1 + ((++strikeNumber * 3) % 7 - 3) * .016;
    }
    const slide = (type, low, high, len, amp, wait = 0, pan = 0, attack = .003) =>
      voice(fx, type, t + wait, low, high, len, amp * trim, attack, pan);
    function run(notes, gap, len, amp, type = 'pluck') {
      notes.forEach((n, i) => slide(type, pitch(n), pitch(n), len, amp, gap * i));
    }
    switch (id) {
      case 'click': slide('triangle', 680, 340, .064, .1); break;
      case 'select': run([69,74], .045, .114, .096); break;
      case 'start': run([50,57,62,65,69,74], .053, .235, .136, 'lead'); break;
      case 'slash':
        // Accelerating air, the heavy body of the blade, then a low trailing swish.
        slide('noise', 400, 3400, .068, .192, 0, -.16, .023);
        slide('bass', 220 * bend, 48, .122, .148, .023, 0, .009);
        slide('noise', 2790, 235, .149, .204, .032, .16);
        break;
      case 'clang':
        slide('noise', 5200, 1050, .042, .207, 0, 0, .001);
        slide('triangle', 268, 90, .065, .113);
        // Slightly inharmonic ringing partials evoke steel rather than a chord.
        slide('sine', 938 * bend, 928 * bend, .151, .073, .002);
        slide('sine', 1589 * bend, 1577 * bend, .083, .039, .002);
        break;
      case 'draw':
        slide('noise', 750, 1720, .106, .075, 0, -.06, .025);
        slide('reed', 207, 329, .093, .033, .008, 0, .021);
        break;
      case 'arrow':
        slide('pluck', 585 * bend, 338 * bend, .075, .104, 0, 0, .001);
        slide('triangle', 319 * bend, 382 * bend, .073, .046, .028);
        slide('noise', 4300, 1490, .081, .12, .012, .14, .009);
        break;
      case 'impact':
        slide('noise', 2830, 445, .046, .162, 0, 0, .001);
        slide('bass', 233 * bend, 78, .064, .118);
        slide('triangle', 476 * bend, 325, .046, .038, .023);
        break;
      case 'throw':
        slide('noise', 750, 3450, .064, .13, 0, -.09, .012);
        slide('reed', 490 * bend, 113, .069, .07, .016, .09);
        break;
      case 'holy':
        slide('noise', 880, 4900, .113, .082, 0, 0, .026);
        slide('reed', 294, 880, .088, .074);
        slide('triangle', 587, 587, .17, .065, .037, -.18);
        slide('sine', 880, 880, .155, .051, .067, .18);
        break;
      case 'scythe':
        slide('noise', 1730, 285, .19, .146, 0, -.22, .014);
        slide('reed', 466 * bend, 108, .184, .083, 0, -.09);
        slide('triangle', 205, 598 * bend, .113, .056, .096, .24, .023);
        break;
      case 'graze':
        slide('noise', 4550, 525, .126, .129, 0, -.35);
        slide('sine', 392, 1175, .104, .09, .018, .18, .015);
        slide('sine', 1175, 1175, .116, .048, .097, .36);
        break;
      case 'danger':
        // One heartbeat per accepted trigger. No independent heartbeat timer.
        slide('bass', 116, 54, .134, .157, 0, 0, .012);
        slide('bass', 96, 51, .123, .117, .154, 0, .009);
        break;
      case 'shot': slide('reed', 624, 157, .068, .077); break;
      case 'kill':
        slide('bass', 132 + (++variant % 4) * 16, 48, .087, .104);
        slide('noise', 1340, 435, .06, .12);
        break;
      case 'coin': run([83,88], .048, .081, .056, 'triangle'); break;
      case 'gem': {
        sparkle = elapsed < .29 ? (sparkle + 1) % 6 : 0;
        const hz = pitch([62,65,69,72,74,77][sparkle]);
        slide('sine', hz * .83, hz, .03, .052);
        slide('triangle', hz, hz, .087, .07, .017);
        break;
      }
      case 'hit':
        slide('noise', 2600, 190, .17, .31);
        slide('lead', 200, 61, .171, .196);
        break;
      case 'level': run([62,69,74,77], .05, .15, .117); break;
      case 'heal': run([69,74,77,81], .072, .237, .094, 'triangle'); break;
      case 'blast':
        slide('sine', 136, 35, .36, .269);
        slide('noise', 1600, 113, .48, .31);
        break;
      case 'bolt':
        slide('noise', 6150, 725, .149, .185);
        slide('reed', 1160, 153, .087, .071);
        slide('reed', 705, 94, .072, .06, .072);
        break;
      case 'boss':
        for (const hz of [73.42,110]) slide('bass', hz * .55, hz, .68, .129);
        slide('noise', 92, 1500, .67, .19);
        break;
      case 'relic': run([50,57,62,69,74,77,81], .054, .24, .112); break;
      case 'unlock': run([65,69,72,77,76,79,81], .083, .225, .133, 'reed'); break;
      case 'lose': run([65,64,61,57,50], .169, .35, .14, 'reed'); break;
      case 'win': run([62,66,69,74,69,74,78,81], .096, .283, .128, 'lead'); break;
    }
  }
  document.addEventListener('visibilitychange', () => silent() ? sync() : unlock());
  window.NightAudio = {unlock, mute, scene, play};
})();
