import { motion, useReducedMotion } from "motion/react";
import { Play } from "lucide-react";
import { HERO_STATS } from "../data/site";
import { scrollToId } from "../lib/scroll";
import { MakeConsole } from "./MakeConsole";
import { Scope } from "./Scope";
import { CopyButton, Reveal, WaveMark } from "./ui";

const INSTALL_CMD = `pip install "earshot @ git+https://github.com/Leonxlnx/earshot"`;

export function Hero() {
  const reduce = useReducedMotion();
  const intro = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.85,
            delay,
            ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
          },
        };

  return (
    <section id="top" className="relative overflow-hidden pt-24 md:pt-32">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[620px] w-[1100px] -translate-x-1/2 rounded-full opacity-[0.16] blur-[120px]"
        style={{ background: "radial-gradient(closest-side, #d7ff3e, transparent)" }}
        aria-hidden="true"
      />
      <div
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[540px] opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        aria-hidden="true"
      />

      <div className="shell relative">
        <motion.div
          {...intro(0)}
          className="label flex flex-wrap items-center gap-x-3 gap-y-2 text-paper/75"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-lime" />
          </span>
          <span>给编程智能体的开源音效引擎</span>
          <span className="text-muted-2">/</span>
          <span className="text-muted">v1.0.0 · MIT</span>
          <span className="hidden text-muted-2 md:inline">/</span>
          <span className="hidden text-muted md:inline">CPU-ONLY · NO AUDIO MODEL · OFFLINE</span>
        </motion.div>

        <motion.h1
          {...intro(0.08)}
          className="display mt-6 text-[clamp(3rem,9.6vw,8.8rem)] text-paper md:mt-7"
        >
          把一句话，
          <br />
          渲染成
          <span className="relative inline-block text-lime">
            声音
            <svg
              viewBox="0 0 200 14"
              preserveAspectRatio="none"
              className="absolute -bottom-1 left-0 h-3 w-full text-lime md:-bottom-2 md:h-4"
              aria-hidden="true"
            >
              <path
                d="M3 9 C 32 2, 62 12, 102 6 S 168 2, 197 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          。
        </motion.h1>

        <div className="mt-9 grid gap-9 md:mt-11 lg:grid-cols-12 lg:gap-10">
          <motion.div {...intro(0.16)} className="flex flex-col lg:col-span-6">
            <p className="max-w-xl text-[16px] leading-[1.95] text-paper/78 md:text-[17px]">
              用一句话提出请求，earshot 从 <span className="text-paper">922 个声音设计</span>
              里挑出最合适的一个，在本地 CPU
              上用代码现场渲染一段新声音。目录里没有的，就点名部件，用配方拼出来。
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <CopyButton
                text={INSTALL_CMD}
                label="复制安装命令"
                doneLabel="命令已复制"
                tone="lime"
                className="text-[14px]"
              />
              <button type="button" onClick={() => scrollToId("make")} className="btn btn-ghost">
                <Play className="size-3.5 fill-current" />
                看它怎么工作
              </button>
            </div>
            <p className="mt-5 font-mono text-[11px] text-paper/40 md:text-[11.5px]">
              CLI · Python · MCP · Claude Code 插件
            </p>
          </motion.div>

          <motion.div {...intro(0.24)} className="lg:col-span-6">
            <MakeConsole />
            <p className="mt-3 flex items-start gap-2 font-mono text-[10.5px] leading-relaxed text-muted-2">
              <WaveMark className="mt-0.5 h-3 w-5 shrink-0 text-muted-2" />
              终端输出节选自公开运行记录；试听由本页 Web Audio 现场合成，用于示意音色。
            </p>
          </motion.div>
        </div>
      </div>

      <motion.div
        {...intro(0.3)}
        className="relative mt-12 border-y border-line md:mt-16"
        aria-label="实时波形与目录数据"
      >
        <div className="shell">
          <div className="grid md:grid-cols-12">
            <div className="flex items-center justify-between gap-4 border-b border-line py-3 md:col-span-3 md:flex-col md:items-start md:justify-center md:border-r md:border-b-0 md:py-6 md:pr-7">
              <span className="label inline-flex items-center gap-2 text-lime">
                <span className="inline-block size-1.5 animate-pulse rounded-full bg-lime" />
                REALTIME SCOPE
              </span>
              <p className="text-right text-[12.5px] leading-relaxed text-muted md:text-left">
                点击页面任意声音，
                <br className="hidden md:block" />
                波形随即亮起。
              </p>
            </div>
            <div className="relative overflow-hidden bg-ink-2/60 md:col-span-9">
              <Scope className="h-32 md:h-44" />
              <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-between font-mono text-[9px] tracking-[0.14em] text-muted-2 sm:inset-x-6">
                <span>48 kHz</span>
                <span>STEREO · LIVE</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-line bg-ink-2/40">
          <div className="shell">
            <dl className="grid grid-cols-2 gap-px bg-line md:grid-cols-5">
              {HERO_STATS.map((s, i) => (
                <Reveal
                  key={s.label}
                  delay={i * 0.04}
                  className={`flex items-baseline gap-2.5 bg-ink px-3 py-4 md:flex-col md:items-start md:gap-1.5 md:px-5 md:py-6 ${
                    i === HERO_STATS.length - 1 ? "col-span-2 md:col-span-1" : ""
                  }`}
                >
                  <dt className="order-2 text-[12px] leading-snug text-muted md:order-1 md:text-[12.5px]">
                    {s.label}
                  </dt>
                  <dd className="tnum order-1 font-serif text-[1.9rem] leading-none font-black text-paper md:order-2 md:mt-1 md:text-[2.4rem]">
                    {s.value}
                  </dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
