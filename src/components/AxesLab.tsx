import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import { playAxes, stopAll, subscribeStop, type Axes, type BaseId } from "../audio/engine";
import { AXES, AXIS_PRESETS, type AxisKey } from "../data/site";
import { EqBars } from "./ui";

const ZERO: Axes = {
  bright: 0,
  hard: 0,
  ring: 0,
  size: 0,
  space: 0,
  width: 0,
  energy: 0,
  motion: 0,
};

const BASES: { id: BaseId; label: string; hint: string }[] = [
  { id: "click", label: "点击", hint: "一枚按键" },
  { id: "whoosh", label: "掠风", hint: "一阵气流" },
  { id: "chime", label: "钟鸣", hint: "一个音" },
];

export function AxesLab() {
  const [base, setBase] = useState<BaseId>("click");
  const [axes, setAxes] = useState<Axes>({ ...ZERO });
  const [follow, setFollow] = useState(true);
  const [playing, setPlaying] = useState(false);
  const interacted = useRef(false);
  const debounce = useRef<number | null>(null);
  const playTimer = useRef<number | null>(null);
  const axesRef = useRef(axes);
  const baseRef = useRef(base);

  useEffect(() => {
    const off = subscribeStop(() => setPlaying(false));
    return () => {
      off();
      if (debounce.current) window.clearTimeout(debounce.current);
      if (playTimer.current) window.clearTimeout(playTimer.current);
    };
  }, []);

  const fire = (b: BaseId, a: Axes) => {
    playAxes(b, a);
    setPlaying(true);
    if (playTimer.current) window.clearTimeout(playTimer.current);
    playTimer.current = window.setTimeout(
      () => setPlaying(false),
      700 + Math.max(0, a.ring) * 1500 + Math.max(0, a.space) * 400,
    );
  };

  const schedulePreview = () => {
    if (!follow || !interacted.current) return;
    if (debounce.current) window.clearTimeout(debounce.current);
    debounce.current = window.setTimeout(() => fire(baseRef.current, axesRef.current), 180);
  };

  const setAxis = (key: AxisKey, value: number) => {
    interacted.current = true;
    const next = { ...axesRef.current, [key]: value };
    axesRef.current = next;
    setAxes(next);
    schedulePreview();
  };

  const pickBase = (id: BaseId) => {
    interacted.current = true;
    baseRef.current = id;
    setBase(id);
    schedulePreview();
  };

  const applyPreset = (partial: Partial<Record<AxisKey, number>>) => {
    interacted.current = true;
    const next: Axes = { ...ZERO };
    (Object.keys(partial) as AxisKey[]).forEach((k) => {
      next[k] = partial[k] ?? 0;
    });
    axesRef.current = next;
    setAxes(next);
    if (follow) fire(baseRef.current, next);
  };

  const reset = () => {
    stopAll();
    interacted.current = false;
    setPlaying(false);
    const next = { ...ZERO };
    axesRef.current = next;
    setAxes(next);
  };

  const togglePlay = () => {
    interacted.current = true;
    if (playing) {
      stopAll();
      setPlaying(false);
      return;
    }
    fire(base, axes);
  };

  return (
    <div className="panel overflow-hidden bg-[#10100c]/90">
      <div className="flex items-center justify-between border-b border-line px-4 py-3 md:px-5">
        <div className="flex items-center gap-2">
          <span className="label text-muted">八轴调音台</span>
          <span className="hidden font-mono text-[10px] text-muted-2 sm:inline">
            as the reader sees it
          </span>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 py-1 font-mono text-[10.5px] text-muted">
          <input
            type="checkbox"
            checked={follow}
            onChange={(e) => setFollow(e.target.checked)}
            className="size-3.5 accent-[#d7ff3e]"
          />
          拖动即试听
        </label>
      </div>

      <div className="px-4 pt-4 md:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label mr-1 text-muted-2">底声</span>
          <div className="inline-flex rounded-full border border-line p-1">
            {BASES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => pickBase(b.id)}
                className={`min-h-9 rounded-full px-3.5 py-2 text-[12.5px] transition-colors ${
                  base === b.id ? "bg-lime text-ink" : "text-paper/70 hover:text-paper"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
          <span className="font-mono text-[10.5px] text-muted-2">
            {BASES.find((b) => b.id === base)?.hint}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {AXIS_PRESETS.map((p) => (
            <button key={p.name} type="button" onClick={() => applyPreset(p.axes)} className="chip">
              {p.name}
            </button>
          ))}
          <button
            type="button"
            onClick={reset}
            className="chip ml-auto text-muted hover:text-paper"
            aria-label="重置所有滑块"
          >
            <RotateCcw className="size-3" />
            归零
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-x-8 gap-y-1.5 px-4 pb-4 sm:grid-cols-2 md:px-5">
        {AXES.map((ax) => {
          const v = axes[ax.key];
          const fill = ((v + 1) / 2) * 100;
          return (
            <div key={ax.key} className="flex items-center gap-3">
              <span className="w-[4.5rem] shrink-0 text-[13px] text-paper/85">{ax.zh}</span>
              <span className="hidden w-[3.2rem] shrink-0 font-mono text-[10px] text-muted-2 lg:inline">
                {ax.en}
              </span>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={v}
                onChange={(e) => setAxis(ax.key, Number(e.target.value))}
                className="range min-w-0 flex-1"
                style={{ "--fill": `${fill}%` } as React.CSSProperties}
                aria-label={`${ax.zh}（${ax.low} 到 ${ax.high}）`}
              />
              <span className="tnum w-10 shrink-0 text-right font-mono text-[11px] text-paper/75">
                {v > 0 ? "+" : ""}
                {v.toFixed(2).replace(/0$/, "")}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 border-t border-line bg-ink/50 px-4 py-4 sm:flex-row sm:items-center md:px-5">
        <button
          type="button"
          onClick={togglePlay}
          className={`btn min-h-10 shrink-0 ${playing ? "btn-ghost border-lime text-lime" : "btn-lime"}`}
        >
          {playing ? (
            <Square className="size-3.5 fill-current" />
          ) : (
            <Play className="size-3.5 fill-current" />
          )}
          {playing ? "停止" : "按这个性格播放"}
          {playing && <EqBars active className="ml-1" />}
        </button>
        <p className="text-[12.5px] leading-relaxed text-muted">
          这八条轴不是音效术语的花活：在请求里说「更大、更暗」「不要那么刺耳」，earshot
          的读者会把它们折算成同样的数值偏移，再渲染声音。
        </p>
      </div>
    </div>
  );
}
