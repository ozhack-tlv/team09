import Image from "next/image";
import logo from "../../public/logo.png";

// The team's logo, cropped to the wordmark (the PNG has a lot of empty space around it).
export function Logo({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ aspectRatio: "1254 / 430" }}>
      <Image
        src={logo}
        alt="Triple: less scrolling, more going out"
        fill
        priority={priority}
        sizes="(max-width: 768px) 90vw, 700px"
        className="object-cover mix-blend-multiply"
        style={{ objectPosition: "50% 52%" }}
      />
    </div>
  );
}
