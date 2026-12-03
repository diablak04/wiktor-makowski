"use client";

import { useEffect, useRef } from "react";

/**
 * Awatar jako komponent. Prop `state`: 'idle' | 'thinking' | 'speaking'.
 * Obecnie: ilustracja (avatar.webp) z parallaxem 3D, światłem za kursorem i oddechem.
 * PODMIANA: gdy drugi Claude odda gotowy awatar (sprite-frames / Live2D),
 * zastąp środek <div className="tilt">...</div> jego markupem — prop `state`
 * i stany CSS (data-state / .speaking) zostają te same.
 */
export default function Avatar({ state = "idle" }) {
  const avatarRef = useRef(null);
  const tiltRef = useRef(null);
  const glowRef = useRef(null);

  useEffect(() => {
    const avatar = avatarRef.current;
    const tilt = tiltRef.current;
    const glow = glowRef.current;
    if (!avatar || !tilt || !glow) return;

    const reduced = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    const TILT = 9;
    let box = { x: 0, y: 0, w: 1, h: 1 };

    const measure = () => {
      const b = avatar.getBoundingClientRect();
      box = { x: b.left, y: b.top, w: b.width, h: b.height };
    };
    const onMove = (e) => {
      const lx = (e.clientX - box.x) / box.w;
      const ly = (e.clientY - box.y) / box.h;
      glow.style.setProperty("--mx", (lx * 100).toFixed(1) + "%");
      glow.style.setProperty("--my", (ly * 100).toFixed(1) + "%");
      if (reduced) return;
      const nx = Math.max(-1, Math.min(1, (lx - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (ly - 0.5) * 2));
      tilt.style.transform = `rotateY(${nx * TILT}deg) rotateX(${-ny * TILT}deg) translateZ(0)`;
    };
    const onLeave = () => {
      tilt.style.transform = "rotateY(0) rotateX(0)";
    };

    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={avatarRef}
      className={"avatar" + (state === "speaking" ? " speaking" : "")}
      data-state={state === "thinking" ? "thinking" : "idle"}
    >
      <div ref={tiltRef} className="tilt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/avatar.webp" alt="Wiktor Makowski — asystent AI" />
        <div ref={glowRef} className="glow" />
      </div>
      <div className="think-dots">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
