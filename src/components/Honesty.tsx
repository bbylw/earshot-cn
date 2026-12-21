import { useState } from "react";
import { LIMITS, VALIDATION } from "../data/site";
import { Reveal, SectionHead } from "./ui";

const HIGHLIGHTS = [
  { value: "98% / 61%", label: "描述匹配强判定", note: "类别 / 精确变体（125 段留出真录音）" },
  { value: "93%", label: "听见整条声轨", note: "60 秒影片混音里的音效事件" },
  { value: "29 / 30", label: "目录外的构建结果", note: "比兜底设计更贴合描述；模型评判" },
  { value: "0.92", label: "真录音 vs 合成", note: "ROC-AUC，留出整类声音家族" },
];

const TABS = [
  { id: "limits", label: `边界 · ${LIMITS.length} 条` },
  { id: "validation", label: `验证 · ${VALIDATION.length} 项` },
] as const;

type HonestyTab = (typeof TABS)[number]["id"];

export function Honesty() {
  const [tab, setTab] = useState<HonestyTab>("limits");

  const onTabKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const idx = TABS.findIndex((t) => t.id === tab);
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % TABS.length;
    if (e.key === "ArrowLeft") next = (idx - 1 + TABS.length) % TABS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = TABS.length - 1;
    const target = TABS[next];
    setTab(target.id);
    requestAnimationFrame(() => document.getElementById(`honesty-tab-${target.id}`)?.focus());
  };

  return (
    <section
      id="honesty"
      className="relative overflow-hidden border-t border-[#11110e]/10 bg-paper py-20 text-[#11110e] md:py-28"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage: "radial-gradient(rgba(17,17,14,0.16) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
        aria-hidden="true"
      />
      <div className="shell relative">
        <SectionHead
          light
          no="05"
          en="HONESTY · 边界与验证"
          title={
            <>
              它擅长什么，
              <br />
              不擅长什么。
            </>
          }
          lead={
            <>
              每个数字都带着测量方法，公开写在 docs/VALIDATION.md 与 docs/LIMITS.md 里。
              相信它的前提，是知道它在哪里会失手。
            </>
          }
        />

        <Reveal className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#11110e]/15 bg-[#11110e]/12 lg:grid-cols-4">
          {HIGHLIGHTS.map((h, i) => (
            <div key={h.label} className="bg-paper px-3.5 py-4 md:px-6 md:py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                <span className="font-mono text-[10px] text-[#11110e]/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="label text-[9.5px] text-[#11110e]/60 md:text-[11px]">
                  {h.label}
                </span>
              </div>
              <div className="tnum mt-4 font-serif text-[clamp(1.45rem,6vw,2.9rem)] leading-none font-black md:mt-5">
                {h.value}
              </div>
              <p className="mt-2.5 text-[11px] leading-[1.75] text-[#11110e]/65 md:mt-3 md:text-[12px]">
                {h.note}
              </p>
            </div>
          ))}
        </Reveal>

        <Reveal delay={0.06} className="mt-6">
          <div className="overflow-hidden rounded-2xl border border-[#11110e]/15 bg-[#f6f2e7]/85">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#11110e]/15 px-4 py-3.5 md:px-5">
              <span className="label text-[#11110e]/65">翻开来看</span>
              <div
                className="ml-auto flex rounded-full border border-[#11110e]/15 bg-paper p-1"
                role="tablist"
                aria-label="边界与验证"
                onKeyDown={onTabKey}
              >
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    id={`honesty-tab-${t.id}`}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    aria-controls="honesty-panel"
                    tabIndex={tab === t.id ? 0 : -1}
                    onClick={() => setTab(t.id)}
                    className={`min-h-8 rounded-full px-3.5 py-1.5 font-mono text-[10.5px] transition-colors ${
                      tab === t.id
                        ? "bg-[#11110e] text-paper"
                        : "text-[#11110e]/65 hover:text-[#11110e]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              id="honesty-panel"
              role="tabpanel"
              aria-labelledby={`honesty-tab-${tab}`}
              className="px-4 py-5 md:px-7 md:py-7"
            >
              {tab === "limits" ? (
                <div>
                  <ol className="grid gap-x-10 md:grid-cols-2">
                    {LIMITS.map((l, i) => (
                      <li
                        key={l}
                        className="flex gap-3 border-b border-[#11110e]/12 py-3.5 last:border-b-0"
                      >
                        <span className="mt-0.5 font-mono text-[10px] text-[#11110e]/60">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <p className="text-[13px] leading-[1.9] text-[#11110e]/80">{l}</p>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-5 grid gap-2 rounded-xl border border-[#ff6a3d]/45 bg-[#ff6a3d]/8 px-4 py-4 md:grid-cols-12 md:items-center md:gap-5">
                    <p className="font-mono text-[11px] leading-relaxed text-[#b33d1c] md:col-span-5">
                      「指标找不到问题了；一个人应该亲耳听一遍。」
                    </p>
                    <p className="text-[12.5px] leading-[1.85] text-[#11110e]/68 md:col-span-7">
                      earshot
                      自己的模型并没有预测出人耳对声音的评价，所以写实的声音改为从录音学习，聆听模型只当评委。新做的最后一批声音，也还在等人耳评判。
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <dl className="grid gap-x-10 md:grid-cols-2">
                    {VALIDATION.map((v, i) => (
                      <div
                        key={v.label}
                        className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1.5 border-b border-[#11110e]/12 py-3.5 last:border-b-0"
                      >
                        <dt className="text-[13px] leading-snug text-[#11110e]/75">
                          <span className="mr-2 font-mono text-[9.5px] text-[#11110e]/60">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          {v.label}
                        </dt>
                        <dd className="tnum font-serif text-[1.15rem] leading-none font-black whitespace-nowrap sm:text-[1.4rem]">
                          {v.value}
                        </dd>
                        <dd className="col-span-2 text-[12px] leading-[1.8] text-[#11110e]/65">
                          {v.note}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 font-mono text-[10.5px] leading-relaxed text-[#11110e]/65">
                    注：「首选命中」指第一个挑中的设计正是对的；分数区间来自五个开发集。最后的 29/30
                    由聆听模型评判，不是人耳。
                  </p>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-x-8 gap-y-2 border-t border-[#11110e]/25 pt-5 text-[12px] leading-[1.85] text-[#11110e]/65 md:grid-cols-3">
          <p>
            <span className="label mr-2 text-[#11110e]/60">许可</span>
            代码以 MIT 开源；CLAP 为 Apache-2.0，AST 为 BSD-3-Clause。
          </p>
          <p>
            <span className="label mr-2 text-[#11110e]/60">归属</span>
            渲染结果归调用者，个人与商用皆可，无需署名。
          </p>
          <p>
            <span className="label mr-2 text-[#11110e]/60">来源</span>
            学习录音全部为 CC0 或公有领域，逐条记在 CREDITS.md。
          </p>
        </div>
      </div>
    </section>
  );
}
