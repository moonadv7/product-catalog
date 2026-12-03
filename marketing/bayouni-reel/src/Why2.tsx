// «ليش بايوني؟» v2 — one design system: a 96 px grid, a type scale, navy / paper / one accent, one focal point per frame.
// Times are beats of the music (Hazy After Hours, Mixkit, 65 BPM, used from 22.584 s), same mix as v1.
import React from 'react';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, getRemotionEnvironment, staticFile, useCurrentFrame} from 'remotion';
import CFG from './config.json';

const C: any = CFG;
const W = 1080, H = 1920, FPS = 60;
export const DUR2 = 22.7;
const BEAT = 60 / 65, B = (k: number) => k * BEAT;

let fontsStarted = false;
(() => {
  if (fontsStarted) return;
  fontsStarted = true;
  const h = delayRender('fonts');
  Promise.all((C.fonts as any[]).map((f) =>
    new FontFace(f.family, `url(${staticFile(f.file)})`, {weight: String(f.weight), ...(f.range ? {unicodeRange: f.range} : {})}).load().then((l) => document.fonts.add(l))))
    .then(() => continueRender(h)).catch(() => continueRender(h));
})();

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const eIO = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const eOut = (p: number) => 1 - Math.pow(1 - p, 4);
const eIn = (p: number) => p * p * p;

// ─── the system ──────────────────────────────────────────────────────────────
const M = 96;                                     // side margin
const TYPE = {hero: 250, h1: 150, h2: 112, h3: 72, body: 52, label: 34};
const INK = '#061a3d', DEEP = '#0b3a78', BLUE = '#1772d0', SKY = '#9cc3f5', PAPER = '#f3f6fa', MUTED_D = 'rgba(255,255,255,.62)', MUTED_L = '#5b6f8c';
const F = 'Almarai';

// a line that rises out of its own mask
const Line: React.FC<{t: number; at: number; out?: number; size: number; color: string; weight?: number; children: React.ReactNode; style?: React.CSSProperties}> =
  ({t, at, out = 1e9, size, color, weight = 800, children, style}) => {
    const a = eOut(prog(t, at, at + 0.55)), o = eIn(prog(t, out, out + 0.3));
    return (
      <div style={{overflow: 'hidden', padding: `${size * 0.12}px 0 ${size * 0.22}px`, margin: `${-size * 0.12}px 0 ${-size * 0.22}px`, ...style}}>
        <div style={{font: `${weight} ${size}px/1.12 ${F}`, color, whiteSpace: 'nowrap', opacity: prog(t, at, at + 0.12), transform: `translateY(${(1 - a) * 115 - o * 115}%)`}}>{children}</div>
      </div>
    );
  };
const Label: React.FC<{t: number; at: number; color: string; children: React.ReactNode}> = ({t, at, color, children}) => (
  <div style={{font: `700 ${TYPE.label}px ${F}`, letterSpacing: 6, color, direction: 'ltr', opacity: prog(t, at, at + 0.3), transform: `translateX(${(1 - eOut(prog(t, at, at + 0.5))) * 40}px)`}}>{children}</div>
);
const Rule: React.FC<{t: number; at: number; color: string; w?: number}> = ({t, at, color, w = 140}) => (
  <div style={{height: 6, width: w * eOut(prog(t, at, at + 0.5)), background: color, borderRadius: 3, marginLeft: 'auto'}} />
);
const Grain: React.FC<{o?: number}> = ({o = 0.05}) => <Img src={staticFile('bf/grain.png')} style={{position: 'absolute', inset: 0, width: W, height: H, opacity: o, mixBlendMode: 'overlay'}} />;
const Dark: React.FC<{t: number; x?: number; y?: number}> = ({t, x = 50, y = 46}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 55% at ${x}% ${y + Math.sin(t * 0.6) * 2}%, #154a92 0%, ${DEEP} 35%, ${INK} 80%)`}}><Grain /></AbsoluteFill>
);
const Light: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 60% at 50% ${40 + Math.sin(t * 0.5) * 2}%, #ffffff 0%, ${PAPER} 55%, #e3eaf3 100%)`}}>
    <Img src={staticFile('brand/wave.png')} style={{position: 'absolute', left: -160, top: 1380, width: 1400, opacity: 0.07, transform: `translateX(${-t * 6}px)`}} />
    <Grain o={0.035} />
  </AbsoluteFill>
);

