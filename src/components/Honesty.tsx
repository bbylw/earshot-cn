import { LIMITS, VALIDATION } from "../data/site";
import { Reveal, SectionHead } from "./ui";

export function Honesty() {
  return (
    <section
      id="honesty"
      className="relative scroll-mt-16 overflow-hidden bg-paper py-24 text-[#11110e] md:py-32"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage: "radial-gradient(rgba(17,17,14,0.16) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
        aria-hidden="true"
      />
      <div className="shell relative">
        <SectionHead
          light
          no="08"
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

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <div className="flex items-baseline justify-between border-b border-[#11110e]/25 pb-3">
              <span className="label text-[#11110e]/60">验证台账</span>
              <span className="font-mono text-[10px] text-[#11110e]/45">数字 · 方法</span>
            </div>
            <dl>
              {VALIDATION.map((v, i) => (
                <div
                  key={v.label}
                  className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-1 border-b border-[#11110e]/15 py-4 sm:grid-cols-12 sm:gap-6"
                >
                  <dt className="order-2 text-[13px] leading-snug text-[#11110e]/65 sm:order-1 sm:col-span-4">
                    <span className="mr-2 font-mono text-[10px] text-[#11110e]/35">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {v.label}
                  </dt>
                  <dd className="order-1 sm:order-2 sm:col-span-3">
                    <span className="tnum font-serif text-[1.75rem] leading-none font-black sm:text-[2rem]">
                      {v.value}
                    </span>
                  </dd>
                  <dd className="order-3 col-span-2 text-[12px] leading-[1.8] text-[#11110e]/55 sm:col-span-5">
                    {v.note}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 font-mono text-[10.5px] leading-relaxed text-[#11110e]/50">
              注：「首选命中」指第一个挑中的设计正是对的；分数区间来自五个开发集。最后的 29/30
              由聆听模型评判，不是人耳。
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl bg-[#11110e] p-5 text-paper shadow-[0_30px_60px_-30px_rgba(17,17,14,0.7)] md:p-7">
              <div className="flex items-center gap-2 border-b border-line pb-4">
                <span className="size-2 rounded-full bg-orange" />
                <span className="label text-paper/65">界限 · limits</span>
                <span className="ml-auto font-mono text-[10px] text-muted-2">7 条</span>
              </div>
              <ol className="mt-4 space-y-3.5">
                {LIMITS.map((l, i) => (
                  <li key={l} className="flex gap-3">
                    <span className="mt-0.5 font-mono text-[10px] text-lime">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="text-[13px] leading-[1.9] text-paper/78">{l}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-5 rounded-xl border border-orange/40 bg-orange/10 px-4 py-3.5">
                <p className="font-mono text-[11px] leading-relaxed text-orange">
                  「指标找不到问题了；一个人应该亲耳听一遍。」
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-paper/60">
                  earshot
                  自己的模型并没有预测出人耳对声音的评价，所以写实的声音改为从录音学习，聆听模型只当评委。新做的最后一批声音，也还在等人耳评判。
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-6 border-t border-[#11110e]/25 pt-8 md:grid-cols-3">
          <div>
            <span className="label text-[#11110e]/55">代码许可</span>
            <p className="mt-2 text-[13.5px] leading-[1.9] text-[#11110e]/75">
              代码以 MIT 许可开源。模型来自各自作者：CLAP 为 Apache-2.0，AST 为 BSD-3-Clause。
            </p>
          </div>
          <div>
            <span className="label text-[#11110e]/55">你的声音</span>
            <p className="mt-2 text-[13.5px] leading-[1.9] text-[#11110e]/75">
              earshot 渲染的一切都属于渲染它的人：个人、商用皆可，无需署名。你用自己的录音做
              fit，拟合结果沿用那段录音的许可。
            </p>
          </div>
          <div>
            <span className="label text-[#11110e]/55">录音来源</span>
            <p className="mt-2 text-[13.5px] leading-[1.9] text-[#11110e]/75">
              学习用到的录音全部是 CC0 或公有领域献礼：BigSoundBank、Kenney、VCSL、VSCO-2
              CE、Karoryfer 与 Freesound 上的 CC0 上传，逐一记在 CREDITS.md 里。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
