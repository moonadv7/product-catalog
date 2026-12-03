// «ليش بايوني؟» — a beat-driven brand film from Bayouni's own photos, illustrations and words.
// Every time is a beat of the music (Hazy After Hours, Mixkit, 65 BPM, used from 22.584 s).
import React from 'react';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, getRemotionEnvironment, staticFile, useCurrentFrame} from 'remotion';
import CFG from './config.json';

const C: any = CFG;
const W = 1080, H = 1920, FPS = 60;
export const BEAT = 60 / 65;
export const MUSIC_START = 22.584;
export const DUR = 22.7;
const B = (k: number) => k * BEAT;

let fontsStarted = false;
const loadFonts = () => {
  if (fontsStarted) return;
  fontsStarted = true;
  const h = delayRender('fonts');
  Promise.all((C.fonts as any[]).map((f) =>
    new FontFace(f.family, `url(${staticFile(f.file)})`, {weight: String(f.weight), ...(f.range ? {unicodeRange: f.range} : {})}).load().then((l) => document.fonts.add(l))))
    .then(() => continueRender(h)).catch(() => continueRender(h));
};
loadFonts();

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const eIO = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const eOut = (p: number) => 1 - Math.pow(1 - p, 3);
const spring = (t: number, t0: number, f = 2.2, z = 0.62) => {
  const d = t - t0;
  if (d <= 0) return 0;
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * d) * (Math.cos(wd * d) + ((z * w) / wd) * Math.sin(wd * d));
};
const rise = (t: number, t0: number, dy = 60) => { const a = spring(t, t0, 2.2, 0.72); return {opacity: clamp(a * 1.4), transform: `translateY(${(1 - clamp(a, 0, 1.1)) * dy}px)`}; };

const NAVY = '#0b4a95', BLUE = '#0a55a7', SUB = '#4d6a8f', FONT = 'Almarai';

// ─── timeline (beats) ─────────────────────────────────────────────────────────
export const T = {
  logo: 0.08, w1: 0.32, w2: B(1) - 0.04,
  catStart: B(2), cats: [2, 3, 4, 5, 6, 7].map(B), catLine2: B(4),
  drop: B(8), reasons: [8, 10, 12, 14, 16].map(B),
  list: B(18), slash: [B(19.5), B(19.5) + 0.42], split: [B(19.5) + 0.3, B(19.5) + 0.95],
  end1: B(20) + 0.25, end2: B(21), endSub: B(22), url: B(22) + 0.35,
};

const CATS = ['bf/cat1.jpg', 'bf/cat6.jpg', 'bf/cat3.jpg', 'bf/cat2.jpg', 'bf/cat7.jpg', 'bf/cat4.jpg'];
const REASONS = [
  {img: 'bf/store.png', icon: 'pin', title: 'فرع', num: 16, sub: 'في المنطقة الشرقية', iw: 560},
  {img: 'bf/truck.png', icon: 'truck', title: 'توصيل سريع وآمن', sub: 'لأن راحتك تهمنا', iw: 560},
  {img: 'bf/box.png', icon: 'back', title: 'ترجيع سهل', sub: 'إرجاع بسيط وسريع', iw: 400},
  {img: 'bf/shield.png', icon: 'shield', title: 'منتجات مضمونة', sub: 'جودة مضمونة بالكامل', iw: 300},
  {img: 'bf/headset.png', icon: 'headset', title: 'خدمة ما بعد البيع', sub: 'دعم مستمر لرضاك', iw: 320},
];

