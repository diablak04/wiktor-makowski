"use client";
// Avatar.jsx — żywa postać przy biurku jako komponent React (czysty SVG, zero obrazków).
// Do pasa, widać ręce. W 'idle' trzyma kawę, mruga, wodzi wzrokiem za kursorem.
// Gdy 'typing' (odpisuje) — odstawia kubek na biurko i stuka w klawiaturę (nie mówi).
// W 'thinking' patrzy w bok i marszczy brwi. Wzorzec wyglądu: Twoja ilustracja.
//
// Props:
//   state       : 'idle' | 'thinking' | 'typing'   ('speaking' = alias 'typing')
//   size        : px szerokości (domyślnie 340)
//   trackCursor : wodzenie wzrokiem za myszką (domyślnie true)

import { useEffect, useRef } from 'react';

const C = {
  skin:'#e8c9a8', skinSh:'#d0ab86',
  hair:'#b6894d', hairLt:'#d2a860', hairDk:'#8a6536',
  shirt:'#2f3a4b', shirtDk:'#232c3a', tee:'#141a22',
  frame:'#aab4c0', accent:'#58a6ff', brow:'#6f5230',
  desk:'#1a2230', deskEdge:'#2a3547', kbd:'#10151d', kbdKey:'#28333f',
  mug:'#e7edf3', mugSh:'#c3ccd6', mugBand:'#58a6ff', coffee:'#4a2f22', steam:'#cfe0ff',
};
const HX = 170, HY = 108;
const norm = s => (s === 'speaking' ? 'typing' : s);

