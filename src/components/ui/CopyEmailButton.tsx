import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { PROFILE } from '../../data/profile';

export function CopyEmailButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback for restricted clipboard contexts
      const el = document.createElement('textarea');
      el.value = PROFILE.email;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 font-mono text-xs tracking-[0.1em] uppercase transition-colors cursor-pointer ${
          copied
            ? 'border-sage bg-sage text-void font-semibold'
            : 'border-grid bg-surface text-ink-secondary hover:border-signal hover:text-ink-primary'
        }`}
        aria-label={copied ? 'Email address copied to clipboard' : 'Copy email address'}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" strokeWidth={2} />
            <span>COPIED</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>COPY EMAIL</span>
          </>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? `${PROFILE.email} copied to clipboard.` : ''}
      </span>
    </div>
  );
}
