import { interestById } from "@/lib/types";

// Illustrated cover per activity type (instead of photos of real places, which we don't have rights to).
const TONES: Record<string, [string, string]> = {
  food: ["#f6d9c7", "#d9774b"],
  cafe: ["#efe1c6", "#8b6a43"],
  fastfood: ["#fbe3b5", "#d9774b"],
  sport: ["#e3ebd9", "#3d5a3c"],
  bowling: ["#dfe7f2", "#3d5a7c"],
  escape: ["#e6ded3", "#26331f"],
  cinema: ["#efd9df", "#8a3d5a"],
  games: ["#e5def2", "#5a3d8a"],
  creative: ["#f6e3c7", "#c2683a"],
  study: ["#e3ebd9", "#4f6b4e"],
  nature: ["#dcebd2", "#3d5a3c"],
  chill: ["#eef0e6", "#6b7a64"],
  social: ["#f6d9c7", "#a9502a"],
};

export function VenueArt({ category, className = "h-36" }: { category: string; className?: string }) {
  const [bg, fg] = TONES[category] ?? ["#e3ebd9", "#3d5a3c"];
  return (
    <div className={`relative grid place-items-center overflow-hidden ${className}`} style={{ background: bg }} aria-hidden>
      <svg viewBox="0 0 200 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <circle cx="30" cy="85" r="40" fill={fg} opacity="0.12" />
        <circle cx="175" cy="15" r="32" fill={fg} opacity="0.1" />
        <path d="M0 70 Q50 50 100 70 T200 65 V100 H0Z" fill={fg} opacity="0.08" />
      </svg>
      <span className="step relative text-6xl drop-shadow-sm">{interestById(category).icon}</span>
    </div>
  );
}
