"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Re-reads the page data every few seconds, so votes and new joiners show up live
// for everyone looking at the outing (only while the tab is visible).
export function LiveRefresh({ seconds = 3 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(t);
  }, [router, seconds]);
  return null;
}