// simple white glyphs for their blue circles (the same five ideas as their own icons)
const Glyph: React.FC<{k: string; s: number}> = ({k, s}) => {
  const p = {fill: 'none', stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={s} height={s} viewBox="0 0 24 24">
      {k === 'pin' && <><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" fill="#fff" /><circle cx="12" cy="10" r="2.4" fill={BLUE} /></>}
      {k === 'truck' && <><path d="M2.5 7h11v8.5h-11zM13.5 10h4l3 3v2.5h-7z" {...p} /><circle cx="6.5" cy="17" r="1.6" fill="#fff" /><circle cx="17" cy="17" r="1.6" fill="#fff" /></>}
      {k === 'back' && <path d="M9 6 4.5 10.5 9 15M5 10.5h8.5a5.5 5.5 0 0 1 0 11H10" {...p} strokeWidth={2.4} />}
      {k === 'shield' && <><path d="M12 2.8 19.5 5.5v6c0 4.6-3.2 8.2-7.5 9.7-4.3-1.5-7.5-5.1-7.5-9.7v-6z" {...p} /><path d="m8.6 12 2.4 2.4 4.6-4.8" {...p} strokeWidth={2.4} /></>}
      {k === 'headset' && <><path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2" {...p} /><rect x="3.5" y="13" width="3.5" height="5.5" rx="1.4" fill="#fff" /><rect x="17" y="13" width="3.5" height="5.5" rx="1.4" fill="#fff" /><path d="M19 18.5c0 2-2 2.8-5 2.8" {...p} /></>}
    </svg>
  );
};
const Circle: React.FC<{k: string; s: number; style?: React.CSSProperties}> = ({k, s, style}) => (
  <div style={{width: s, height: s, borderRadius: s, background: `radial-gradient(circle at 35% 30%, #2a78d0, ${BLUE} 60%, #073f80)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 10px 24px rgba(10,60,130,.35), inset 0 2px 0 rgba(255,255,255,.25)', flexShrink: 0, ...style}}><Glyph k={k} s={s * 0.56} /></div>
);

// the backdrop: their own hero art (sky, clouds, columns), softly blurred, drifting for the whole film
const Backdrop: React.FC<{t: number; dim?: number}> = ({t, dim = 0}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img src={staticFile('bf/bg.png')} style={{position: 'absolute', inset: 0, width: W, height: H, transform: `scale(${1.06 + t * 0.004}) translateY(${-t * 3}px)`}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,255,255,.5), rgba(255,255,255,.3) 45%, rgba(225,236,250,.55))'}} />
    {dim > 0 && <AbsoluteFill style={{background: `rgba(9,55,118,${0.86 * dim})`}} />}
  </AbsoluteFill>
);

// a soft light sweep across a box (chrome / glass glint)
const Glint: React.FC<{t: number; at: number; dur?: number; r?: number}> = ({t, at, dur = 0.7, r = 0}) => {
  const q = prog(t, at, at + dur);
  if (q <= 0 || q >= 1) return null;
  return <div style={{position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: -200, bottom: -200, width: 220, left: `${lerp(-30, 120, eIO(q))}%`, transform: 'rotate(18deg)',
      background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.55), rgba(255,255,255,0))'}} />
  </div>;
};

// ─── 1. the question ─────────────────────────────────────────────────────────
const Intro: React.FC<{t: number}> = ({t}) => {
  const out = eIO(prog(t, T.catStart - 0.12, T.catStart + 0.3));
  const logo = spring(t, T.logo, 1.8, 0.7);
  return (
    <AbsoluteFill style={{transform: `translateY(${-out * 520}px) scale(${lerp(1, 0.8, out)})`, opacity: 1 - out}}>
      <div style={{position: 'absolute', left: W / 2 - 300, top: 470, width: 600, height: 324, opacity: clamp(logo * 1.5), transform: `scale(${lerp(0.82, 1, clamp(logo, 0, 1.05))})`}}>
        <Img src={staticFile('brand/logo_big.png')} style={{width: 600}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', direction: 'rtl', font: `800 150px/1.3 ${FONT}`, color: NAVY,
        textShadow: '0 4px 30px rgba(255,255,255,.9)'}}>
        <span style={{display: 'inline-block', ...rise(t, T.w1, 90)}}>ليش</span>{' '}
        <span style={{display: 'inline-block', ...rise(t, T.w2, 90)}}>بايوني؟</span>
      </div>
      <Img src={staticFile('brand/wave.png')} style={{position: 'absolute', left: W / 2 - 230, top: 1150, width: 460,
        clipPath: `inset(0 0 0 ${(1 - eOut(prog(t, T.w2 + 0.25, T.w2 + 0.85))) * 100}%)`}} />
    </AbsoluteFill>
  );
};

// ─── 2. their categories, one per beat ───────────────────────────────────────
const CARD = 900, CY = 1090;
const Cats: React.FC<{t: number}> = ({t}) => {
  const enter = spring(t, T.catStart - 0.05, 1.9, 0.78);
  const leave = eIO(prog(t, T.drop - 0.2, T.drop + 0.25));
  let i = 0;
  for (let k = 0; k < CATS.length; k++) if (t >= T.cats[k]) i = k;
  const sw = eIO(prog(t, T.cats[i], T.cats[i] + 0.38));
  const photo = (k: number, x: number, s: number) => k >= 0 && k < CATS.length && (
    <div key={k} style={{position: 'absolute', inset: 0, transform: `translateX(${x}px) scale(${s})`}}>
      <Img src={staticFile(CATS[k])} style={{width: CARD, height: CARD, objectFit: 'cover', transform: `scale(${1.08 - 0.06 * prog(t, T.cats[k], T.cats[k] + BEAT * 1.4)})`}} />
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: clamp(enter * 1.5) * (1 - leave)}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', direction: 'rtl', font: `800 100px/1.35 ${FONT}`, color: NAVY,
        transform: `translateY(${-leave * 200}px)`, opacity: 1 - prog(t, T.drop - 0.3, T.drop - 0.08)}}>
        <div style={rise(t, T.catStart + 0.05)}>تصاميم استثنائية</div>
        <div style={{...rise(t, T.catLine2), color: BLUE}}>وأناقة تدوم</div>
      </div>
      <div style={{position: 'absolute', left: W / 2 - CARD / 2, top: CY - CARD / 2 + 60, width: CARD, height: CARD, borderRadius: 60, overflow: 'hidden',
        boxShadow: '0 40px 80px rgba(20,50,100,.35)', background: '#dfe6ee',
        transform: `translateY(${(1 - clamp(enter, 0, 1.1)) * 700 + leave * -260}px) scale(${lerp(0.86, 1, clamp(enter, 0, 1)) * lerp(1, 0.72, leave)})`}}>
        {sw < 1 && photo(i - 1, -sw * CARD * 0.35, lerp(1, 0.92, sw))}
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(i === 0 ? 0 : (1 - sw) * CARD)}px)`, boxShadow: '-30px 0 60px rgba(0,0,0,.25)'}}>{photo(i, 0, 1)}</div>
        <Glint t={t} at={T.cats[i] + 0.25} r={60} />
      </div>
    </AbsoluteFill>
  );
};

// ─── 3. the five reasons, in their words ─────────────────────────────────────
const RCARD = {w: 940, h: 980, top: 500};
const Odo: React.FC<{t: number; at: number; to: number}> = ({t, at, to}) => {
  const n = Math.round(lerp(1, to, eOut(prog(t, at, at + 0.75))));
  return <span style={{font: `800 230px/1 ${FONT}`, color: NAVY, letterSpacing: -4}}>{n}</span>;
};
const ReasonCard: React.FC<{t: number; k: number}> = ({t, k}) => {
  const r = REASONS[k], at = T.reasons[k];
  const ill = spring(t, at + 0.08, 1.8, 0.6), ic = spring(t, at + 0.16, 2.4, 0.5);
  return (
    <div style={{position: 'absolute', left: W / 2 - RCARD.w / 2, top: RCARD.top, width: RCARD.w, height: RCARD.h, borderRadius: 70,
      background: 'linear-gradient(180deg, rgba(246,248,251,.96), rgba(232,237,244,.96))', boxShadow: '0 50px 100px rgba(15,45,95,.32), inset 0 2px 0 #fff', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, height: 470, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Img src={staticFile(r.img)} style={{width: r.iw, opacity: clamp(ill * 1.6), transform: `translateY(${(1 - clamp(ill, 0, 1.1)) * 120}px) scale(${lerp(0.7, 1, clamp(ill, 0, 1.08))})`}} />
      </div>
      <Circle k={r.icon} s={170} style={{position: 'absolute', right: 60, top: 60, transform: `scale(${clamp(ic, 0, 1.15)}) rotate(${(1 - clamp(ic, 0, 1)) * -40}deg)`}} />
      <div style={{position: 'absolute', left: 50, right: 50, top: 580, textAlign: 'center', direction: 'rtl'}}>
        {r.num ? (
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26, ...rise(t, at + 0.2)}}>
            <Odo t={t} at={at + 0.2} to={r.num} /><span style={{font: `800 110px/1 ${FONT}`, color: NAVY}}>{r.title}</span>
          </div>
        ) : <div style={{font: `800 86px/1.3 ${FONT}`, color: NAVY, whiteSpace: 'nowrap', ...rise(t, at + 0.2)}}>{r.title}</div>}
        <div style={{font: `700 62px/1.4 ${FONT}`, color: SUB, marginTop: r.num ? 34 : 30, ...rise(t, at + 0.34)}}>{r.sub}</div>
      </div>
      <Glint t={t} at={at + 0.5} dur={0.8} r={70} />
    </div>
  );
};
const Reasons: React.FC<{t: number}> = ({t}) => {
  let k = 0;
  for (let j = 0; j < REASONS.length; j++) if (t >= T.reasons[j]) k = j;
  const sw = eIO(prog(t, T.reasons[k], T.reasons[k] + 0.42));
  const leave = eIO(prog(t, T.list - 0.12, T.list + 0.3));
  const head = rise(t, T.drop + 0.12, 40);
  return (
    <AbsoluteFill>
      {k > 0 && sw < 1 && (
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${-sw * 1300}px) scale(${lerp(1, 0.85, sw)})`, opacity: 1 - prog(sw, 0, 0.55)}}><ReasonCard t={t} k={k - 1} /></div>
      )}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - (k === 0 ? clamp(spring(t, T.reasons[0] - 0.05, 1.9, 0.8), 0, 1.05) : sw)) * 1400 - leave * 1500}px)`}}>
        <ReasonCard t={t} k={k} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', direction: 'rtl', font: `800 90px/1.3 ${FONT}`, color: NAVY,
        opacity: (head.opacity as number) * (1 - leave)}}>ليش بايوني؟</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center', gap: 16, opacity: 1 - leave}}>
        {REASONS.map((_, j) => <div key={j} style={{width: j === k ? 54 : 16, height: 16, borderRadius: 8, background: j <= k ? BLUE : 'rgba(11,74,149,.25)'}} />)}
      </div>
    </AbsoluteFill>
  );
};

