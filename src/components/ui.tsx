import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { highlightJson } from "../lib/json";

export function Reveal({
  children,
  delay = 0,
  y = 26,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({
  no,
  en,
  title,
  lead,
  light = false,
}: {
  no: string;
  en: string;
  title: ReactNode;
  lead?: ReactNode;
  light?: boolean;
}) {
  return (
    <div className="mb-10 md:mb-14">
      <div
        className={`flex items-center gap-3 border-t pt-4 ${
          light ? "border-[#11110e]/20 text-[#11110e]" : "border-line text-paper"
        }`}
      >
        <span className="label opacity-60">{no}</span>
        <span className={`size-1.5 rotate-45 ${light ? "bg-[#11110e]" : "bg-lime"}`} />
        <span className="label opacity-80">{en}</span>
        <span
          className={`ml-auto hidden h-px flex-1 sm:block ${light ? "bg-[#11110e]/15" : "bg-line"}`}
        />
        <span className="label hidden opacity-45 sm:inline">EARSHOT · v1.0.0</span>
      </div>
      <div className="mt-8 grid gap-6 md:mt-10 md:grid-cols-12 md:gap-10">
        <h2 className="display text-[clamp(2.1rem,5.2vw,4.4rem)] md:col-span-7">{title}</h2>
        {lead && (
          <div
            className={`max-w-xl text-[15px] leading-[1.95] md:col-span-5 md:pt-2 md:text-base ${
              light ? "text-[#11110e]/70" : "text-muted"
            }`}
          >
            {lead}
          </div>
        )}
      </div>
    </div>
  );
}

const COPY_TONES = {
  ghost:
    "border-line px-3 py-1.5 font-mono text-[11px] text-paper/70 hover:border-lime hover:text-lime",
  lime: "border-transparent bg-lime px-5 py-3.5 font-sans text-[14px] font-semibold text-ink hover:bg-paper",
} as const;

export function CopyButton({
  text,
  label = "复制",
  doneLabel = "已复制",
  tone = "ghost",
  className = "",
}: {
  text: string;
  label?: string;
  doneLabel?: string;
  tone?: keyof typeof COPY_TONES;
  className?: string;
}) {
  const [done, setDone] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* clipboard unavailable */
      }
      document.body.removeChild(ta);
    }
    setDone(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 1800);
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full border transition-colors ${COPY_TONES[tone]} ${className}`}
        aria-label={`${label}：${text.slice(0, 40)}`}
      >
        {done ? <Check className="size-4" /> : <Copy className="size-4" />}
        <span aria-hidden="true">{done ? doneLabel : label}</span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {done ? `已复制：${label}` : ""}
      </span>
    </>
  );
}

export function GithubMark({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export function WaveMark({ className = "h-4 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 16" fill="none" className={className} aria-hidden="true">
      {[
        [1, 4, 8],
        [5, 1, 14],
        [9, 5, 6],
        [13, 0, 16],
        [17, 3, 10],
        [21, 5, 6],
        [25, 2, 12],
      ].map(([x, y, h]) => (
        <rect key={x} x={x} y={y} width="2.2" height={h} rx="1.1" fill="currentColor" />
      ))}
    </svg>
  );
}

export function JsonBlock({ value, className = "" }: { value: unknown; className?: string }) {
  const html = highlightJson(JSON.stringify(value, null, 2));
  return (
    <pre
      className={`code-scroll overflow-auto font-mono text-[12px] leading-[1.75] text-paper/80 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Small static equalizer used as decoration next to "playing" labels. */
export function EqBars({
  active = false,
  className = "",
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex h-3.5 items-end gap-[2px] ${className}`} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="w-[2px] rounded-full bg-current"
          style={{
            height: active ? "100%" : `${[45, 80, 55, 70][i]}%`,
            animation: active
              ? `eq ${0.6 + i * 0.13}s ease-in-out ${i * 0.08}s infinite`
              : undefined,
            transformOrigin: "bottom",
          }}
        />
      ))}
    </span>
  );
}
