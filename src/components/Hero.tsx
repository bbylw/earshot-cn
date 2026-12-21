import { motion, useReducedMotion } from "motion/react";
import { Play } from "lucide-react";
import { HERO_STATS, MARQUEE_ITEMS } from "../data/site";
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
          initial: { opacity: 0, y: 30 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.9,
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
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]"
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
          <span className="hidden text-muted-2 sm:inline">/</span>
          <span className="hidden text-muted sm:inline">CPU-ONLY · NO AUDIO MODEL · OFFLINE</span>
        </motion.div>

        <motion.h1
          {...intro(0.08)}
          className="display mt-7 text-[clamp(3.1rem,10.4vw,9.4rem)] text-paper"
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

        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:gap-8 lg:gap-12">
          <motion.div {...intro(0.16)} className="flex flex-col md:col-span-6">
            <p className="max-w-xl text-[16.5px] leading-[2] text-paper/78 md:text-[17.5px]">
              earshot 让写代码的智能体用一句话做出音效：智能体用文字提出请求，它从
              <span className="text-paper"> 922 个声音设计</span>
              里挑出最合适的一个，在本地 CPU
              上用代码现场渲染出一段全新的声音。目录里没有的，它会坦白说没有，再用录音部件现场拼一个。
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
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
              <span className="hidden font-mono text-[12px] text-paper/45 xl:inline">
                # {INSTALL_CMD}
              </span>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6 sm:gap-6">
              <div>
                <dt className="label text-muted">渲染</dt>
                <dd className="mt-1 font-serif text-xl font-black md:text-2xl">几秒</dd>
              </div>
              <div>
                <dt className="label text-muted">时长 · 响度</dt>
                <dd className="mt-1 font-serif text-xl font-black md:text-2xl">自动检查</dd>
              </div>
              <div>
                <dt className="label text-muted">渲染结果</dt>
                <dd className="mt-1 font-serif text-xl font-black md:text-2xl">归用户所有</dd>
              </div>
            </dl>
          </motion.div>

          <motion.div {...intro(0.24)} className="md:col-span-6">
            <MakeConsole />
            <p className="mt-3 flex items-start gap-2 font-mono text-[10.5px] leading-relaxed text-muted-2">
              <WaveMark className="mt-0.5 h-3 w-5 shrink-0 text-muted-2" />
              输出节选自在 GitHub 上公开的真实运行结果。试听声音由本页用 Web Audio
              现场合成，用于示意，并非 earshot 渲染的音频文件。
            </p>
          </motion.div>
        </div>
      </div>

      <div className="relative mt-16 border-y border-line md:mt-20">
        <div className="shell flex items-center justify-between py-2">
          <span className="label text-muted">实时示波器 · 点击页面任意声音，波形即亮</span>
          <span className="label hidden text-muted sm:inline">48 kHz · STEREO · LIVE</span>
        </div>
        <div className="border-t border-line bg-ink-2/60">
          <Scope className="h-36 md:h-52" />
        </div>
      </div>

      <div className="shell grid grid-cols-2 gap-x-6 gap-y-8 py-12 md:grid-cols-5 md:py-14">
        {HERO_STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.05} className="flex flex-col">
            <span className="tnum font-serif text-[2.6rem] leading-none font-black text-paper md:text-5xl">
              {s.value}
            </span>
            <span className="mt-2 text-[13px] text-muted">{s.label}</span>
          </Reveal>
        ))}
      </div>

      <div className="marquee-paused overflow-hidden border-y border-lime bg-lime py-3 text-ink">
        <div className="marquee">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={item}
                  className="flex items-center font-mono text-[12.5px] font-bold tracking-wide"
                >
                  <span className="px-5">{item}</span>
                  <span className="inline-block size-1.5 rotate-45 bg-ink" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
