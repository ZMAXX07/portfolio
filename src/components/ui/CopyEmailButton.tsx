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
    <div className="inline-flex items-center">
      <button
        type="button"
        onClick={handleCopy}
        className={`clip-cut-sm inline-flex min-h-[52px] items-center gap-2 border px-6 py-3 font-mono text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer ${
          copied
            ? 'border-sage bg-sage text-void font-semibold'
            : 'border-grid bg-surface text-ink-primary hover:border-signal hover:text-signal'
        }`}
        aria-label={copied ? 'Email copied to clipboard' : 'Copy email address'}
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" strokeWidth={2} />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" strokeWidth={1.75} />
            <span>Copy Address</span>
          </>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? `${PROFILE.email} copied to clipboard.` : ''}
      </span>
    </div>
  );
}
