import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, TOTAL_DESIGNS, type Category } from "../data/site";
import { playGroup } from "../audio/engine";
import { EqBars, Reveal, SectionHead } from "./ui";

type Dot = {
  x: number;
  y: number;
  r: number;
  color: string;
  ci: number;
  index: number;
};

type Pulse = { x: number; y: number; color: string; start: number };

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

function cellHeightFor(width: number) {
  if (width >= 1024) return 268;
  if (width >= 640) return 232;
  return 172;
}

export function SoundWall() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotsRef = useRef<Dot[]>([]);
  const pulsesRef = useRef<Pulse[]>([]);
  const hoverRef = useRef<number>(-1);
  const rafRef = useRef(0);
  const sizeRef = useRef({ w: 0, h: 0 });
  const [dims, setDims] = useState({ w: 0, h: 0, cols: 6, rows: 2, cellH: 268 });
  const [hover, setHover] = useState<{ ci: number; index: number; x: number; y: number } | null>(
    null,
  );
  const [status, setStatus] = useState<{ text: string; color: string } | null>(null);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  const flatIds = useMemo(() => CATEGORIES.map((c) => c.examples), []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { w, h } = sizeRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const dots = dotsRef.current;
    const hoverIdx = hoverRef.current;
    const hx = hoverIdx >= 0 ? dots[hoverIdx] : null;

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      let r = d.r;
      let alpha = 0.62;
      if (hx) {
        const dist = Math.hypot(d.x - hx.x, d.y - hx.y);
        if (d === hx) {
          r = d.r + 1.6;
          alpha = 1;
        } else if (dist < 26) {
          alpha = 0.95;
          r = d.r + 0.5;
        } else {
          alpha = 0.34;
        }
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = d === hx ? "#ffffff" : d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const now = performance.now();
    const pulses = pulsesRef.current;
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      const age = (now - p.start) / 1000;
      if (age > 0.9) {
        pulses.splice(i, 1);
        continue;
      }
      const k = age / 0.9;
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6 + k * 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = (1 - k) * 0.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 + k * 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, []);

  const animate = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    const loop = () => {
      draw();
      if (pulsesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(loop);
      } else {
        rafRef.current = 0;
      }
    };
    rafRef.current = requestAnimationFrame(loop);
  }, [draw]);

  // measure + layout
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const layout = () => {
      const w = Math.max(280, wrap.clientWidth);
      const cols = w >= 1024 ? 6 : w >= 640 ? 4 : 2;
      const rows = Math.ceil(CATEGORIES.length / cols);
      const cellH = cellHeightFor(w);
      const h = rows * cellH;
      const cellW = w / cols;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      sizeRef.current = { w, h };
      setDims({ w, h, cols, rows, cellH });

      const dots: Dot[] = [];
      CATEGORIES.forEach((cat, ci) => {
        const col = ci % cols;
        const row = Math.floor(ci / cols);
        const cx = col * cellW + cellW / 2;
        const cy = row * cellH + 30 + (cellH - 30) / 2;
        const R = Math.min(cellW, cellH - 30) / 2 - 8;
        const n = cat.count;
        const eff = Math.min(R, Math.max(Math.sqrt(n) * 5.4, 22));
        const spacing = eff / Math.sqrt(n);
        const r = Math.max(0.85, Math.min(1.95, spacing * 0.4));
        const offset = ci * 1.7;
        for (let k = 0; k < n; k++) {
          const rad = eff * Math.sqrt((k + 0.5) / n);
          const ang = k * GOLDEN + offset;
          dots.push({
            x: cx + rad * Math.cos(ang),
            y: cy + rad * Math.sin(ang) * 0.94,
            r,
            color: cat.color,
            ci,
            index: k,
          });
        }
      });
      dotsRef.current = dots;
      draw();
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(wrap);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [draw]);

  const findDot = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return -1;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const dots = dotsRef.current;
    let best = -1;
    let bestD = 14;
    for (let i = 0; i < dots.length; i++) {
      const d = Math.hypot(dots[i].x - x, dots[i].y - y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "touch") return;
    const idx = findDot(e.clientX, e.clientY);
    if (idx !== hoverRef.current) {
      hoverRef.current = idx;
      if (idx >= 0) {
        const d = dotsRef.current[idx];
        setHover({ ci: d.ci, index: d.index, x: d.x, y: d.y });
      } else {
        setHover(null);
      }
      if (!rafRef.current) draw();
    }
  };

  const onLeave = () => {
    hoverRef.current = -1;
    setHover(null);
    if (!rafRef.current) draw();
  };

  const trigger = (category: Category, ci: number, index: number, x: number, y: number) => {
    const preset = flatIds[ci];
    const id = preset[index % preset.length];
    playGroup(category.id, index);
    pulsesRef.current.push({ x, y, color: category.color, start: performance.now() });
    setStatus({
      text: `${id} · ${category.zh} · 第 ${index + 1} / ${category.count} 个设计`,
      color: category.color,
    });
    setActiveGroup(category.id);
    animate();
  };

  const onClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const idx = findDot(e.clientX, e.clientY);
    if (idx < 0) return;
    const d = dotsRef.current[idx];
    trigger(CATEGORIES[d.ci], d.ci, d.index, d.x, d.y);
  };

  const legendClick = (cat: Category, ci: number) => {
    const col = ci % dims.cols;
    const row = Math.floor(ci / dims.cols);
    const x = col * (dims.w / dims.cols) + dims.w / dims.cols / 2;
    const y = row * dims.cellH + 30 + (dims.cellH - 30) / 2;
    trigger(cat, ci, 0, x, y);
  };

  const hoverCat = hover ? CATEGORIES[hover.ci] : null;
  const hoverId = hover ? flatIds[hover.ci][hover.index % flatIds[hover.ci].length] : "";

  return (
    <section id="wall" className="relative py-24 md:py-32">
      <div className="shell">
        <SectionHead
          no="02"
          en="SOUND WALL"
          title={
            <>
              922 个声音，
              <br />
              每一个点都会响。
            </>
          }
          lead={
            <>
              目录里的 922 个设计分成 11 组，每个点就是一个设计。悬停看名字，点一下听一声。
              点阵按目录的真实数量排布：最大的那一簇是 309 个从公有领域录音里学来的声音。
            </>
          }
        />

        <Reveal>
          <div className="panel overflow-hidden">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 md:px-6">
              <span className="label inline-flex items-center gap-2 text-muted">
                <span className="inline-block size-1.5 rounded-full bg-lime" />
                catalogue · {TOTAL_DESIGNS} designs · 11 groups
              </span>
              <span className="ml-auto flex min-w-0 items-center gap-2 font-mono text-[11px] text-paper/85">
                {status ? (
                  <>
                    <EqBars active className="text-lime" />
                    <span className="truncate" role="status" aria-live="polite">
                      <span style={{ color: status.color }}>●</span> {status.text}
                    </span>
                  </>
                ) : (
                  <span className="text-muted">
                    <span className="sm:hidden">点一下任意一个点</span>
                    <span className="hidden sm:inline">悬停 / 点击任意一个点</span>
                  </span>
                )}
              </span>
            </div>

            <div
              ref={wrapRef}
              className="relative w-full select-none bg-ink-2/60"
              style={{ height: dims.h || undefined }}
            >
              <canvas
                ref={canvasRef}
                onPointerMove={onMove}
                onPointerLeave={onLeave}
                onPointerDown={onClick}
                className="block cursor-crosshair touch-manipulation"
                role="img"
                aria-label="由 922 个点组成的 earshot 声音目录：11 组设计，数量与目录一致。下方列表可点击试听每组的声音。"
              />

              {/* group labels overlay */}
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                {CATEGORIES.map((cat, ci) => {
                  const col = ci % dims.cols;
                  const row = Math.floor(ci / dims.cols);
                  return (
                    <div
                      key={cat.id}
                      className="absolute flex items-baseline gap-1.5 pr-2 pl-2.5"
                      style={{
                        left: `${(col / dims.cols) * 100}%`,
                        top: row * dims.cellH,
                        width: `${100 / dims.cols}%`,
                        paddingTop: 10,
                      }}
                    >
                      <span className="font-mono text-[9px] text-muted-2">{cat.no}</span>
                      <span className="truncate text-[11.5px] text-paper/75">{cat.zh}</span>
                      <span className="ml-auto font-mono text-[10px] text-muted-2">
                        {cat.count}
                      </span>
                    </div>
                  );
                })}
              </div>

              {hover && hoverCat && (
                <div
                  className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-lime/50 bg-ink/95 px-2.5 py-1.5 font-mono text-[10.5px] whitespace-nowrap text-paper shadow-xl"
                  style={{
                    left: Math.min(Math.max(hover.x, 90), Math.max(90, dims.w - 90)),
                    top: Math.max(hover.y - 10, 44),
                  }}
                >
                  <span style={{ color: hoverCat.color }}>{hoverId}</span>
                  <span className="text-muted"> · {hoverCat.zh}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-3 lg:grid-cols-4">
              {CATEGORIES.map((cat, ci) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => legendClick(cat, ci)}
                  className={`group flex items-center gap-2.5 bg-panel px-3.5 py-3 text-left transition-colors hover:bg-panel-2 ${
                    activeGroup === cat.id ? "bg-panel-2" : ""
                  }`}
                >
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: cat.color }}
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] text-paper/85 group-hover:text-lime">
                      {cat.zh}
                    </span>
                    <span className="block truncate font-mono text-[9.5px] tracking-wider text-muted-2">
                      {cat.en}
                    </span>
                  </span>
                  <span className="tnum ml-auto font-mono text-[15px] text-paper/80">
                    {cat.count}
                  </span>
                </button>
              ))}
              <div className="flex items-center justify-between bg-panel px-3.5 py-3">
                <span className="label text-muted">合计</span>
                <span className="tnum font-mono text-[15px] text-lime">{TOTAL_DESIGNS}</span>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-muted-2">
          <span>* 每个点对应目录中的一个设计；示例 id 来自项目 README 与文档。</span>
          <span>* 每组播放的是浏览器为该类别合成的示意声，实际音色因设计而异。</span>
        </div>
      </div>
    </section>
  );
}
