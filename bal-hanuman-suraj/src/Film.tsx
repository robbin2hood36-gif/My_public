import React from "react";
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame} from "remotion";
import cuts from "./cuts.json";
const c = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const at = (k: string) => (cuts as unknown as Record<string, number[]>)[k][0];
const end = (k: string) => (cuts as unknown as Record<string, number[]>)[k][1];

// long tapered speed streaks that race down-left along the flight line, behind nothing important: they stay off the centre
const Streaks: React.FC<{len: number; angle: number; n?: number; o?: number; keep?: number}> = ({len, angle, n = 22, o = 0.55, keep = 250}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 3, Math.max(4, len - 3), len], [0, 1, 1, 0.5], c) * o;
  return (
    <AbsoluteFill style={{opacity: op, mixBlendMode: "screen"}}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%"><g transform={`rotate(${angle} 540 960)`}>
        {new Array(n).fill(0).map((_, i) => {
          const k = Math.floor(f / 1); const side = i % 2 ? 1 : -1;
          const cyc = Math.floor((random(`p${i}`) * 3400 + k * 420) / 3400);
          const x = 540 + side * (keep + random(`x${i}-${cyc}`) * 620), L = 700 + 900 * random(`l${i}-${cyc}`);
          const y = ((random(`p${i}`) * 3400 + k * 420) % 3400) - 1200, w = 3 + 9 * random(`w${i}-${cyc}`);
          return <polygon key={i} points={`${x},${y} ${x + w},${y + L * 0.7} ${x},${y + L} ${x - w},${y + L * 0.7}`} fill="#fffaf0" />;
        })}</g></svg>
    </AbsoluteFill>
  );
};
const Sparkles: React.FC<{len: number; n?: number}> = ({len, n = 30}) => {
  const f = useCurrentFrame(); const o = interpolate(f, [0, 14, len - 10, len], [0, 0.9, 0.9, 0.4], c);
  return (
    <AbsoluteFill style={{opacity: o, mixBlendMode: "screen"}}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        {new Array(n).fill(0).map((_, i) => {
          const a = random(`a${i}`), b = random(`b${i}`), r = 5 + 12 * random(`r${i}`);
          const x = a * 1080 + 26 * Math.sin(f / 22 + i), y = (((b * 2000 - f * (1 + 2 * a)) % 2000) + 2000) % 2000 - 40;
          const t = Math.max(0, Math.sin(f / (7 + 5 * a) + i * 1.7)) * r, q = t * 0.12;
          return <path key={i} transform={`translate(${x} ${y})`} fill="#ffeeb0" d={`M0 ${-t} Q${q} ${-q} ${t} 0 Q${q} ${q} 0 ${t} Q${-q} ${q} ${-t} 0 Q${-q} ${-q} 0 ${-t}Z`} />;
        })}</svg>
    </AbsoluteFill>
  );
};
const Flash: React.FC<{at: number; pre?: number; post?: number; x?: number; y?: number; max?: number}> = ({at: a, pre = 5, post = 10, x = 75, y = 22, max = 1}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [a - pre, a, a + post], [0, max, 0], {...c, easing: Easing.inOut(Easing.quad)});
  return o <= 0 ? null : <AbsoluteFill style={{opacity: o, mixBlendMode: "screen", background: `radial-gradient(circle at ${x}% ${y}%, #fffdf0 0%, #ffe595 40%, #ffb84a 100%)`}} />;
};
export const Film: React.FC = () => {
  const f = useCurrentFrame(); const total = (cuts as unknown as {total: number}).total;
  // impact shake on take-off, light turbulence in flight; the picture is scaled a little so no edge shows
  const hit = f >= at("launch") - 5 && f < at("launch") + 10 ? Math.exp(-(f - at("launch") + 5) / 5) * 16 : 0;
  const turb = f >= at("burst") && f < end("soar") ? 4 : 0; const amp = hit + turb;
  const dx = amp * (random(`sx${f}`) * 2 - 1), dy = amp * (random(`sy${f}`) * 2 - 1);
  return (
    <AbsoluteFill style={{backgroundColor: "#000"}}>
      <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(${amp > 0.3 ? 1 + amp / 420 : 1})`}}>
        <OffthreadVideo muted src={staticFile("cut.mp4")} style={{width: "100%", height: "100%"}} />
      </AbsoluteFill>
      <Sequence from={at("hold")} durationInFrames={total - at("hold")}><Sparkles len={total - at("hold")} /></Sequence>
      <Flash at={at("burst")} pre={3} post={6} max={0.7} />
      <Flash at={at("rear")} pre={5} post={7} max={0.85} x={60} y={25} />
      <Flash at={at("part")} pre={5} post={8} max={1} x={55} y={30} />
      <Flash at={at("arrive")} pre={5} post={10} max={0.9} y={30} />
      <Flash at={at("hold")} pre={8} post={12} x={80} y={35} />
      <Flash at={total + 2} pre={16} post={2} x={78} y={30} max={0.9} />
      <AbsoluteFill style={{backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], c)}} />
    </AbsoluteFill>
  );
};