// ─── 4. all five at once, like their own list ────────────────────────────────
const ROW = {w: 940, h: 200, gap: 26, top: 400};
const List: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', direction: 'rtl', font: `800 90px/1.3 ${FONT}`, color: NAVY, ...rise(t, T.list, 30)}}>مع بايوني</div>
    {REASONS.map((r, j) => {
      const a = spring(t, T.list + 0.05 + j * 0.08, 2, 0.72);
      return (
        <div key={j} style={{position: 'absolute', left: W / 2 - ROW.w / 2, top: ROW.top + j * (ROW.h + ROW.gap), width: ROW.w, height: ROW.h, borderRadius: 44,
          background: 'linear-gradient(180deg, rgba(246,248,251,.97), rgba(233,238,245,.97))', boxShadow: '0 18px 40px rgba(15,45,95,.22), inset 0 2px 0 #fff',
          display: 'flex', alignItems: 'center', direction: 'rtl', padding: '0 34px', gap: 30, opacity: clamp(a * 1.5), transform: `translateY(${(1 - clamp(a, 0, 1.08)) * 500}px)`}}>
          <Circle k={r.icon} s={130} />
          <div style={{flex: 1}}>
            <div style={{font: `800 ${r.num ? 60 : 50}px/1.25 ${FONT}`, whiteSpace: 'nowrap', color: NAVY}}>{r.num ? `${r.num} ${r.title}` : r.title}</div>
            <div style={{font: `700 38px/1.4 ${FONT}`, color: SUB}}>{r.sub}</div>
          </div>
          <div style={{width: 210, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Img src={staticFile(r.img)} style={{maxWidth: 205, maxHeight: 160}} />
          </div>
        </div>
      );
    })}
  </AbsoluteFill>
);

// ─── 5. their wave cuts it open onto the closing line ────────────────────────
const P1 = {x: -120, y: H * 0.80}, P2 = {x: W + 120, y: H * 0.16};
const EndText: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Img src={staticFile('brand/logo_dark.png')} style={{position: 'absolute', left: W / 2 - 250, top: 330, width: 500, ...rise(t, T.end1 - 0.15, 40)}} />
    <div style={{position: 'absolute', left: 40, right: 40, top: 700, textAlign: 'center', direction: 'rtl', color: '#fff'}}>
      <div style={{font: `800 130px/1.3 ${FONT}`, ...rise(t, T.end1)}}>أسعار أقل ..</div>
      <div style={{font: `800 168px/1.3 ${FONT}`, ...rise(t, T.end2)}}>وثقة <span style={{color: '#9cc3f5'}}>أكبر</span></div>
      <div style={{font: `700 52px/1.55 ${FONT}`, color: '#e6eefa', marginTop: 46, ...rise(t, T.endSub)}}>{`16 فرع في المنطقة الشرقية\nوتوصيل سريع وآمن لباب بيتك`.split('\n').map((s, i) => <div key={i}>{s}</div>)}</div>
      <div style={{display: 'inline-block', marginTop: 56, padding: '18px 44px', borderRadius: 60, background: 'rgba(255,255,255,.14)', border: '2px solid rgba(255,255,255,.35)',
        font: `700 54px ${FONT}`, direction: 'ltr', ...rise(t, T.url)}}>bayounishop.com.sa</div>
    </div>
  </AbsoluteFill>
);
const Slash: React.FC<{t: number; top: React.ReactNode}> = ({t, top}) => {
  const q = prog(t, T.slash[0], T.slash[1]);
  const sx = lerp(P1.x, P2.x, eIO(q)), sy = lerp(P1.y, P2.y, eIO(q));
  const ang = (Math.atan2(P2.y - P1.y, P2.x - P1.x) * 180) / Math.PI, len = Math.hypot(sx - P1.x, sy - P1.y);
  const sp = eIO(prog(t, T.split[0], T.split[1]));
  const n = Math.hypot(P2.x - P1.x, P2.y - P1.y), nx = -(P2.y - P1.y) / n, ny = (P2.x - P1.x) / n;
  const yl = P1.y + ((0 - P1.x) * (P2.y - P1.y)) / (P2.x - P1.x), yr = P1.y + ((W - P1.x) * (P2.y - P1.y)) / (P2.x - P1.x);
  const d = sp * 1500;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {sp > 0 && <><Backdrop t={t} dim={1} /><EndText t={t} /></>}
      <AbsoluteFill style={{clipPath: `polygon(0 0, ${W}px 0, ${W}px ${yr}px, 0 ${yl}px)`, transform: `translate(${-nx * d}px, ${-ny * d}px) rotate(${-4 * sp}deg)`}}>{top}</AbsoluteFill>
      <AbsoluteFill style={{clipPath: `polygon(0 ${yl}px, ${W}px ${yr}px, ${W}px ${H}px, 0 ${H}px)`, transform: `translate(${nx * d}px, ${ny * d}px) rotate(${-4 * sp}deg)`}}>{top}</AbsoluteFill>
      {q > 0 && <div style={{position: 'absolute', left: P1.x, top: P1.y - 4, width: len, height: 8, transformOrigin: '0 50%', transform: `rotate(${ang}deg)`,
        background: 'linear-gradient(90deg, transparent, #bcd3f0 30%, #fff)', boxShadow: '0 0 22px 5px #9cc3f5', opacity: 1 - sp * 1.6}} />}
      {q > 0 && q < 1 && <Img src={staticFile('brand/wave.png')} style={{position: 'absolute', left: sx - 280, top: sy - 44, width: 560, transformOrigin: '50% 50%',
        transform: `rotate(${ang}deg) scale(${lerp(0.7, 1.15, Math.sin(Math.PI * q))})`, filter: 'drop-shadow(0 0 18px #9cc3f5)'}} />}
    </AbsoluteFill>
  );
};

