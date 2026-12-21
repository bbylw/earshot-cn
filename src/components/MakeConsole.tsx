import { useEffect, useRef, useState } from "react";
import { Play, Square, Terminal } from "lucide-react";
import { playPreset, stopAll, subscribeStop } from "../audio/engine";
import { MAKE_PRESETS, type MakePreset, type PresetId } from "../data/site";
import { EqBars } from "./ui";

const PRESET_SECONDS: Record<PresetId, number> = {
  knock: 1.15,
  whoosh: 0.7,
  steps: 1.95,
  success: 0.65,
  campfire: 4.35,
  whale: 3.7,
};

function lineTone(line: string) {
  if (/^\s{2}/.test(line)) return "text-muted";
  if (line.startsWith("also")) {
    return line.includes("guess") ? "text-orange" : "text-muted";
  }
  if (line.startsWith("not understood") || line.startsWith("played:")) return "text-orange";
  return "text-paper/90";
}

/** One run of the demo terminal. Remounted (via key) whenever the preset changes. */
function TerminalRun({ preset }: { preset: MakePreset }) {
  const reduceMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [typed, setTyped] = useState(() => (reduceMotion ? preset.cmd : ""));
  const [shown, setShown] = useState(() => (reduceMotion ? preset.out.length : 0));
  const [playing, setPlaying] = useState(false);
  const timers = useRef<number[]>([]);
  const playTimer = useRef<number | null>(null);

  useEffect(() => {
    if (reduceMotion) return;
    const ids: number[] = [];
    const timeouts: number[] = [];
    let i = 0;
    const typer = window.setInterval(() => {
      i = Math.min(preset.cmd.length, i + 3);
      setTyped(preset.cmd.slice(0, i));
      if (i >= preset.cmd.length) {
        window.clearInterval(typer);
        const t1 = window.setTimeout(() => {
          preset.out.forEach((_, idx) => {
            const t2 = window.setTimeout(() => setShown(idx + 1), idx * 75);
            timeouts.push(t2);
            timers.current.push(t2);
          });
        }, 160);
        timeouts.push(t1);
        timers.current.push(t1);
      }
    }, 14);
    ids.push(typer);
    timers.current.push(typer);
    return () => {
      ids.forEach((id) => window.clearInterval(id));
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, [preset, reduceMotion]);

  useEffect(() => {
    return subscribeStop(() => {
      setPlaying(false);
      if (playTimer.current) window.clearTimeout(playTimer.current);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (playTimer.current) window.clearTimeout(playTimer.current);
    };
  }, []);

  const togglePlay = () => {
    if (playing) {
      stopAll();
      setPlaying(false);
      if (playTimer.current) window.clearTimeout(playTimer.current);
      return;
    }
    playPreset(preset.id);
    setPlaying(true);
    if (playTimer.current) window.clearTimeout(playTimer.current);
    playTimer.current = window.setTimeout(
      () => setPlaying(false),
      PRESET_SECONDS[preset.id] * 1000,
    );
  };

  const typing = typed.length < preset.cmd.length;

  return (
    <>
      <div className="min-h-[150px] px-4 py-3 font-mono text-[11.5px] leading-[1.85] md:min-h-[156px] md:px-5 md:text-[12.5px]">
        <div className="break-words text-paper/65">
          <span className="mr-2 text-lime">$</span>
          <span className="text-paper">{typed}</span>
          {typing && (
            <span className="ml-0.5 inline-block h-[1.05em] w-[7px] translate-y-[2px] animate-blink bg-lime" />
          )}
        </div>
        <div className="mt-2 space-y-0.5">
          {preset.out.map((line, idx) => (
            <div
              key={`${preset.id}-${idx}`}
              className={`break-words whitespace-pre-wrap transition-opacity duration-300 ${lineTone(line)} ${
                idx < shown ? "opacity-100" : "opacity-0"
              }`}
            >
              {line}
            </div>
          ))}
        </div>
      </div>

      <div className="m-3 mt-0 flex flex-col gap-3 rounded-xl border border-line bg-ink/60 p-3 sm:flex-row sm:items-center md:m-4 md:mt-0">
        <button
          type="button"
          onClick={togglePlay}
          className={`btn min-h-10 shrink-0 px-4 py-2.5 text-[13px] ${playing ? "btn-ghost border-lime text-lime" : "btn-lime"}`}
        >
          {playing ? (
            <Square className="size-3.5 fill-current" />
          ) : (
            <Play className="size-3.5 fill-current" />
          )}
          {playing ? "停止" : preset.playLabel}
          {playing && <EqBars active className="ml-1" />}
        </button>
        <p className="text-[12.5px] leading-relaxed text-muted">{preset.note}</p>
      </div>
    </>
  );
}

export function MakeConsole() {
  const [presetId, setPresetId] = useState<PresetId>("knock");
  const preset = MAKE_PRESETS.find((p) => p.id === presetId) ?? MAKE_PRESETS[0];

  const selectPreset = (next: PresetId) => {
    if (next === presetId) return;
    stopAll();
    setPresetId(next);
  };

  const onTabKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const idx = MAKE_PRESETS.findIndex((p) => p.id === presetId);
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % MAKE_PRESETS.length;
    if (e.key === "ArrowLeft") next = (idx - 1 + MAKE_PRESETS.length) % MAKE_PRESETS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = MAKE_PRESETS.length - 1;
    const target = MAKE_PRESETS[next];
    selectPreset(target.id);
    requestAnimationFrame(() => document.getElementById(`make-tab-${target.id}`)?.focus());
  };

  return (
    <div className="panel overflow-hidden bg-[#10100c]/90 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-orange/80" />
          <span className="size-2.5 rounded-full bg-[#ffd36e]/70" />
          <span className="size-2.5 rounded-full bg-lime/70" />
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted">
          <Terminal className="size-3" />
          earshot · 演示终端
        </span>
        <span className="ml-auto rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-muted">
          浏览器实时合成
        </span>
      </div>

      <div
        className="flex flex-wrap gap-1.5 px-4 pt-3 pb-1"
        role="tablist"
        aria-label="示例请求"
        onKeyDown={onTabKey}
      >
        {MAKE_PRESETS.map((p) => (
          <button
            key={p.id}
            id={`make-tab-${p.id}`}
            type="button"
            role="tab"
            aria-selected={p.id === presetId}
            aria-controls="make-panel"
            tabIndex={p.id === presetId ? 0 : -1}
            onClick={() => selectPreset(p.id)}
            className={`chip ${p.id === presetId ? "border-lime bg-lime text-ink hover:text-ink" : ""}`}
          >
            {p.chip}
          </button>
        ))}
      </div>

      <div id="make-panel" role="tabpanel" aria-labelledby={`make-tab-${preset.id}`}>
        <TerminalRun key={preset.id} preset={preset} />
      </div>
    </div>
  );
}
