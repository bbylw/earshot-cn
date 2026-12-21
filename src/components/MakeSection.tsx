import { useState } from "react";
import { ASK_TABLE, OUTPUT_TOKENS } from "../data/site";
import { AxesLab } from "./AxesLab";
import { Reveal, SectionHead } from "./ui";

const EXTRA_LINES: { code: string; zh: string }[] = [
  {
    code: "also: step/gravel, step/floorboard, step/heels",
    zh: "三个备选，想换用 --sound ID 直接指定。",
  },
  {
    code: "built from: tyres/screech; car_door/slam (-7 semitones); …",
    zh: "这个声音由哪些录音部件拼成，各自动了什么手脚。",
  },
  {
    code: "not followed / not in this sound / not understood: …",
    zh: "没照做的、这个声音里没有的、没听懂的部分，各占一行。",
  },
  {
    code: "also (the pick is a guess): earshot makes no singing; …",
    zh: "目录里没有时的坦白：这只是最接近的声音，并给出 build 的命令。",
  },
];

export function MakeSection() {
  const [sel, setSel] = useState(0);
  const current = OUTPUT_TOKENS.at(sel) ?? OUTPUT_TOKENS[0];

  return (
    <section id="make" className="scroll-mt-16 border-t border-line bg-ink-2/40 py-24 md:py-32">
      <div className="shell">
        <SectionHead
          no="03"
          en="MAKE · 点单"
          title={
            <>
              说人话，
              <br />
              它听得懂。
            </>
          }
          lead={
            <>
              <span className="font-mono text-[13px] text-lime">earshot make</span>{" "}
              读请求、排目录、挑出最合适的设计、按请求里的控制量渲染一段新声音，写出前再检查一遍。全程不加载模型，一个单声只要几秒。
              先把「是什么」说清楚，再补感受、材质和数字。
            </>
          }
        />

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <span className="label text-muted">请求里能读出的东西</span>
              <span className="ml-auto font-mono text-[10px] text-muted-2">英文 · 德文</span>
            </div>
            <ul>
              {ASK_TABLE.map((row, i) => (
                <li key={row.key} className="group border-b border-line py-4">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[10px] text-muted-2">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-[15px] font-medium text-paper">{row.key}</h3>
                    <span className="font-mono text-[10px] tracking-wide text-muted-2">
                      {row.en}
                    </span>
                  </div>
                  <p className="mt-1.5 pl-6 text-[13.5px] leading-[1.85] text-muted">{row.what}</p>
                  <p className="mt-2 pl-6 font-mono text-[11.5px] text-lime/85">{row.example}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 font-mono text-[11px] leading-relaxed text-muted-2">
              选项优先于文字：--pitch、--dur、--voice、--events、--lufs 与八条轴（--bright …
              --motion，各取 −1 到 1），或 --sound ID
              直接点名。想微调，用形容词再问一次（「再软一点」「干一些」「长一点」），比翻目录更有效。
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <AxesLab />

            <div className="panel mt-8 overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-4 py-3 md:px-5">
                <span className="label text-muted">一条回答，读得懂七件事</span>
                <span className="font-mono text-[10px] text-muted-2">点词看解释</span>
              </div>
              <div className="px-4 pt-5 md:px-5">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-2 font-mono text-[13px] leading-relaxed md:text-[15px]">
                  {OUTPUT_TOKENS.map((t, i) => (
                    <button
                      key={t.text}
                      type="button"
                      onClick={() => setSel(i)}
                      onMouseEnter={() => setSel(i)}
                      aria-pressed={sel === i}
                      className={`rounded-md px-1.5 py-0.5 transition-colors ${
                        sel === i
                          ? "bg-lime text-ink"
                          : "bg-panel-2/60 text-paper/80 hover:bg-panel-2 hover:text-lime"
                      }`}
                    >
                      {t.text}
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex flex-col gap-1.5 rounded-xl border border-line bg-ink/60 p-4 sm:flex-row sm:gap-4">
                  <span className="label shrink-0 pt-0.5 text-lime">{current.label}</span>
                  <p className="text-[13.5px] leading-[1.85] text-paper/80">{current.desc}</p>
                </div>
              </div>
              <div className="mt-5 grid gap-px border-t border-line bg-line sm:grid-cols-2">
                {EXTRA_LINES.map((x) => (
                  <div key={x.code} className="bg-panel px-4 py-3.5 md:px-5">
                    <code className="block break-words font-mono text-[11px] leading-relaxed text-orange">
                      {x.code}
                    </code>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{x.zh}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