// ─── the film ────────────────────────────────────────────────────────────────
const Scene: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Backdrop t={t} />
    {t < T.catStart + 0.35 && <Intro t={t} />}
    {t >= T.catStart - 0.1 && t < T.drop + 0.3 && <Cats t={t} />}
    {t >= T.drop - 0.1 && t < T.list + 0.35 && <Reasons t={t} />}
    {t >= T.list - 0.05 && <List t={t} />}
  </AbsoluteFill>
);
const Film: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < T.slash[0]) return <Scene t={t} />;
  if (t < T.split[1]) return <Slash t={t} top={<Scene t={T.slash[0]} />} />;
  return <AbsoluteFill><Backdrop t={t} dim={1} /><EndText t={t} /></AbsoluteFill>;
};
const FAST: [number, number][] = [
  ...T.cats.slice(1).map((c) => [c, c + 0.38] as [number, number]), [T.catStart - 0.12, T.catStart + 0.35],
  ...T.reasons.map((c) => [c - 0.05, c + 0.45] as [number, number]), [T.list - 0.12, T.list + 0.5], [T.slash[0], T.split[1]],
];
export const Why: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const env = getRemotionEnvironment();
  const fast = FAST.some(([a, b]) => t >= a && t < b);
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      {env.isRendering && fast ? <CameraMotionBlur shutterAngle={180} samples={6}><Film /></CameraMotionBlur> : <Film />}
      {!env.isRendering && <Audio src={staticFile('why_mix.wav')} />}
    </AbsoluteFill>
  );
};
