"use client";

import { useState } from "react";
import { email } from "@/data/socials";

const CopyEmail = () => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return; // blocked by the browser; the address is still there to select
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-between gap-4 border-t border-white/15 py-5">
      <a
        href={`mailto:${email}`}
        className="min-w-0 break-all transition-colors duration-500 hover:text-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400"
      >
        {email}
      </a>
      <button
        type="button"
        aria-label="Copy email address"
        onClick={copy}
        className="shrink-0 text-sm text-gray-400 transition-colors duration-500 hover:text-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400"
      >
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
};

export default CopyEmail;