// line icons that draw themselves
const ICONS: Record<string, string[]> = {
  pin: ['M12 21.5s-7-6.6-7-11.6a7 7 0 0 1 14 0c0 5-7 11.6-7 11.6z', 'M12 7.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z'],
  truck: ['M1.8 6.5h12.4v9.8H1.8z', 'M14.2 9.6h4.3l3.3 3.4v3.3h-7.6', 'M6.4 18.3a1.8 1.8 0 1 1 0-.01', 'M17.6 18.3a1.8 1.8 0 1 1 0-.01'],
  back: ['M8.5 5.5 4 10l4.5 4.5', 'M4.5 10h9.5a5.5 5.5 0 0 1 0 11H9'],
  shield: ['M12 2.6 20 5.6v6.2c0 4.9-3.4 8.5-8 10.1-4.6-1.6-8-5.2-8-10.1V5.6z', 'm8.3 12.1 2.6 2.6 4.9-5'],
  headset: ['M4 14.5V12a8 8 0 0 1 16 0v2.5', 'M3.4 13.4h3.4v6H3.4zM17.2 13.4h3.4v6h-3.4z', 'M19 19.4c0 1.7-2.2 2.5-5.2 2.5'],
};
const DrawIcon: React.FC<{k: string; t: number; at: number; s: number; color: string}> = ({k, t, at, s, color}) => {
  const q = eIO(prog(t, at, at + 0.8));
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" style={{overflow: 'visible'}}>
      {ICONS[k].map((d, i) => <path key={i} d={d} pathLength={1} fill="none" stroke={color} strokeWidth={1.15} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="1 1" strokeDashoffset={1 - clamp(q * 1.25 - i * 0.12)} />)}
    </svg>
  );
};

// ─── timeline ────────────────────────────────────────────────────────────────
const T = {
  q1: 0.22, q2: B(1) - 0.05, qOut: B(2) - 0.3,
  prods: [B(2), B(4), B(6)], drop: B(8), reasons: [8, 10, 12, 14, 16].map(B), family: B(18),
  slash: [B(19.5), B(19.5) + 0.42], split: [B(19.5) + 0.3, B(19.5) + 0.95], end1: B(20) + 0.25, end2: B(21), endSub: B(22) - 0.2, url: B(22) + 0.2,
};

// ─── 1. the question, big, on navy ───────────────────────────────────────────
const Question: React.FC<{t: number}> = ({t}) => {
  const push = 1 + t * 0.018;
  return (
    <AbsoluteFill>
      <Dark t={t} x={70} y={40} />
      <Img src={staticFile('brand/logo_dark.png')} style={{position: 'absolute', right: M - 20, top: 210, width: 250, opacity: prog(t, 0.05, 0.4) * (1 - prog(t, T.qOut, T.qOut + 0.3))}} />
      <div style={{position: 'absolute', right: M, left: M, top: 640, direction: 'rtl', transform: `scale(${push})`, transformOrigin: '100% 50%'}}>
        <Line t={t} at={T.q1} out={T.qOut} size={TYPE.hero + 40} color="#fff">ليش</Line>
        <Line t={t} at={T.q2} out={T.qOut + 0.06} size={TYPE.hero} color={SKY}>بايوني؟</Line>
        <div style={{marginTop: 54, opacity: 1 - prog(t, T.qOut, T.qOut + 0.2)}}><Rule t={t} at={T.q2 + 0.3} color={BLUE} w={160} /></div>
        <div style={{marginTop: 34}}><Line t={t} at={T.q2 + 0.4} out={T.qOut} size={TYPE.body} color={MUTED_D} weight={400}>بايوني للأدوات الصحية</Line></div>
      </div>
    </AbsoluteFill>
  );
};

