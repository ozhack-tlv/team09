import type { ReactNode } from "react";

// Illustrated cover that matches the ACTIVITY itself (a climbing wall shows a climbing wall, a burger place a burger...).
// We draw our own illustrations in the brand style instead of using photos we have no rights to.
const F = "#3d5a3c"; // forest (outline)
const C = "#d9774b"; // clay
const S = "#f2e7cf"; // sand
const M = "#e3ebd9"; // mist
const B = "#f6d9c7"; // blush
const G = "#a9bf9f"; // sage
const W = "#ffffff";
const line = { stroke: F, strokeWidth: 2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type Kind =
  | "climbing" | "bowling" | "escape" | "cinema" | "museum" | "park" | "zoo" | "garden" | "science"
  | "pizza" | "burger" | "falafel" | "sushi" | "coffee" | "restaurant"
  | "sport" | "games" | "creative" | "study" | "chill" | "social";

// Pick the picture from the place/outing name first, then fall back to the activity category.
export function artKind(category: string, name = ""): Kind {
  const n = name.toLowerCase();
  const has = (...w: string[]) => w.some((x) => n.includes(x));
  if (has("טיפוס", "climb", "vking")) return "climbing";
  if (has("באולינג", "bowling")) return "bowling";
  if (has("בריחה", "escape", "questline")) return "escape";
  if (has("קולנוע", "סינמטק", "סרט", "cinema")) return "cinema";
  if (has("פיצה", "pizza")) return "pizza";
  if (has("בורגר", "המבורגר", "burger")) return "burger";
  if (has("פלאפל", "חומוס", "שווארמה", "שוארמה", "סודוך")) return "falafel";
  if (has("סושי", "אסייתי", "סיני", "פיקנסין")) return "sushi";
  if (has("קפה", "cofix", "קופיקס", "coffee")) return "coffee";
  if (has("גן החיות", "חיות", "zoo")) return "zoo";
  if (has("גן הבוטני", "בוטני", "בהאיים", "גנים", "פרחים")) return "garden";
  if (has("מדעטק", "מדע", "science")) return "science";
  if (has("מוזיאון", "גלריה", "museum", "אמנות")) return "museum";
  if (has("פארק", "טיול", "הירקון", "חוף", "קמפינג")) return "park";
  const byCat: Record<string, Kind> = {
    food: "restaurant", cafe: "coffee", fastfood: "burger", sport: "sport", bowling: "bowling", escape: "escape",
    cinema: "cinema", games: "games", creative: "creative", study: "study", nature: "park", chill: "chill", social: "social",
  };
  return byCat[category] ?? "social";
}

const BG: Record<Kind, string> = {
  climbing: "#f6d9c7", bowling: "#dfe7f2", escape: "#e6ded3", cinema: "#efd9df", museum: "#f2e7cf", park: "#dcebd2",
  zoo: "#fbe9b8", garden: "#e8f0d6", science: "#e5def2", pizza: "#fbe3b5", burger: "#fbe3b5", falafel: "#f2e7cf",
  sushi: "#e3ebd9", coffee: "#efe1c6", restaurant: "#f6d9c7", sport: "#e3ebd9", games: "#e5def2", creative: "#f6e3c7",
  study: "#e3ebd9", chill: "#eef0e6", social: "#f6d9c7",
};

const SCENES: Record<Kind, ReactNode> = {
  climbing: (
    <g {...line}>
      <rect x="55" y="6" width="90" height="88" rx="6" fill="#c9b48f" />
      {[[70, 20, C], [95, 14, F], [120, 24, "#e9c46a"], [78, 44, "#e9c46a"], [105, 48, C], [130, 52, F], [72, 72, F], [98, 78, "#e9c46a"], [125, 80, C]].map(([x, y, c], i) => (
        <circle key={i} cx={x as number} cy={y as number} r="6" fill={c as string} />
      ))}
      <path d="M100 0 V28" stroke={C} strokeWidth="2.5" />
      <circle cx="104" cy="40" r="6" fill="#f2c9a5" />
      <path d="M104 46 L102 64 M102 52 L92 44 M102 52 L116 58 M102 64 L94 78 M102 64 L112 74" fill="none" stroke={F} strokeWidth="3.5" />
      <path d="M96 36 Q104 28 112 36" fill={C} />
    </g>
  ),
  bowling: (
    <g {...line}>
      <path d="M20 100 L70 40 H130 L180 100Z" fill="#e8c999" />
      <path d="M95 40 L90 100 M105 40 L110 100" stroke={F} strokeWidth="1.2" fill="none" />
      {[[100, 30], [92, 22], [108, 22], [84, 14], [100, 14], [116, 14]].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx="5" ry="7" fill={W} />
          <path d={`M${x - 4} ${y - 2}h8`} stroke={C} strokeWidth="2" />
        </g>
      ))}
      <circle cx="100" cy="82" r="13" fill={F} />
      <circle cx="96" cy="78" r="1.8" fill={S} stroke="none" />
      <circle cx="102" cy="76" r="1.8" fill={S} stroke="none" />
      <circle cx="102" cy="82" r="1.8" fill={S} stroke="none" />
    </g>
  ),
  escape: (
    <g {...line}>
      <rect x="62" y="8" width="76" height="90" rx="8" fill="#9a7b56" />
      <rect x="70" y="16" width="60" height="74" rx="4" fill="#b99466" />
      <rect x="86" y="46" width="28" height="24" rx="4" fill={C} />
      <path d="M92 46 V38 a8 8 0 0 1 16 0 V46" fill="none" strokeWidth="3" />
      <circle cx="100" cy="56" r="3" fill={F} />
      <path d="M100 58 v6" />
      <g transform="translate(150 70) rotate(-25)">
        <circle r="7" fill="#e9c46a" /><circle r="2.5" fill={S} /><path d="M7 0 H30 M24 0 v7 M30 0 v6" fill="none" stroke={F} strokeWidth="3" />
      </g>
      <circle cx="40" cy="30" r="14" fill={W} /><path d="M40 30 V21 M40 30 L47 34" fill="none" />
    </g>
  ),
  cinema: (
    <g {...line}>
      <rect x="40" y="8" width="120" height="52" rx="4" fill={W} />
      <path d="M70 22 L70 46 L92 34Z" fill={C} />
      <path d="M0 100 Q100 60 200 100Z" fill="#8a3d5a" />
      {[22, 52, 82, 112, 142, 172].map((x, i) => (
        <g key={i}>
          <rect x={x - 9} y="68" width="18" height="16" rx="5" fill="#a85070" />
          <rect x={x - 11} y="80" width="22" height="9" rx="4" fill="#8a3d5a" />
        </g>
      ))}
      <path d="M158 56 l4 -14 h14 l4 14 z" fill={W} />
      <path d="M160 56 h18 l-2 16 h-14z" fill={C} />
    </g>
  ),
  museum: (
    <g {...line}>
      <path d="M30 40 L100 10 L170 40Z" fill={W} />
      <rect x="36" y="40" width="128" height="8" fill={W} />
      {[48, 76, 104, 132].map((x) => (
        <rect key={x} x={x} y="48" width="14" height="38" fill={W} />
      ))}
      <rect x="30" y="86" width="140" height="8" fill={W} />
      <circle cx="100" cy="30" r="5" fill={C} />
      <rect x="150" y="62" width="30" height="22" rx="2" fill={B} transform="translate(-4 -8)" />
      <path d="M150 80 l8 -8 8 6 6 -6" transform="translate(-4 -8)" fill="none" />
    </g>
  ),
  park: (
    <g {...line}>
      <circle cx="160" cy="24" r="12" fill="#e9c46a" />
      <path d="M0 70 Q50 40 100 66 T200 56 V100 H0Z" fill={G} />
      <path d="M0 86 Q60 66 120 84 T200 80 V100 H0Z" fill="#7da07a" />
      {[[40, 58], [75, 66], [145, 62]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 2} y={y} width="4" height="14" fill="#8b6a43" />
          <circle cx={x} cy={y - 4} r="12" fill="#4f7a4e" />
        </g>
      ))}
      <path d="M92 100 Q104 84 118 74" stroke={S} strokeWidth="7" fill="none" />
    </g>
  ),
  zoo: (
    <g {...line}>
      <path d="M0 86 H200 V100 H0Z" fill="#9bb86a" />
      <path d="M84 86 L88 40 L96 40 L100 86Z M112 86 L116 54 L124 54 L128 86Z" fill="#e9b44c" />
      <path d="M86 44 Q92 18 114 24 L128 22 L130 30 L118 34 Q112 40 108 56 L96 56Z" fill="#e9b44c" />
      <circle cx="124" cy="26" r="2" fill={F} stroke="none" />
      <path d="M94 28 l-4 -8 M100 24 l0 -8" />
      <circle cx="96" cy="64" r="3" fill="#8b6a43" stroke="none" /><circle cx="108" cy="72" r="3" fill="#8b6a43" stroke="none" /><circle cx="118" cy="66" r="3" fill="#8b6a43" stroke="none" />
      <rect x="28" y="52" width="4" height="34" fill="#8b6a43" /><circle cx="30" cy="46" r="14" fill="#4f7a4e" />
      <rect x="164" y="60" width="4" height="26" fill="#8b6a43" /><circle cx="166" cy="54" r="11" fill="#4f7a4e" />
    </g>
  ),
  garden: (
    <g {...line}>
      <path d="M0 74 Q100 56 200 74 V100 H0Z" fill="#9bb86a" />
      {[[30, C], [58, "#e9c46a"], [88, "#c46a9a"], [120, C], [150, "#e9c46a"], [178, "#c46a9a"]].map(([x, c], i) => (
        <g key={i}>
          <path d={`M${x} 90 V${62 + (i % 2) * 6}`} stroke="#4f7a4e" strokeWidth="3" fill="none" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={x as number} cy={52 + (i % 2) * 6} rx="4" ry="7" fill={c as string} transform={`rotate(${a} ${x} ${58 + (i % 2) * 6}) translate(0 -3)`} />
          ))}
          <circle cx={x as number} cy={58 + (i % 2) * 6} r="3.5" fill="#f4e285" />
        </g>
      ))}
      <path d="M150 30 q10 -14 22 0 q-10 8 -22 0z" fill={B} /><circle cx="40" cy="26" r="10" fill="#e9c46a" />
    </g>
  ),
  science: (
    <g {...line}>
      <ellipse cx="100" cy="50" rx="46" ry="16" fill="none" /><ellipse cx="100" cy="50" rx="46" ry="16" fill="none" transform="rotate(60 100 50)" /><ellipse cx="100" cy="50" rx="46" ry="16" fill="none" transform="rotate(-60 100 50)" />
      <circle cx="100" cy="50" r="9" fill={C} />
      <circle cx="146" cy="50" r="5" fill={W} /><circle cx="77" cy="90" r="5" fill={W} /><circle cx="77" cy="10" r="5" fill={W} />
      <path d="M26 74 l8 -4 8 4 v8 l-8 4 -8 -4z" fill={W} /><circle cx="34" cy="78" r="3" fill={F} />
      <path d="M160 16 a10 10 0 1 1 12 0 v6 h-12z" fill="#e9c46a" />
    </g>
  ),
  pizza: (
    <g {...line}>
      <circle cx="100" cy="52" r="42" fill="#e9b44c" />
      <circle cx="100" cy="52" r="34" fill="#f4cf6a" />
      <path d="M100 52 V18 M100 52 L134 62 M100 52 L70 74 M100 52 L66 38" fill="none" />
      {[[84, 36], [116, 38], [112, 66], [86, 62], [100, 52]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6" fill="#c8402f" />
      ))}
      <path d="M0 0" />
      <path d="M118 28 q6 4 4 10" fill="none" stroke={F} strokeWidth="1.5" />
    </g>
  ),
  burger: (
    <g {...line}>
      <path d="M52 44 Q52 14 100 14 Q148 14 148 44Z" fill="#e0a458" />
      <circle cx="80" cy="28" r="1.6" fill={S} stroke="none" /><circle cx="100" cy="22" r="1.6" fill={S} stroke="none" /><circle cx="120" cy="28" r="1.6" fill={S} stroke="none" />
      <path d="M48 48 q8 8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t8 0 V54 H48Z" fill="#7fb069" />
      <path d="M52 54 H148 L142 62 H58Z" fill="#f4c542" />
      <rect x="50" y="62" width="100" height="14" rx="7" fill="#6b3f2a" />
      <path d="M52 78 H148 V82 Q148 90 138 90 H62 Q52 90 52 82Z" fill="#e0a458" />
    </g>
  ),
  falafel: (
    <g {...line}>
      <path d="M40 62 Q100 -4 160 62Z" fill="#f2d9a6" />
      <path d="M40 62 H160 Q150 90 100 90 Q50 90 40 62Z" fill="#f2d9a6" />
      {[[74, 44], [96, 36], [120, 44]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="9" fill="#8b6a43" />
      ))}
      <path d="M56 56 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0" fill="#7fb069" />
      <path d="M62 62 H140" stroke={W} strokeWidth="5" />
      <circle cx="170" cy="78" r="14" fill={S} /><circle cx="170" cy="78" r="8" fill="#e9c98a" />
    </g>
  ),
  sushi: (
    <g {...line}>
      <ellipse cx="100" cy="72" rx="78" ry="18" fill={W} />
      {[56, 100, 144].map((x, i) => (
        <g key={x}>
          <rect x={x - 18} y="44" width="36" height="24" rx="10" fill={W} />
          <rect x={x - 20} y="38" width="40" height="14" rx="7" fill={i === 1 ? "#f4a261" : C} />
          {i === 1 && <path d={`M${x - 14} 44 h28`} stroke={F} strokeWidth="1" />}
        </g>
      ))}
      <path d="M170 20 L186 56 M178 16 L194 52" stroke="#8b6a43" strokeWidth="3" />
    </g>
  ),
  coffee: (
    <g {...line}>
      <path d="M62 44 H138 V70 Q138 90 100 90 Q62 90 62 70Z" fill={W} />
      <path d="M138 52 q22 0 22 14 t-22 12" fill="none" strokeWidth="4" />
      <ellipse cx="100" cy="44" rx="38" ry="7" fill="#7a4a2b" />
      <ellipse cx="100" cy="94" rx="58" ry="5" fill={B} />
      {[84, 100, 116].map((x, i) => (
        <path key={x} d={`M${x} ${34 - i * 2} q-8 -8 0 -16 q8 -8 0 -16`} fill="none" strokeWidth="2" />
      ))}
    </g>
  ),
  restaurant: (
    <g {...line}>
      <ellipse cx="100" cy="86" rx="62" ry="8" fill={B} />
      <path d="M44 84 Q44 40 100 40 Q156 40 156 84Z" fill="#dfe6e9" />
      <circle cx="100" cy="34" r="6" fill={W} />
      <path d="M62 84 Q66 56 100 52" fill="none" stroke={W} strokeWidth="3" />
      <path d="M22 20 V90 M16 20 V40 q0 6 6 6 t6 -6 V20 M22 46 V90" fill="none" strokeWidth="3" />
      <path d="M180 20 q-10 14 -2 36 V90" fill="none" strokeWidth="3" />
    </g>
  ),
  sport: (
    <g {...line}>
      <path d="M0 80 H200 V100 H0Z" fill="#7da07a" />
      <rect x="120" y="14" width="6" height="66" fill={W} /><rect x="104" y="14" width="40" height="28" rx="3" fill={W} />
      <rect x="116" y="26" width="16" height="14" fill="none" /><circle cx="76" cy="52" r="20" fill="#e8873a" />
      <path d="M56 52 H96 M76 32 V72 M62 38 Q76 52 62 66 M90 38 Q76 52 90 66" fill="none" />
    </g>
  ),
  games: (
    <g {...line}>
      <rect x="40" y="30" width="120" height="50" rx="24" fill="#5a3d8a" />
      <rect x="62" y="48" width="22" height="7" rx="2" fill={W} /><rect x="69.5" y="40.5" width="7" height="22" rx="2" fill={W} />
      <circle cx="122" cy="44" r="6" fill={C} /><circle cx="138" cy="54" r="6" fill="#e9c46a" /><circle cx="122" cy="64" r="6" fill="#7fb069" /><circle cx="106" cy="54" r="6" fill="#6aa7e0" />
      <path d="M100 30 V20" />
    </g>
  ),
  creative: (
    <g {...line}>
      <path d="M100 14 C150 8 180 44 156 70 C142 84 124 74 120 82 C114 94 70 96 48 72 C26 48 52 18 100 14Z" fill="#f2d9a6" />
      {[[76, 34, C], [104, 28, "#e9c46a"], [132, 38, "#6aa7e0"], [66, 58, "#7fb069"]].map(([x, y, c], i) => (
        <circle key={i} cx={x as number} cy={y as number} r="8" fill={c as string} />
      ))}
      <path d="M150 90 L184 30" stroke="#8b6a43" strokeWidth="5" /><path d="M184 30 l8 -12 -6 -2z" fill={C} />
    </g>
  ),
  study: (
    <g {...line}>
      <rect x="44" y="52" width="112" height="14" rx="2" fill={C} />
      <rect x="52" y="38" width="96" height="14" rx="2" fill="#6aa7e0" />
      <rect x="60" y="24" width="80" height="14" rx="2" fill="#e9c46a" />
      <path d="M44 66 H156 V74 H44Z" fill={W} />
      <path d="M150 12 l18 -6 -4 16z" fill="#7fb069" />
      <circle cx="40" cy="30" r="9" fill="#e9c46a" />
    </g>
  ),
  chill: (
    <g {...line}>
      <rect x="40" y="46" width="120" height="34" rx="12" fill="#a9bf9f" />
      <rect x="30" y="38" width="24" height="46" rx="10" fill="#7da07a" /><rect x="146" y="38" width="24" height="46" rx="10" fill="#7da07a" />
      <rect x="50" y="26" width="100" height="28" rx="10" fill="#bcd0b0" />
      <rect x="78" y="40" width="26" height="14" rx="6" fill={C} />
      <path d="M50 84 v8 M150 84 v8" strokeWidth="4" />
      <path d="M164 14 v22 M158 14 h12 l-3 -8 h-6z" fill="#e9c46a" />
    </g>
  ),
  social: (
    <g {...line}>
      <path d="M50 70 L70 20 L90 70Z" fill={C} /><circle cx="70" cy="18" r="5" fill="#e9c46a" />
      <path d="M110 70 L130 24 L150 70Z" fill="#6aa7e0" /><circle cx="130" cy="22" r="5" fill="#e9c46a" />
      {[[40, 30, C], [160, 40, "#7fb069"], [100, 26, "#e9c46a"]].map(([x, y, c], i) => (
        <g key={i}><ellipse cx={x as number} cy={y as number} rx="9" ry="11" fill={c as string} /><path d={`M${x} ${(y as number) + 11} q-4 14 2 24`} fill="none" /></g>
      ))}
      <path d="M0 92 Q100 76 200 92" fill="none" /><circle cx="60" cy="86" r="2" fill={C} stroke="none" /><circle cx="110" cy="82" r="2" fill="#6aa7e0" stroke="none" /><circle cx="150" cy="86" r="2" fill="#e9c46a" stroke="none" />
    </g>
  ),
};

export function VenueArt({ category, name = "", className = "h-36" }: { category: string; name?: string; className?: string }) {
  const kind = artKind(category, name);
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: BG[kind] }} role="img" aria-label={`איור: ${kind}`}>
      <svg viewBox="0 0 200 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <circle cx="14" cy="92" r="36" fill={F} opacity="0.07" />
        <circle cx="190" cy="8" r="30" fill={F} opacity="0.06" />
        {SCENES[kind]}
      </svg>
    </div>
  );
}
