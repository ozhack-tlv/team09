"use client";

import { useEffect, useState } from "react";

const COLORS = ["#3d5a3c", "#d9774b", "#a9bf9f", "#f6d9c7", "#e8b94a", "#ffffff"];

// A burst of confetti, shown once per person per outing when the outing gets closed.
export function Confetti({ code, venue }: { code: string; venue: string }) {
  const [show, setShow] = useState(false);
  const [pieces] = useState(() =>
    Array.from({ length: 90 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.8,
      dur: 2.4 + Math.random() * 2,
      size: 7 + Math.random() * 8,
      color: COLORS[i % COLORS.length],
      round: i % 3 === 0,
      rot: Math.random() * 360,
    })),
  );
  useEffect(() => {
    const key = `triple-confetti-${code}-${venue}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
    setShow(true);
    const t = setTimeout(() => setShow(false), 6000);
    return () => clearTimeout(t);
  }, [code, venue]);

  if (!show) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.round ? p.size : p.size * 0.5,
            background: p.color,
            borderRadius: p.round ? "50%" : 2,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            transform: `rotate(${p.rot}deg)`,
          }}
        />
      ))}
      <p className="font-round absolute inset-x-0 top-1/3 text-center text-4xl text-forest drop-shadow sm:text-6xl">🎉 היציאה נסגרה! 🎉</p>
    </div>
  );
}
