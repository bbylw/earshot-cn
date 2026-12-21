import { useEffect, useState } from "react";
import { Play, Square } from "lucide-react";
import { playRecipe, stopAll, subscribeStop } from "../audio/engine";
import { RECIPE_DEMOS, RECIPE_FIELDS, type RecipeId } from "../data/site";
import { CopyButton, EqBars, JsonBlock, Reveal, SectionHead } from "./ui";

const TICKS = ["0", "25%", "50%", "75%", "100%"];

function RecipeStudio() {
  const [id, setId] = useState<RecipeId>("car_crash");
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const demo = RECIPE_DEMOS.find((d) => d.id === id) ?? RECIPE_DEMOS[0];

  useEffect(() => {
    const off = subscribeStop(() => {
      setPlaying(false);
      setProgress(0);
    });
    return () => {
      off();
      stopAll();
    };
  }, []);

  const stop = () => {
    stopAll();
    setPlaying(false);
    setProgress(0);
  };

  const select = (next: RecipeId) => {
    stop();
    setId(next);
  };

  const play = () => {
    if (playing) {
      stop();
      return;
    }
    setProgress(0);
    playRecipe(demo.id, (t) => {
      setProgress(t);
      if (t >= demo.duration) {
        setPlaying(false);
      }
    });
    setPlaying(true);
  };

  const recipeJson = {
    name: demo.id,
    says: demo.says,
    dur: demo.duration,
    layers: demo.layers.map((l) => l.json),
  };
  const pct = Math.min(100, (progress / demo.duration) * 100);

  return (
    <div className="panel overflow-hidden bg-[#10100c]/85">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 md:px-5">
        <span className="label text-muted">配方试听台</span>
        <div className="ml-auto flex flex-wrap gap-1.5">
          {RECIPE_DEMOS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => select(d.id)}
              className={`chip ${d.id === id ? "border-lime bg-lime text-ink hover:text-ink" : ""}`}
            >
              {d.id}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12">
        <div className="px-4 py-5 md:px-5 lg:col-span-7 lg:border-r lg:border-line">
          <div className="flex items-baseline gap-3">
            <h3 className="font-serif text-[1.6rem] leading-tight font-black text-paper">
              {demo.title}
            </h3>
            <span className="font-mono text-[11px] text-muted-2">“{demo.says}”</span>
          </div>
          <p className="mt-2.5 max-w-2xl text-[13.5px] leading-[1.9] text-muted">{demo.blurb}</p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={play}
              className={`btn ${playing ? "btn-ghost border-lime text-lime" : "btn-lime"} px-4 py-2.5 text-[13px]`}
            >
              {playing ? (
                <Square className="size-3.5 fill-current" />
              ) : (
                <Play className="size-3.5 fill-current" />
              )}
              {playing ? "停止" : "听这段配方"}
              {playing && <EqBars active className="ml-1" />}
            </button>
            <span className="tnum font-mono text-[12px] text-paper/80">
              {progress.toFixed(2)}{" "}
              <span className="text-muted-2">/ {demo.duration.toFixed(2)} s</span>
            </span>
            {demo.excerptNote && (
              <span className="font-mono text-[10.5px] text-muted-2">{demo.excerptNote}</span>
            )}
          </div>

          <div className="mt-6">
            <div className="relative mb-1.5 ml-0 flex h-4 items-center sm:ml-[9.5rem]">
              {TICKS.map((tk, i) => (
                <span
                  key={tk}
                  className={`absolute whitespace-nowrap font-mono text-[9.5px] text-muted-2 ${i === 0 ? "" : i === TICKS.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`}
                  style={{ left: `${(i / (TICKS.length - 1)) * 100}%` }}
                >
                  {tk === "0" ? `0 s` : tk === "100%" ? `${demo.duration} s` : tk}
                </span>
              ))}
            </div>
            <div className="space-y-1.5">
              {demo.layers.map((l) => {
                const left = (l.start / demo.duration) * 100;
                const width = Math.max(1.5, ((l.end - l.start) / demo.duration) * 100);
                const active = playing && progress >= l.start && progress <= l.end;
                const passed = progress >= l.start;
                return (
                  <div key={l.sound} className="flex items-center gap-2 sm:gap-3">
                    <div className="hidden w-[8.75rem] shrink-0 items-center gap-1.5 sm:flex">
                      <span
                        className="size-1.5 shrink-0 rounded-full"
                        style={{ background: l.color }}
                      />
                      <span
                        className="truncate font-mono text-[10.5px] text-paper/75"
                        title={`${l.sound} · ${l.zh}`}
                      >
                        {l.sound}
                      </span>
                    </div>
                    <div className="relative h-10 flex-1 overflow-hidden rounded-lg border border-line bg-ink/70">
                      <div className="pointer-events-none absolute inset-0 flex justify-between px-1">
                        {TICKS.map((tk) => (
                          <span key={tk} className="h-full w-px bg-line" />
                        ))}
                      </div>
                      <div
                        className="absolute top-1/2 h-5 -translate-y-1/2 rounded-[5px] transition-[filter,opacity] duration-150"
                        style={{
                          left: `${left}%`,
                          width: `${width}%`,
                          minWidth: 12,
                          background: l.color,
                          opacity: active ? 1 : passed ? 0.7 : 0.42,
                          filter: active ? `drop-shadow(0 0 8px ${l.color})` : undefined,
                        }}
                        title={l.zh}
                      />
                      {playing && (
                        <div
                          className="pointer-events-none absolute inset-y-0 w-px bg-lime"
                          style={{ left: `${pct}%`, boxShadow: "0 0 10px rgba(215,255,62,0.9)" }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {demo.layers.map((l) => (
                <div
                  key={l.sound}
                  className="flex items-center gap-2 font-mono text-[10.5px] text-muted"
                >
                  <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ background: l.color }}
                  />
                  <span className="truncate">{l.zh}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col border-t border-line bg-ink/60 lg:col-span-5 lg:border-t-0">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <span className="label text-muted-2">{demo.id}.json</span>
            <CopyButton text={JSON.stringify(recipeJson, null, 2)} label="复制 JSON" />
          </div>
          <JsonBlock value={recipeJson} className="max-h-[340px] flex-1 p-4 md:p-5" />
        </div>
      </div>

      <div className="border-t border-line bg-ink/80 px-4 py-4 md:px-5">
        <div className="mb-2 flex items-center gap-2">
          <span className="label text-muted-2">earshot 的回答（README 节选）</span>
        </div>
        <div className="space-y-1 overflow-x-auto font-mono text-[11px] leading-[1.8] md:text-[11.5px]">
          <div className="break-all text-paper/45">
            <span className="mr-2 text-lime">$</span>
            {demo.cmd}
          </div>
          {demo.out.map((line, i) => (
            <div
              key={line}
              className={`break-words whitespace-pre-wrap ${
                i === 0
                  ? "text-paper"
                  : line.startsWith("built from parts")
                    ? "text-muted"
                    : "text-paper/70"
              }`}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const BUILD_LOG: { text: string; tone?: "lime" | "muted" | "orange" }[] = [
  {
    text: `$ earshot build "a stampede of horses" -o stampede.wav --part "hundreds of hoofbeats, for 6 s, getting louder" --part "a low rumble under everything, soft" --part "a horse neighing, twice, far"`,
    tone: "muted",
  },
  {
    text: `stampede.wav: recipe/a_stampede_of_horses_parts (8.53 s, peak at 6.20 s, -14 LUFS, clean) [built]`,
    tone: "lime",
  },
  {
    text: `built from: horse/trot (scattered 26.2 a second over 6 s, its level drawn: -18, +0 dB); thunder/roll; horse/neigh (2 times, under 3915 Hz)`,
  },
  {
    text: `part 1 'hundreds of hoofbeats, for 6 s, getting louder': horse/trot (scattered 26.2 a second over 6 s, its level drawn: -18, +0 dB)`,
  },
  {
    text: `part 2 'a low rumble under everything, soft': thunder/roll — names 'low rumble' in its own words`,
  },
  { text: `part 3 'a horse neighing, twice, far': horse/neigh (2 times, under 3915 Hz)` },
  {
    text: `fit: z +3.72 for 'a stampede of horses' (the nearest design horse/neigh: z +2.61): sounds like it; recorded: p_real 0.97`,
  },
  {
    text: `tuned in 20 rounds: layer 0 (horse/trot) scatter.rate 16.5 -> 26.2; scatter.pitch 2 -> 1.33; scatter.gain 6 -> 9.4; … fit z +3.16 -> +3.72`,
    tone: "muted",
  },
  { text: `still off: nothing the measures find; a person should listen once`, tone: "orange" },
  {
    text: `next: edit stampede.recipe.json, then: earshot build "a stampede of horses" --recipe stampede.recipe.json`,
    tone: "muted",
  },
];

function ZMeter() {
  const pos = (z: number) => `${Math.min(100, (z / 5) * 100)}%`;
  return (
    <div className="mt-5">
      <div className="flex items-end justify-between">
        <div>
          <div className="label text-muted-2">配方 fit</div>
          <div className="tnum font-serif text-[2.4rem] leading-none font-black text-lime">
            z +3.72
          </div>
        </div>
        <div className="text-right">
          <div className="label text-muted-2">目录里最接近的设计</div>
          <div className="tnum font-mono text-[13px] text-paper/70">horse/neigh · z +2.61</div>
        </div>
      </div>
      <div className="relative mt-4 h-10">
        <div className="absolute inset-x-0 top-4 h-1 rounded-full bg-line" />
        <div
          className="absolute top-4 left-0 h-1 rounded-full bg-lime"
          style={{ width: pos(3.72) }}
        />
        <div className="absolute top-1 left-0 h-7 w-px bg-orange" style={{ left: pos(2.61) }} />
        <div
          className="absolute top-0 left-0 flex -translate-x-1/2 flex-col items-center"
          style={{ left: pos(2.61) }}
        >
          <span className="font-mono text-[9px] whitespace-nowrap text-orange">2.61</span>
        </div>
        <div
          className="absolute top-0 left-0 h-full w-px bg-lime"
          style={{ left: pos(3.0), opacity: 0.55 }}
        />
        <div
          className="absolute top-6 left-0 -translate-x-1/2 font-mono text-[9px] whitespace-nowrap text-muted-2"
          style={{ left: pos(3.0) }}
        >
          门槛 3.0
        </div>
        <div
          className="absolute top-8 left-0 size-2 -translate-x-1/2 rotate-45 bg-lime"
          style={{ left: pos(3.72) }}
        />
        <span
          className="absolute top-0 font-mono text-[9px] text-lime"
          style={{ left: `calc(${pos(3.72)} + 8px)` }}
        >
          3.72
        </span>
      </div>
      <p className="mt-3 font-mono text-[10.5px] leading-relaxed text-muted-2">
        “sounds like it” 需要：声音干净、z ≥ 3.0、比 make 会给出的设计高
        1.0，并且第二只耳朵（AudioSet 标注器，调参器看不到它）不反对；否则只算 “a sketch”。
      </p>
    </div>
  );
}

export function BuildSection() {
  return (
    <section id="build" className="border-t border-line bg-ink-2/40 py-24 md:py-32">
      <div className="shell">
        <SectionHead
          no="05"
          en="BUILD · 配方"
          title={
            <>
              目录里没有的，
              <br />
              就现场造出来。
            </>
          }
          lead={
            <>
              当目录里没有这件东西，回答会直说，并叫来{" "}
              <span className="font-mono text-[13px] text-lime">earshot build</span>：
              给每个部件找一段录音，把它们摆成一份小 JSON
              配方，用自己的耳朵（聆听模型）听一遍，再按种子搜索调数值。 食谱里随附 99 份配方，其中
              59 份能独立回应请求，另外 40 份只是起点。
            </>
          }
        />

        <Reveal>
          <RecipeStudio />
        </Reveal>

        <Reveal delay={0.06} className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {RECIPE_FIELDS.map((f) => (
            <div key={f.name} className="rounded-xl border border-line bg-panel/60 p-3.5">
              <code className="font-mono text-[12px] text-lime">{f.name}</code>
              <p className="mt-1.5 text-[12.5px] leading-[1.8] text-muted">{f.zh}</p>
            </div>
          ))}
        </Reveal>

        <Reveal delay={0.08} className="mt-10">
          <div className="panel grid overflow-hidden lg:grid-cols-12">
            <div className="px-5 py-6 md:px-8 md:py-8 lg:col-span-5">
              <span className="label text-muted">REAL RUN · 一次真实的构建记录</span>
              <h3 className="display mt-4 text-[clamp(1.8rem,3.2vw,2.7rem)]">
                一场万马奔腾，
                <br />
                从三句大白话开始。
              </h3>
              <p className="mt-4 text-[13.5px] leading-[1.95] text-muted">
                目录里没有「万马奔腾」。智能体没有描述参数，而是像调音师一样点名三个部件：几百下马蹄声、6
                秒、越来越响；底下垫一层低沉的隆隆声、要软；一匹马在远处叫两声。
              </p>
              <ol className="mt-6 space-y-4">
                {[
                  [
                    "说出部件",
                    "每个部件都找到了一段录音，并说明它把哪些词认成了什么、哪些词没听懂。",
                  ],
                  [
                    "写成配方，听一遍",
                    "先把声音渲染出来，再用聆听模型对照原话打分；第一版被判为「草图」，因为隆隆声盖住了蹄声。",
                  ],
                  [
                    "调 20 轮",
                    "把部件里的「soft」换算成电平，降低隆隆声；scatter.rate 由 16.5 调到 26.2，pitch 由 2 调到 1.33……贴合度从 z +3.16 升到 +3.72。",
                  ],
                  [
                    "留下余地",
                    "「still off: nothing the measures find; a person should listen once」——指标没问题了，仍然提醒由人耳复核。",
                  ],
                ].map(([title, desc], i) => (
                  <li key={title} className="flex gap-3.5">
                    <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-lime/50 font-mono text-[10px] text-lime">
                      {i + 1}
                    </span>
                    <div>
                      <h4 className="text-[14px] font-medium text-paper">{title}</h4>
                      <p className="mt-1 text-[13px] leading-[1.85] text-muted">{desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <ZMeter />
            </div>

            <div className="flex flex-col border-t border-line bg-ink/70 lg:col-span-7 lg:border-t-0 lg:border-l">
              <div className="flex items-center justify-between border-b border-line px-4 py-3 md:px-6">
                <span className="label text-muted">build 日志 · README 节选</span>
                <span className="font-mono text-[10px] text-muted-2">一次构建约 1 分钟</span>
              </div>
              <div className="code-scroll flex-1 space-y-2 overflow-x-auto px-4 py-5 font-mono text-[10.8px] leading-[1.85] md:px-6 md:text-[11.5px]">
                {BUILD_LOG.map((l, i) => (
                  <p
                    key={i}
                    className={`break-words whitespace-pre-wrap ${
                      l.tone === "lime"
                        ? "text-lime"
                        : l.tone === "orange"
                          ? "text-orange"
                          : l.tone === "muted"
                            ? "text-muted"
                            : "text-paper/85"
                    }`}
                  >
                    {l.text}
                  </p>
                ))}
              </div>
              <div className="border-t border-line px-4 py-3 font-mono text-[10.5px] leading-relaxed text-muted-2 md:px-6">
                配方渲染不加载模型；聆听（fit、heard as、second ear）需要额外安装 listen
                附加包。没有聆听模型时，build 仍会起草、渲染、检查并测量，然后明确说明它没有听见。
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
