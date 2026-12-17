"use client";

import { useEffect, useState } from "react";

// The public address of the live site. Invite links always point here, so a link
// created while testing on this computer (localhost) still works for friends.
const LIVE_SITE = "https://team09-olive.vercel.app";

export function InviteLink({ path, title }: { path: string; title: string }) {
  const [url, setUrl] = useState(LIVE_SITE + path);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const local = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    setUrl((local ? LIVE_SITE : window.location.origin) + path);
  }, [path]);

  const text = `בואו נתכנן יחד את "${title}" ב-Triple! ממלאים שאלון קצר כאן: ${url}`;
  return (
    <div className="flex flex-col gap-2">
      <div dir="ltr" className="truncate rounded-2xl border-2 border-dashed border-sage bg-white px-4 py-2 text-sm text-soft">
        {url}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary !py-1.5 text-sm"
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? "הועתק ✓" : "העתקת הקישור"}
        </button>
        <a className="btn btn-ghost !py-1.5 text-sm" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>
          שליחה בוואטסאפ
        </a>
      </div>
    </div>
  );
}