// ─── 2. three products, studio-lit, one per two beats ────────────────────────
const PRODS = [
  {img: 'products/mixer_c.png', h: 860, ghost: 'خلاطات', cat: 'الخلاطات', line: 'تصاميم استثنائية', n: '01', dx: -40, fade: 0, refl: false},
  {img: 'products/shower_c.png', h: 700, ghost: 'شاور', cat: 'أنظمة الشاور', line: 'وأناقة تدوم', n: '02', dx: 0, fade: 0, refl: false},
  {img: 'products/toilet_c.png', h: 820, ghost: 'كراسي', cat: 'كراسي الحمام', line: 'وجودة مضمونة', n: '03', dx: 0, fade: 0, refl: true},
];
const Product: React.FC<{t: number; i: number; enter: number; leave: number}> = ({t, i, enter, leave}) => {
  const p = PRODS[i], at = T.prods[i];
  const e = eOut(enter), l = eIn(leave), local = t - at;
  const x = (1 - e) * 700 - l * 900, s = lerp(0.9, 1, e) * (1 + local * 0.02);
  const blur = Math.max(1 - e, l) * 10;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 330, right: -60, font: `800 360px/1 ${F}`, color: 'transparent', WebkitTextStroke: '2px rgba(255,255,255,.12)', whiteSpace: 'nowrap', direction: 'rtl',
        transform: `translateX(${(1 - e) * 300 - l * 400 - local * 40}px)`, opacity: e * (1 - l)}}>{p.ghost}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 360, height: p.h, display: 'flex', justifyContent: 'center', transform: `translateX(${x + p.dx}px) scale(${s})`, filter: `blur(${blur}px)`}}>
        <div style={{position: 'relative'}}>
          <Img src={staticFile(p.img)} style={{height: p.h, filter: 'drop-shadow(0 40px 50px rgba(0,0,0,.45))', ...(p.fade ? {WebkitMaskImage: `linear-gradient(0deg, transparent 0%, #000 ${p.fade * 100}%)`} : {})}} />
          {p.refl && <Img src={staticFile(p.img)} style={{position: 'absolute', left: 0, top: p.h - 6, height: p.h, transform: 'scaleY(-1)', opacity: 0.16,
            WebkitMaskImage: 'linear-gradient(0deg, transparent 72%, #000 100%)'}} />}
          <Glint t={t} at={at + 0.45} mask={p.img} />
        </div>
      </div>
      <div style={{position: 'absolute', right: M, left: M, top: 1395, direction: 'rtl', opacity: 1 - l}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <Line t={t} at={at + 0.15} size={TYPE.body} color={SKY} weight={700}>{p.cat}</Line>
          <Label t={t} at={at + 0.2} color={MUTED_D}>{p.n} / 03</Label>
        </div>
        <div style={{marginTop: 26}}><Line t={t} at={at + 0.25} size={TYPE.h2} color="#fff">{p.line}</Line></div>
      </div>
    </AbsoluteFill>
  );
};
const Glint: React.FC<{t: number; at: number; mask: string}> = ({t, at, mask}) => {
  const q = prog(t, at, at + 0.8);
  if (q <= 0 || q >= 1) return null;
  return <div style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', WebkitMaskImage: `url(${staticFile(mask)})`, WebkitMaskSize: '100% 100%', background: `linear-gradient(110deg, transparent ${lerp(-20, 100, q)}%, rgba(255,255,255,.9) ${lerp(-10, 110, q)}%, transparent ${lerp(0, 120, q)}%)`}} />;
};
const Products: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Dark t={t} x={50} y={38} />
    {PRODS.map((_, i) => {
      const at = T.prods[i], next = i < 2 ? T.prods[i + 1] : T.drop;
      if (t < at - 0.05 || t > next + 0.4) return null;
      return <Product key={i} t={t} i={i} enter={prog(t, at - 0.05, at + 0.5)} leave={prog(t, next - 0.12, next + 0.28)} />;
    })}
  </AbsoluteFill>
);