export default function Avatar({ state = 'idle', size = 340, trackCursor = true }) {
  const st = norm(state);
  const headRef = useRef(null);
  const pupilL = useRef(null), pupilR = useRef(null);
  const lidL = useRef(null), lidR = useRef(null);
  const browL = useRef(null), browR = useRef(null);
  const mouth = useRef(null);
  const svgRef = useRef(null);
  const stateRef = useRef(st);
  const gaze = useRef({ x: 0, y: 0 });
  const applyRef = useRef(() => {});

  // śledzenie kursora + parallax głowy
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (reduced || !trackCursor) return;
    let box = { x: 0, y: 0, w: 1, h: 1 };
    const measure = () => {
      const el = svgRef.current; if (!el) return;
      const b = el.getBoundingClientRect(); box = { x: b.left, y: b.top, w: b.width, h: b.height };
    };
    measure();
    addEventListener('resize', measure); addEventListener('scroll', measure, { passive: true });
    const apply = () => {
      const g = gaze.current, s = stateRef.current;
      const gx = s === 'thinking' ? -0.6 : g.x, gy = s === 'thinking' ? -0.8 : g.y;
      pupilL.current?.setAttribute('transform', `translate(${gx * 3.5},${gy * 3})`);
      pupilR.current?.setAttribute('transform', `translate(${gx * 3.5},${gy * 3})`);
      headRef.current?.setAttribute('transform',
        `translate(${g.x * 5},${g.y * 3.5}) rotate(${g.x * 1.8} ${HX} ${HY})`);
    };
    applyRef.current = apply;
    const onMove = e => {
      gaze.current = {
        x: Math.max(-1, Math.min(1, ((e.clientX - box.x) / box.w - 0.5) * 2)),
        y: Math.max(-1, Math.min(1, ((e.clientY - box.y) / box.h - 0.5) * 2)),
      };
      apply();
    };
    const onLeave = () => { gaze.current = { x: 0, y: 0 }; apply(); };
    addEventListener('mousemove', onMove); addEventListener('mouseleave', onLeave);
    return () => {
      removeEventListener('resize', measure); removeEventListener('scroll', measure);
      removeEventListener('mousemove', onMove); removeEventListener('mouseleave', onLeave);
    };
  }, [trackCursor]);

  // reakcja na stan: brwi, usta, mruganie
  useEffect(() => {
    stateRef.current = st;
    const reduced = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

    if (st === 'thinking') {
      browL.current?.setAttribute('transform', 'translate(5,4) rotate(6 142 80)');
      browR.current?.setAttribute('transform', 'translate(-5,4) rotate(-6 198 80)');
    } else { browL.current?.setAttribute('transform', ''); browR.current?.setAttribute('transform', ''); }

    mouth.current?.setAttribute('d',
      st === 'thinking' ? 'M158 146 Q170 150 182 146' : 'M156 142 Q170 152 184 142');
    applyRef.current?.();

    const openLid = () => { lidL.current?.setAttribute('transform', 'translate(0,-26)'); lidR.current?.setAttribute('transform', 'translate(0,-26)'); };
    const shutLid = () => { lidL.current?.setAttribute('transform', 'translate(0,0)'); lidR.current?.setAttribute('transform', 'translate(0,0)'); };
    openLid();

    let blinkT = null;
    if (!reduced) {
      const tick = () => {
        shutLid(); setTimeout(openLid, 110);
        if (Math.random() < 0.16) setTimeout(() => { shutLid(); setTimeout(openLid, 110); }, 260);
        blinkT = setTimeout(tick, 2800 + Math.random() * 3200);
      };
      blinkT = setTimeout(tick, 2800 + Math.random() * 3200);
    }
    return () => clearTimeout(blinkT);
  }, [st]);

  const idleOn = st !== 'typing', typingOn = st === 'typing';

  return (
    <div className={`av-root av-${st}`} style={{ width: size, display: 'inline-block', lineHeight: 0 }}>
      <style>{`
        @keyframes avBreathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        @keyframes avTap{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
        @keyframes avSteam{0%{opacity:0;transform:translateY(2px)}30%{opacity:.55}100%{opacity:0;transform:translateY(-12px)}}
        .av-fig{transform-origin:50% 100%;animation:avBreathe 5s ease-in-out infinite}
        .av-tr{transition:transform .14s ease-out}
        .av-hand{transform-box:fill-box;transform-origin:center}
        .av-typing .av-handL{animation:avTap .26s ease-in-out infinite}
        .av-typing .av-handR{animation:avTap .26s ease-in-out infinite .13s}
        .av-steam path{animation:avSteam 2.4s ease-in-out infinite}
        .av-steam path:nth-child(2){animation-delay:.6s}
        .av-steam path:nth-child(3){animation-delay:1.2s}
        @media (prefers-reduced-motion:reduce){
          .av-fig,.av-hand,.av-steam path,.av-tr{animation:none;transition:none}
        }
      `}</style>
      <svg ref={svgRef} viewBox="0 0 340 380" width={size} height={size * 380 / 340}
           role="img" aria-label="Animowana postać przy biurku">
        <defs>
          <clipPath id="avL"><ellipse cx="146" cy="106" rx="15" ry="11" /></clipPath>
          <clipPath id="avR"><ellipse cx="194" cy="106" rx="15" ry="11" /></clipPath>
          <radialGradient id="avIris" cx="42%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#bcd8ff" /><stop offset="45%" stopColor={C.accent} />
            <stop offset="100%" stopColor="#2e4a74" />
          </radialGradient>
          <pattern id="avKeys" width="15" height="9" patternUnits="userSpaceOnUse">
            <rect x="1.5" y="1.5" width="11" height="5.5" rx="1.5" fill={C.kbdKey} />
          </pattern>
        </defs>

        <g className="av-fig">
          {/* tułów */}
          <rect x="154" y="158" width="32" height="30" rx="14" fill={C.skinSh} />
          <path d="M58 334 C58 246 104 208 170 208 C236 208 282 246 282 334 Z" fill={C.shirt} />
          <path d="M150 210 L170 252 L190 210 C182 208 176 208 170 208 C164 208 156 208 150 210 Z" fill={C.tee} />
          <path d="M118 214 C110 250 108 300 112 334 L96 334 C86 296 90 244 118 214 Z" fill={C.shirtDk} />
          <path d="M222 214 C230 250 232 300 228 334 L244 334 C254 296 250 244 222 214 Z" fill={C.shirtDk} />

          {/* głowa */}
          <g ref={headRef} className="av-tr">
            <circle cx="114" cy="110" r="12" fill={C.skinSh} />
            <circle cx="226" cy="110" r="12" fill={C.skinSh} />
            <path d="M112 108 C106 56 144 26 170 26 C196 26 234 56 228 108 C228 84 170 82 170 82 C170 82 112 84 112 108 Z" fill={C.hairDk} />
            <ellipse cx="170" cy="108" rx="58" ry="62" fill={C.skin} />
            <path d="M128 130 C140 162 170 172 170 172 C170 172 200 162 212 130 C206 156 190 170 170 170 C150 170 134 156 128 130 Z" fill="#8a6a4a" opacity="0.16" />
            <path d="M146 156 Q170 166 194 156 Q184 170 170 170 Q156 170 146 156 Z" fill="#8a6a4a" opacity="0.12" />
            <path d="M112 110 C104 54 146 22 170 22 C196 22 236 56 228 110 C226 108 221 86 208 78 C213 92 206 100 206 100 C201 78 184 70 184 70 C189 84 182 92 182 92 C172 72 170 70 170 70 C170 70 156 72 150 88 C146 74 136 76 136 76 C136 76 136 90 132 97 C125 78 113 82 113 82 C118 92 115 102 115 102 C108 84 118 86 112 110 Z" fill={C.hair} />
            <path d="M150 36 C172 28 198 32 216 46 C196 38 170 40 152 50 C148 44 150 36 150 36 Z" fill={C.hairLt} opacity="0.8" />

            <path ref={browL} className="av-tr" d="M122 82 Q144 74 162 81" fill="none" stroke={C.brow} strokeWidth="5" strokeLinecap="round" />
            <path ref={browR} className="av-tr" d="M178 81 Q196 74 218 82" fill="none" stroke={C.brow} strokeWidth="5" strokeLinecap="round" />

            <g clipPath="url(#avL)">
              <ellipse cx="146" cy="106" rx="15" ry="11" fill="#fff" />
              <g ref={pupilL} className="av-tr">
                <circle cx="146" cy="106" r="6.5" fill="url(#avIris)" />
                <circle cx="146" cy="106" r="2.7" fill="#10161f" />
                <circle cx="143.8" cy="103.8" r="1.4" fill="#fff" />
              </g>
              <rect ref={lidL} className="av-tr" x="130" y="94" width="32" height="24" fill={C.skin} transform="translate(0,-26)" />
            </g>
            <g clipPath="url(#avR)">
              <ellipse cx="194" cy="106" rx="15" ry="11" fill="#fff" />
              <g ref={pupilR} className="av-tr">
                <circle cx="194" cy="106" r="6.5" fill="url(#avIris)" />
                <circle cx="194" cy="106" r="2.7" fill="#10161f" />
                <circle cx="191.8" cy="103.8" r="1.4" fill="#fff" />
              </g>
              <rect ref={lidR} className="av-tr" x="178" y="94" width="32" height="24" fill={C.skin} transform="translate(0,-26)" />
            </g>

            <g fill="rgba(140,170,210,.08)" stroke={C.frame} strokeWidth="2.6">
              <circle cx="146" cy="106" r="22" /><circle cx="194" cy="106" r="22" />
            </g>
            <path d="M168 106 Q170 102 172 106" fill="none" stroke={C.frame} strokeWidth="2.6" />
            <path d="M124 106 L104 109 M216 106 L236 109" stroke={C.frame} strokeWidth="2.6" fill="none" />
            <path d="M170 110 L164 128 Q170 132 176 128" fill="none" stroke={C.skinSh} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path ref={mouth} d="M156 142 Q170 152 184 142" fill="none" stroke="#9c6b53" strokeWidth="4" strokeLinecap="round" />
          </g>

          {/* biurko + klawiatura */}
          <rect x="0" y="330" width="340" height="50" fill={C.desk} />
          <rect x="0" y="330" width="340" height="3" fill={C.deskEdge} />
          <rect x="86" y="300" width="168" height="26" rx="7" fill={C.accent} opacity="0.18" />
          <rect x="90" y="322" width="160" height="26" rx="6" fill={C.kbd} stroke="#2a3545" />
          <rect x="97" y="326" width="146" height="18" fill="url(#avKeys)" />

          {/* ręka lewa */}
          <path d="M74 236 C80 210 106 206 124 220 C146 236 150 300 140 326 L104 326 C92 300 70 268 74 236 Z" fill={C.shirt} />
          <g className="av-hand av-handL">
            <rect x="104" y="316" width="36" height="16" rx="8" fill={C.skin} />
            <rect x="107" y="322" width="5" height="12" rx="2.5" fill={C.skinSh} />
            <rect x="114" y="322" width="5" height="13" rx="2.5" fill={C.skin} />
            <rect x="121" y="322" width="5" height="13" rx="2.5" fill={C.skinSh} />
            <rect x="128" y="322" width="5" height="12" rx="2.5" fill={C.skin} />
          </g>

          {/* ręka prawa — IDLE (kawa przy piersi) */}
          {idleOn && (
            <g>
              <path d="M266 238 C260 214 236 210 220 222 C202 236 200 262 212 274 C222 284 240 280 248 266 C256 252 264 250 266 238 Z" fill={C.shirt} />
              <rect x="196" y="236" width="40" height="34" rx="5" fill={C.mug} />
              <path d="M196 236 h40 v6 h-40 Z" fill={C.mugBand} />
              <ellipse cx="216" cy="238" rx="18" ry="4.5" fill={C.coffee} />
              <path d="M236 244 q14 2 14 12 q0 10 -14 12" fill="none" stroke={C.mugSh} strokeWidth="5" />
              <rect x="196" y="262" width="40" height="8" rx="3" fill={C.mugSh} />
              <rect x="190" y="248" width="16" height="22" rx="7" fill={C.skin} />
              <rect x="198" y="244" width="5" height="12" rx="2.5" fill={C.skinSh} />
              <g className="av-steam" stroke={C.steam} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.6">
                <path d="M210 232 q5 -6 0 -12 q-5 -6 0 -12" />
                <path d="M218 230 q5 -6 0 -12 q-5 -6 0 -12" />
                <path d="M224 232 q5 -6 0 -12 q-5 -6 0 -12" />
              </g>
            </g>
          )}

          {/* ręka prawa — ODPISUJE (na klawiaturze) + kubek na biurku */}
          {typingOn && (
            <g>
              <path d="M266 236 C260 210 236 206 218 220 C196 236 196 300 206 326 L242 326 C252 300 272 268 266 236 Z" fill={C.shirt} />
              <g className="av-hand av-handR">
                <rect x="206" y="316" width="36" height="16" rx="8" fill={C.skin} />
                <rect x="209" y="322" width="5" height="12" rx="2.5" fill={C.skinSh} />
                <rect x="216" y="322" width="5" height="13" rx="2.5" fill={C.skin} />
                <rect x="223" y="322" width="5" height="13" rx="2.5" fill={C.skinSh} />
                <rect x="230" y="322" width="5" height="12" rx="2.5" fill={C.skin} />
              </g>
              <g>
                <rect x="276" y="300" width="34" height="30" rx="5" fill={C.mug} />
                <path d="M276 300 h34 v5 h-34 Z" fill={C.mugBand} />
                <ellipse cx="293" cy="302" rx="15" ry="4" fill={C.coffee} />
                <path d="M310 307 q12 2 12 10 q0 8 -12 10" fill="none" stroke={C.mugSh} strokeWidth="4.5" />
                <g className="av-steam" stroke={C.steam} strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.55">
                  <path d="M288 298 q4 -5 0 -10 q-4 -5 0 -10" />
                  <path d="M295 296 q4 -5 0 -10 q-4 -5 0 -10" />
                  <path d="M301 298 q4 -5 0 -10 q-4 -5 0 -10" />
                </g>
              </g>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
