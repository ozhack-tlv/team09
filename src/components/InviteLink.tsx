"use client";

import { useEffect, useState } from "react";

export function InviteLink({ path, title }: { path: string; title: string }) {
  const [url, setUrl] = useState(path);
  const [copied, setCopied] = useState(false);
  useEffect(() => setUrl(window.location.origin + path), [path]);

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