// ─── 3. five reasons, editorial, alternating paper / navy ────────────────────
const REASONS = [
  {icon: 'pin', lines: ['فرع'], num: 16, sub: 'في المنطقة الشرقية'},
  {icon: 'truck', lines: ['توصيل سريع', 'وآمن'], sub: 'لأن راحتك تهمنا'},
  {icon: 'back', lines: ['ترجيع', 'سهل'], sub: 'إرجاع بسيط وسريع'},
  {icon: 'shield', lines: ['منتجات', 'مضمونة'], sub: 'جودة مضمونة بالكامل'},
  {icon: 'headset', lines: ['خدمة ما', 'بعد البيع'], sub: 'دعم مستمر لرضاك'},
];
const Reason: React.FC<{t: number; k: number}> = ({t, k}) => {
  const r = REASONS[k], at = T.reasons[k], dark = k % 2 === 1;
  const fg = dark ? '#fff' : INK, mut = dark ? MUTED_D : MUTED_L, acc = dark ? SKY : BLUE;
  const drift = (t - at) * 14;
  const count = Math.round(lerp(1, r.num ?? 0, eOut(prog(t, at + 0.1, at + 0.95))));
  return (
    <AbsoluteFill>
      {dark ? <Dark t={t} x={30} y={30} /> : <Light t={t} />}
      <div style={{position: 'absolute', left: M, right: M, top: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', direction: 'rtl'}}>
        <Line t={t} at={at + 0.05} size={TYPE.label + 8} color={mut} weight={700}>ليش بايوني؟</Line>
        <Label t={t} at={at + 0.1} color={acc}>0{k + 1} / 05</Label>
      </div>
      <div style={{position: 'absolute', right: M, top: 560 - drift * 0.3, direction: 'rtl'}}><DrawIcon k={r.icon} t={t} at={at + 0.05} s={230} color={acc} /></div>
      <div style={{position: 'absolute', right: M, left: M, top: r.num ? 800 : 900, direction: 'rtl', transform: `translateY(${-drift}px)`}}>
        {r.num ? (
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 36}}>
            <div style={{font: `800 420px/0.9 ${F}`, color: fg, letterSpacing: -10, direction: 'ltr', opacity: prog(t, at + 0.05, at + 0.3)}}>{count}</div>
            <div style={{paddingBottom: 40}}><Line t={t} at={at + 0.3} size={TYPE.h2} color={acc}>{r.lines[0]}</Line></div>
          </div>
        ) : r.lines.map((s, i) => <Line key={i} t={t} at={at + 0.12 + i * 0.1} size={TYPE.h1} color={i === r.lines.length - 1 ? acc : fg}>{s}</Line>)}
        <div style={{marginTop: 50}}><Rule t={t} at={at + 0.35} color={acc} /></div>
        <div style={{marginTop: 36}}><Line t={t} at={at + 0.42} size={r.num ? TYPE.h3 : TYPE.body + 4} color={r.num ? fg : mut} weight={r.num ? 800 : 400}>{r.sub}</Line></div>
      </div>
    </AbsoluteFill>
  );
};
// each reason opens as a circle from the bottom-left corner, on the beat
const Reasons: React.FC<{t: number}> = ({t}) => {
  let k = 0;
  for (let j = 0; j < 5; j++) if (t >= T.reasons[j]) k = j;
  const q = eIO(prog(t, T.reasons[k], T.reasons[k] + 0.5));
  return (
    <AbsoluteFill>
      {k > 0 && q < 1 && <Reason t={t} k={k - 1} />}
      <AbsoluteFill style={{clipPath: k === 0 ? undefined : `circle(${q * 2300}px at ${M}px ${H - 300}px)`}}><Reason t={t} k={k} /></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ─── 4. the family on paper ──────────────────────────────────────────────────
const Family: React.FC<{t: number}> = ({t}) => {
  const it = [{img: 'products/toilet_c.png', h: 480, x: -215}, {img: 'products/mixer_c.png', h: 500, x: 235}];
  return (
    <AbsoluteFill style={{clipPath: `circle(${eIO(prog(t, T.family, T.family + 0.5)) * 2300}px at ${M}px ${H - 300}px)`}}>
      <Light t={t} />
      <div style={{position: 'absolute', right: M, left: M, top: 300, direction: 'rtl'}}>
        <Line t={t} at={T.family + 0.1} size={TYPE.h1} color={INK}>مع بايوني</Line>
        <div style={{marginTop: 24}}><Line t={t} at={T.family + 0.22} size={TYPE.body} color={MUTED_L} weight={400}>خليك مميز… بتصاميم تدوم</Line></div>
      </div>
      {it.map((p, i) => {
        const a = eOut(prog(t, T.family + 0.15 + i * 0.09, T.family + 0.75 + i * 0.09));
        return <Img key={i} src={staticFile(p.img)} style={{position: 'absolute', left: W / 2 + p.x - 200, bottom: 430, height: p.h, width: 400, objectFit: 'contain',
          opacity: a, transform: `translateY(${(1 - a) * 200}px) scale(${1 + (t - T.family) * 0.02})`, filter: 'drop-shadow(0 30px 30px rgba(10,30,60,.25))'}} />;
      })}
    </AbsoluteFill>
  );
};

// ─── 5. their wave cuts to the end card ──────────────────────────────────────
const End: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Dark t={t} x={50} y={42} />
    <div style={{position: 'absolute', left: M, right: M, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', direction: 'rtl', textAlign: 'center'}}>
      <Img src={staticFile('brand/logo_dark.png')} style={{width: 420, opacity: prog(t, T.end1 - 0.2, T.end1 + 0.2), transform: `translateY(${(1 - eOut(prog(t, T.end1 - 0.2, T.end1 + 0.4))) * 30}px)`}} />
      <div style={{marginTop: 120}}><Line t={t} at={T.end1} size={TYPE.h2 + 18} color="#fff">أسعار أقل ..</Line></div>
      <div style={{marginTop: 10}}><Line t={t} at={T.end2} size={TYPE.h1 + 20} color="#fff">وثقة <span style={{color: SKY}}>أكبر</span></Line></div>
      <div style={{marginTop: 60, width: 160}}><Rule t={t} at={T.endSub - 0.1} color={BLUE} w={160} /></div>
      <div style={{marginTop: 50}}><Line t={t} at={T.endSub} size={TYPE.body - 6} color={MUTED_D} weight={400}>16 فرع في المنطقة الشرقية  ·  توصيل سريع وآمن</Line></div>
      <div style={{marginTop: 70, padding: '20px 48px', borderRadius: 70, border: `2px solid rgba(156,195,245,.5)`, font: `700 50px ${F}`, color: '#fff', direction: 'ltr',
        opacity: prog(t, T.url, T.url + 0.3), transform: `scale(${lerp(0.9, 1, eOut(prog(t, T.url, T.url + 0.5)))})`}}>bayounishop.com.sa</div>
    </div>
  </AbsoluteFill>
);
const P1 = {x: -120, y: H * 0.8}, P2 = {x: W + 120, y: H * 0.16};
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
      {sp > 0 && <End t={t} />}
      <AbsoluteFill style={{clipPath: `polygon(0 0, ${W}px 0, ${W}px ${yr}px, 0 ${yl}px)`, transform: `translate(${-nx * d}px, ${-ny * d}px) rotate(${-4 * sp}deg)`}}>{top}</AbsoluteFill>
      <AbsoluteFill style={{clipPath: `polygon(0 ${yl}px, ${W}px ${yr}px, ${W}px ${H}px, 0 ${H}px)`, transform: `translate(${nx * d}px, ${ny * d}px) rotate(${-4 * sp}deg)`}}>{top}</AbsoluteFill>
      {q > 0 && <div style={{position: 'absolute', left: P1.x, top: P1.y - 3, width: len, height: 6, transformOrigin: '0 50%', transform: `rotate(${ang}deg)`,
        background: `linear-gradient(90deg, transparent, ${SKY} 30%, #fff)`, boxShadow: `0 0 22px 5px ${SKY}`, opacity: 1 - sp * 1.6}} />}
      {q > 0 && q < 1 && <Img src={staticFile('brand/wave.png')} style={{position: 'absolute', left: sx - 280, top: sy - 44, width: 560, transformOrigin: '50% 50%',
        transform: `rotate(${ang}deg) scale(${lerp(0.7, 1.15, Math.sin(Math.PI * q))})`, filter: `drop-shadow(0 0 18px ${SKY})`}} />}
    </AbsoluteFill>
  );
};

const Scene: React.FC<{t: number}> = ({t}) => {
  if (t < T.prods[0]) return <Question t={t} />;
  if (t < T.drop) return <Products t={t} />;
  if (t < T.family) return <Reasons t={t} />;
  return <AbsoluteFill><Reasons t={t} /><Family t={t} /></AbsoluteFill>;
};
const Film: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < T.slash[0]) return <Scene t={t} />;
  if (t < T.split[1]) return <Slash t={t} top={<Scene t={T.slash[0]} />} />;
  return <End t={t} />;
};
const FAST: [number, number][] = [[T.prods[0] - 0.1, T.prods[0] + 0.5], [T.prods[1] - 0.15, T.prods[1] + 0.5], [T.prods[2] - 0.15, T.prods[2] + 0.5],
  [T.drop - 0.15, T.drop + 0.1], [T.slash[0], T.split[1]]];
export const Why2: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const env = getRemotionEnvironment();
  const fast = FAST.some(([a, b]) => t >= a && t < b);
  return (
    <AbsoluteFill style={{background: INK}}>
      {env.isRendering && fast ? <CameraMotionBlur shutterAngle={180} samples={6}><Film /></CameraMotionBlur> : <Film />}
      {!env.isRendering && <Audio src={staticFile('why_mix.wav')} />}
    </AbsoluteFill>
  );
};
