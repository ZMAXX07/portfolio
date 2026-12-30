import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation } from 'wouter';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { X } from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import { PROFILE } from '../../data/profile';
import { SKILL_GROUPS } from '../../data/skills';
import { EASE_EDITORIAL } from '../../lib/sceneState';
import { scrollToTarget } from '../../lib/scroll';

interface TerminalLine {
  id: number;
  kind: 'cmd' | 'out' | 'accent';
  text: string;
}

interface TerminalOverlayProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_LINES: TerminalLine[] = [
  { id: 1, kind: 'accent', text: 'DEVELOPER // ASLAM HUSSAIN HQ TERMINAL v2.0' },
  { id: 2, kind: 'out', text: 'Type "help" for available commands. Press Esc to close.' },
];

export default function TerminalOverlay({ open, onClose }: TerminalOverlayProps) {
  const [, setLocation] = useLocation();
  const [lines, setLines] = useState<TerminalLine[]>(INITIAL_LINES);
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(3);

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const push = (kind: TerminalLine['kind'], text: string) => {
    const id = nextId.current++;
    setLines((prev) => [...prev, { id, kind, text }]);
  };

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    push('cmd', `$ ${raw.trim()}`);

    if (cmd === 'help') {
      push(
        'out',
        'Commands: whoami | projects | stack | open <slug> | contact | goto <section> | clear | exit'
      );
      return;
    }

    if (cmd === 'whoami') {
      push('out', `${PROFILE.fullName}`);
      push('out', `${PROFILE.professionalIdentity}`);
      push('out', `${PROFILE.location} · ${PROFILE.degreeShort} (${PROFILE.cgpa})`);
      return;
    }

    if (cmd === 'projects' || cmd === 'ls projects') {
      PROJECTS.forEach((p) => {
        push('out', `  ${p.index}  ${p.slug.padEnd(22)} ${p.subtitle}`);
      });
      return;
    }

    if (cmd === 'stack' || cmd === 'cat stack') {
      SKILL_GROUPS.forEach((g) => {
        push('out', `  ${g.category}: ${g.skills.map((s) => s.name).join(', ')}`);
      });
      return;
    }

    if (cmd === 'contact') {
      push('out', `  email    : ${PROFILE.email}`);
      push('out', `  github   : ${PROFILE.github}`);
      push('out', `  linkedin : ${PROFILE.linkedin}`);
      return;
    }

    if (cmd.startsWith('open ')) {
      const slug = cmd.slice(5).trim();
      const match = PROJECTS.find((p) => p.slug === slug || p.title.toLowerCase() === slug);
      if (match) {
        push('accent', `Navigating to /work/${match.slug}...`);
        onClose();
        setLocation(`/work/${match.slug}`);
      } else {
        push(
          'out',
          `Project "${slug}" not found. Try: ${PROJECTS.map((p) => p.slug).join(', ')}`
        );
      }
      return;
    }

    if (cmd.startsWith('goto ')) {
      const section = cmd.slice(5).trim();
      const map: Record<string, string> = {
        top: 'top',
        bridge: 'top',
        quarters: 'about',
        hangar: 'work',
        armory: 'capabilities',
        record: 'experience',
        atrium: 'top',
        about: 'about',
        profile: 'about',
        work: 'work',
        missions: 'work',
        capabilities: 'capabilities',
        arsenal: 'capabilities',
        experience: 'experience',
        history: 'experience',
        log: 'experience',
        contact: 'contact',
        comms: 'contact',
      };
      const resolved = map[section];
      if (resolved) {
        onClose();
        setLocation('/');
        window.setTimeout(() => scrollToTarget(`#${resolved}`), 80);
      } else {
        push('out', 'Valid sectors: bridge, hangar, armory, quarters, record, comms');
      }
      return;
    }

    if (cmd === 'clear') {
      setLines(INITIAL_LINES);
      return;
    }

    if (cmd === 'exit' || cmd === 'quit') {
      onClose();
      return;
    }

    push('out', `Unknown command "${cmd}". Type "help" for available commands.`);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          role="dialog"
          aria-modal="true"
          aria-label="Interactive portfolio terminal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-void/80 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <m.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.26, ease: EASE_EDITORIAL }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[min(460px,78vh)] w-full max-w-2xl flex-col border border-grid bg-elevated font-mono text-xs"
          >
            <div className="flex items-center justify-between border-b border-grid bg-void px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 bg-signal" aria-hidden="true" />
                <span className="text-[11px] tracking-[0.1em] text-ink-secondary uppercase">
                  aslam@dimension:~
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-7 w-7 items-center justify-center text-ink-muted hover:text-signal cursor-pointer"
                aria-label="Close terminal"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5 leading-relaxed">
              {lines.map((line) => (
                <pre
                  key={line.id}
                  className={`whitespace-pre-wrap break-words font-mono text-xs ${
                    line.kind === 'cmd'
                      ? 'text-ink-primary'
                      : line.kind === 'accent'
                        ? 'text-signal'
                        : 'text-sage'
                  }`}
                >
                  {line.text}
                </pre>
              ))}
              <div ref={endRef} />
            </div>

            <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-grid bg-void px-4 py-3">
              <span className="text-signal" aria-hidden="true">
                $
              </span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a command (e.g. help, projects, open orqestra)"
                aria-label="Terminal command input"
                className="w-full bg-transparent text-xs text-ink-primary placeholder:text-ink-muted/70 focus:outline-none"
                autoComplete="off"
                spellCheck={false}
              />
            </form>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
