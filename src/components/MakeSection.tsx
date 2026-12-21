import { useState } from "react";
import { ASK_TABLE, OUTPUT_TOKENS } from "../data/site";
import { AxesLab } from "./AxesLab";
import { Reveal, SectionHead } from "./ui";

export function MakeSection() {
  const [ask, setAsk] = useState(0);
  const [sel, setSel] = useState(0);
  const current = OUTPUT_TOKENS.at(sel) ?? OUTPUT_TOKENS[0];
  const currentAsk = ASK_TABLE.at(ask) ?? ASK_TABLE[0];

  return (
    <section
      id="make"
      className="border-t border-[#11110e]/10 bg-paper py-20 text-[#11110e] md:py-28"
    >
      <div className="shell">
        <SectionHead
          light
          no="02"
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
              <span className="font-mono text-[13px] text-[#11110e]">earshot make</span>{" "}
              读请求、排目录、挑出最合适的设计，按控制量渲染一段新声音，写出前再检查一遍。全程不加载模型，一个单声只要几秒。
            </>
          }
        />

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-4">
            <div className="flex items-baseline justify-between gap-3 border-b border-[#11110e]/20 pb-3">
              <span className="label">一句话里，它读走三层</span>
              <span className="font-mono text-[10px] text-[#11110e]/65">英文 · 德文</span>
            </div>
            <ul>
              {ASK_TABLE.slice(0, 3).map((row, i) => {
                const open = ask === i;
                return (
                  <li key={row.key} className="border-b border-[#11110e]/12">
                    <button
                      type="button"
                      onClick={() => setAsk(i)}
                      aria-expanded={open}
                      aria-controls={`make-ask-panel-${i}`}
                      className="group block w-full pt-4 pb-3 text-left"
                    >
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`font-mono text-[10px] ${
                            open ? "text-[#11110e]" : "text-[#11110e]/60"
                          }`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <h3 className="text-[15.5px] font-semibold text-[#11110e]">{row.key}</h3>
                        <span className="font-mono text-[10px] tracking-wide text-[#11110e]/60">
                          {row.en}
                        </span>
                        <span
                          className={`ml-auto font-mono text-[13px] transition-transform ${
                            open ? "rotate-45 text-[#11110e]" : "text-[#11110e]/60"
                          }`}
                          aria-hidden="true"
                        >
                          +
                        </span>
                      </div>
                      <p className="mt-2 pl-6 font-mono text-[11.5px] leading-relaxed text-[#11110e]/80">
                        {row.example}
                      </p>
                    </button>
                    <div
                      id={`make-ask-panel-${i}`}
                      aria-hidden={!open}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="pr-2 pb-4 pl-6 text-[13px] leading-[1.85] text-[#11110e]/68">
                          {row.what}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-[12.5px] leading-[1.9] text-[#11110e]/65">
              选项优先于文字：
              <span className="font-mono text-[11.5px]">--pitch、--dur、--sound ID</span>{" "}
              等参数可以直接点名，八条轴各取 −1 到
              1。想微调，用形容词再问一次：「再软一点」「干一些」「长一点」。
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-8">
            <div className="overflow-hidden rounded-[1.5rem] shadow-[0_36px_90px_-48px_rgba(17,17,14,0.65)]">
              <AxesLab />
            </div>

            <div className="mt-5 rounded-[1.25rem] border border-[#11110e]/12 bg-[#f5f1e6]/70 px-4 py-4 md:px-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="label text-[#11110e]/65">一条回答，读得懂七件事</span>
                <span className="font-mono text-[10px] text-[#11110e]/60">点词看解释</span>
              </div>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-1.5 font-mono text-[12px] leading-relaxed md:text-[13px]">
                {OUTPUT_TOKENS.map((t, i) => (
                  <button
                    key={t.text}
                    type="button"
                    onClick={() => setSel(i)}
                    onFocus={() => setSel(i)}
                    onMouseEnter={() => setSel(i)}
                    aria-pressed={sel === i}
                    className={`min-h-8 rounded-md border px-2 py-1 transition-colors sm:min-h-0 sm:py-0.5 ${
                      sel === i
                        ? "border-[#11110e] bg-[#11110e] text-paper"
                        : "border-[#11110e]/12 bg-[#fffdf6] text-[#11110e]/80 hover:border-[#11110e]/40"
                    }`}
                  >
                    {t.text}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-col gap-1 border-t border-[#11110e]/10 pt-3 sm:flex-row sm:gap-4">
                <span className="label shrink-0 pt-0.5 text-[#11110e]">{current.label}</span>
                <p className="text-[13px] leading-[1.85] text-[#11110e]/68" aria-live="polite">
                  {current.desc}
                </p>
              </div>
            </div>

            <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10.5px] text-[#11110e]/65">
              <span>* 完整回执还会列出备选、部件来源与推测边界。</span>
              <span className="hidden sm:inline">* 当前请求：{currentAsk.key}</span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
