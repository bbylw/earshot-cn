import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Play } from "lucide-react";
import { CATEGORIES, MARQUEE_ITEMS, TOTAL_DESIGNS, type Category } from "../data/site";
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

type Cluster = { ci: number; x: number; y: number; eff: number };

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

function drawLabel(
  ctx: CanvasRenderingContext2D,
  cat: Category,
  x: number,
  y: number,
  active: boolean,
) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '600 12px "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = active ? "#ece7db" : "rgba(236,231,218,0.55)";
  const countText = ` ${cat.count}`;
  const labelW = ctx.measureText(cat.zh).width;
  ctx.font = '500 10px "JetBrains Mono Variable", ui-monospace, monospace';
  const countW = ctx.measureText(countText).width;
  const totalW = labelW + countW;
  const startX = x - totalW / 2;

  ctx.font = '600 12px "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = "left";
  ctx.fillStyle = active ? "#ece7db" : "rgba(236,231,218,0.6)";
  ctx.fillText(cat.zh, startX, y);

  ctx.font = '500 10px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.fillStyle = active ? cat.color : "rgba(150,144,127,0.75)";
  ctx.fillText(countText, startX + labelW, y + 0.5);
  ctx.restore();
}

export function SoundWall() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotsRef = useRef<Dot[]>([]);
  const clustersRef = useRef<Cluster[]>([]);
  const pulsesRef = useRef<Pulse[]>([]);
  const hoverRef = useRef<number>(-1);
  const rafRef = useRef(0);
  const countsRef = useRef<number[]>(CATEGORIES.map(() => 0));
  const sizeRef = useRef({ w: 0, h: 0, mobile: false });
  const activeRef = useRef(0);

  const [activeCat, setActiveCat] = useState(0);
  const [hover, setHover] = useState<{
    ci: number;
    index: number;
    x: number;
    y: number;
    left: number;
  } | null>(null);
  const [status, setStatus] = useState<{ text: string; color: string } | null>(null);

  const flatIds = useMemo(() => CATEGORIES.map((c) => c.examples), []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { w, h, mobile } = sizeRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const active = activeRef.current;
    const dots = dotsRef.current;
    const clusters = clustersRef.current;
    const cx = w / 2;
    const cy = h / 2;

    // faint radar rings give the field depth without competing with the dots.
    ctx.save();
    ctx.strokeStyle = "rgba(236,231,218,0.07)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 7]);
    if (mobile) {
      for (const k of [1, 0.76, 0.5]) {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(w, h) * 0.44 * k, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      for (const k of [1, 0.7, 0.4]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, w * 0.44 * k, h * 0.42 * k, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 58, 0, Math.PI * 2);
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(236,231,218,0.1)";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(215,255,62,0.16)";
      ctx.stroke();
    }
    ctx.restore();

    const activeCluster = clusters.find((c) => c.ci === active);
    if (!mobile && activeCluster) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(activeCluster.x, activeCluster.y, activeCluster.eff + 11, 0, Math.PI * 2);
      ctx.strokeStyle = CATEGORIES[active].color;
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    const hoverIdx = hoverRef.current;
    const hx = hoverIdx >= 0 ? dots[hoverIdx] : null;

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      let r = d.r;
      let alpha = d.ci === active ? 0.95 : 0.4;
      if (hx) {
        const dist = Math.hypot(d.x - hx.x, d.y - hx.y);
        if (d === hx) {
          r = d.r + 1.4;
          alpha = 1;
        } else if (dist < 24) {
          alpha = 0.95;
          r = d.r + 0.45;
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
      ctx.arc(p.x, p.y, 6 + k * 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = (1 - k) * 0.45;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 + k * 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (!mobile) {
      // Center wordmark, drawn on canvas so it stays in the orbit's exact middle.
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(236,231,218,0.9)";
      ctx.font = '900 25px "Noto Serif SC Variable", "Noto Serif CJK SC", serif';
      ctx.fillText("922", cx, cy - 3);
      ctx.font = '500 8.5px "JetBrains Mono Variable", ui-monospace, monospace';
      ctx.fillStyle = "rgba(150,144,127,0.8)";
      ctx.fillText("SOUNDS", cx, cy + 17);
      ctx.restore();

      const centerY = cy;
      for (const cl of clusters) {
        const cat = CATEGORIES[cl.ci];
        const below = cl.y > centerY + 60;
        const ly = below ? cl.y + cl.eff + 22 : cl.y - cl.eff - 22;
        drawLabel(ctx, cat, cl.x, ly, cl.ci === active);
      }
    }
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

  // measure + layout: an 11-cluster constellation on desktop, one focused cluster on mobile.
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const layout = () => {
      activeRef.current = activeCat;
      const w = Math.max(280, wrap.clientWidth);
      const h = Math.max(320, wrap.clientHeight);
      const mobile = w < 640;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      sizeRef.current = { w, h, mobile };

      const dots: Dot[] = [];
      const clusters: Cluster[] = [];
      const cx = w / 2;
      const cy = h / 2;

      const addCluster = (cat: Category, ci: number, ccx: number, ccy: number, eff: number) => {
        clusters.push({ ci, x: ccx, y: ccy, eff });
        const n = cat.count;
        const spacing = eff / Math.sqrt(n);
        const r = Math.max(0.95, Math.min(2, spacing * 0.36));
        const offset = ci * 1.7;
        for (let k = 0; k < n; k++) {
          const rad = eff * Math.sqrt((k + 0.5) / n);
          const ang = k * GOLDEN + offset;
          dots.push({
            x: ccx + rad * Math.cos(ang),
            y: ccy + rad * Math.sin(ang) * 0.94,
            r,
            color: cat.color,
            ci,
            index: k,
          });
        }
      };

      if (mobile) {
        const ci = activeRef.current;
        const eff = Math.min(w * 0.335, h * 0.34);
        addCluster(CATEGORIES[ci], ci, cx, cy + 4, eff);
      } else {
        const rx = Math.min(w * 0.38, 500);
        const ry = Math.min(h * 0.32, 195);
        const start = -Math.PI / 2 + 0.28;
        CATEGORIES.forEach((cat, ci) => {
          const ang = start + (ci * Math.PI * 2) / CATEGORIES.length;
          const eff = Math.min(66, Math.max(Math.sqrt(cat.count) * 3.9, 22));
          addCluster(cat, ci, cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, eff);
        });
      }

      clustersRef.current = clusters;
      dotsRef.current = dots;
      hoverRef.current = -1;
      draw();
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(wrap);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [activeCat, draw]);

  const findDot = (clientX: number, clientY: number, radius = 15) => {
    const canvas = canvasRef.current;
    if (!canvas) return -1;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const dots = dotsRef.current;
    let best = -1;
    let bestD = radius;
    for (let i = 0; i < dots.length; i++) {
      const d = Math.hypot(dots[i].x - x, dots[i].y - y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  };

  const findCluster = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let best: Cluster | null = null;
    let bestD = Infinity;
    for (const c of clustersRef.current) {
      const d = Math.hypot(c.x - x, c.y - y);
      if (d <= c.eff + 12 && d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  };

  const pulseCenter = (ci: number) => {
    const c = clustersRef.current.find((cl) => cl.ci === ci);
    if (c) return { x: c.x, y: c.y };
    return { x: sizeRef.current.w / 2, y: sizeRef.current.h / 2 };
  };

  const trigger = (category: Category, ci: number, index: number, x: number, y: number) => {
    hoverRef.current = -1;
    setHover(null);
    const n = countsRef.current[ci] ?? 0;
    countsRef.current[ci] = n + 1;
    const variation = index === 0 && n > 0 ? n : index;
    const preset = flatIds[ci];
    const id = preset[(index + n) % preset.length];
    playGroup(category.id, variation + n);
    if (activeRef.current !== ci) {
      activeRef.current = ci;
      setActiveCat(ci);
    }
    pulsesRef.current.push({ x, y, color: category.color, start: performance.now() });
    setStatus({
      text: `${id} · ${category.zh} · 第 ${(variation % category.count) + 1} / ${category.count} 个设计`,
      color: category.color,
    });
    animate();
  };

  const triggerCategory = (category: Category, ci: number, pressIndex = 0) => {
    const c = pulseCenter(ci);
    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    const localX = rect ? c.x : 0;
    const localY = rect ? c.y : 0;
    trigger(category, ci, pressIndex, localX, localY);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "touch" || sizeRef.current.mobile) return;
    const idx = findDot(e.clientX, e.clientY);
    if (idx !== hoverRef.current) {
      hoverRef.current = idx;
      if (idx >= 0) {
        const d = dotsRef.current[idx];
        setHover({
          ci: d.ci,
          index: d.index,
          x: d.x,
          y: d.y,
          left: Math.min(Math.max(d.x, 90), Math.max(90, sizeRef.current.w - 90)),
        });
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

  const onCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const idx = findDot(e.clientX, e.clientY, sizeRef.current.mobile ? 24 : 16);
    if (idx >= 0) {
      const d = dotsRef.current[idx];
      trigger(CATEGORIES[d.ci], d.ci, d.index, d.x, d.y);
      return;
    }
    const cluster = findCluster(e.clientX, e.clientY);
    if (cluster) {
      const cat = CATEGORIES[cluster.ci];
      trigger(cat, cluster.ci, 0, cluster.x, cluster.y);
    }
  };

  const active = CATEGORIES[activeCat];
  const hoverCat = hover ? CATEGORIES[hover.ci] : null;
  const hoverId = hover ? flatIds[hover.ci][hover.index % flatIds[hover.ci].length] : "";

  return (
    <section id="wall" className="relative bg-ink">
      <div className="marquee-paused overflow-hidden border-b border-lime bg-lime py-2.5 text-ink">
        <div className="marquee">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={item}
                  className="flex items-center font-mono text-[12px] font-bold tracking-wide"
                >
                  <span className="px-5">{item}</span>
                  <span className="inline-block size-1.5 rotate-45 bg-ink" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="shell py-16 md:py-24">
        <SectionHead
          no="01"
          en="SOUND ATLAS · 声场"
          title={
            <>
              每一个点，
              <br />
              都会响。
            </>
          }
          lead={
            <>
              {TOTAL_DESIGNS} 个设计分成 11
              组，每个点对应目录里的一个真实条目。点一下任意一个点，听一声；也可以沿着分组，看每一类里藏着什么。
            </>
          }
        />

        <Reveal>
          <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-[#0c0c0a] shadow-[0_40px_100px_-50px_rgba(0,0,0,0.9)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 md:px-6">
              <span className="label inline-flex items-center gap-2 text-muted">
                <span className="inline-block size-1.5 rounded-full bg-lime" />
                ATLAS · {TOTAL_DESIGNS} DESIGNS · 11 GROUPS
              </span>
              <span className="ml-auto flex min-w-0 items-center gap-2 font-mono text-[10.5px] text-paper/85">
                {status ? (
                  <>
                    <EqBars active className="text-lime" />
                    <span className="truncate" role="status" aria-live="polite">
                      <span style={{ color: status.color }}>●</span> {status.text}
                    </span>
                  </>
                ) : (
                  <span className="text-muted">
                    <span className="sm:hidden">点任意一个点</span>
                    <span className="hidden sm:inline">悬停看名字，点一下听一声</span>
                  </span>
                )}
              </span>
            </div>

            <div
              ref={wrapRef}
              className="relative h-[430px] w-full touch-manipulation bg-[radial-gradient(ellipse_at_center,rgba(215,255,62,0.055),transparent_65%)] select-none sm:h-[560px] lg:h-[620px]"
            >
              <canvas
                ref={canvasRef}
                onPointerMove={onMove}
                onPointerLeave={onLeave}
                onClick={onCanvasClick}
                className="block cursor-crosshair"
                role="img"
                aria-label="由 922 个点组成的 earshot 声音声场，共 11 组。下方的分组按钮与示例可点击试听。"
              />

              {hover && hoverCat && (
                <div
                  className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-lime/50 bg-ink/95 px-2.5 py-1.5 font-mono text-[10.5px] whitespace-nowrap text-paper shadow-xl"
                  style={{
                    left: hover.left,
                    top: Math.max(hover.y - 10, 44),
                  }}
                >
                  <span style={{ color: hoverCat.color }}>{hoverId}</span>
                  <span className="text-muted"> · {hoverCat.zh}</span>
                </div>
              )}
            </div>

            <div className="grid gap-4 border-t border-line bg-ink/80 px-4 py-5 md:grid-cols-12 md:items-center md:gap-6 md:px-6 md:py-5">
              <div className="flex items-center gap-4 md:col-span-4">
                <span
                  className="tnum font-serif text-[2.7rem] leading-none font-black"
                  style={{ color: active.color }}
                >
                  {active.no}
                </span>
                <div>
                  <span className="label text-muted-2">{active.en}</span>
                  <h3 className="mt-0.5 flex items-baseline gap-2 font-serif text-[1.5rem] leading-tight font-black text-paper md:text-[1.7rem]">
                    {active.zh}
                    <span className="tnum font-mono text-[12px] font-normal text-muted">
                      {active.count}
                    </span>
                  </h3>
                </div>
              </div>
              <p className="text-[13px] leading-[1.85] text-muted md:col-span-5">{active.how}</p>
              <div className="flex flex-wrap items-center gap-1.5 md:col-span-3 md:justify-end">
                {active.examples.slice(0, 3).map((id, idx) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => triggerCategory(active, activeCat, idx + 1)}
                    className="chip px-2.5 py-1 text-[10px]"
                    title={`播放「${id}」所在类别的示意声`}
                  >
                    {id}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => triggerCategory(active, activeCat, 0)}
                  className="inline-flex size-9 items-center justify-center rounded-full border border-lime/50 text-lime transition-colors hover:bg-lime hover:text-ink"
                  aria-label={`试听「${active.zh}」分组`}
                >
                  <Play className="size-3.5 fill-current" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        <div
          className="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible"
          role="group"
          aria-label="声音分组"
        >
          {CATEGORIES.map((cat, ci) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => triggerCategory(cat, ci, 0)}
              aria-pressed={activeCat === ci}
              className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[10.5px] transition-colors ${
                activeCat === ci
                  ? "border-lime bg-lime text-ink"
                  : "border-line text-paper/70 hover:border-lime hover:text-lime"
              }`}
            >
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ background: activeCat === ci ? "#0b0b08" : cat.color }}
              />
              {cat.zh}
              <span className="tnum opacity-60">{cat.count}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-muted-2">
          <span className="md:hidden">* 点阵按真实数量排布；左右滑动切换分组。</span>
          <span className="hidden md:inline">
            * 点阵按目录里的真实数量排布，每个点对应一个设计。
          </span>
          <span>* 试听为浏览器合成的分组示意声，实际音色因设计而异。</span>
        </div>
      </div>
    </section>
  );
}
