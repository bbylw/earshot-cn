import { useState } from "react";
import { Layers, Package, ScrollText, Volume1 } from "lucide-react";
import { INSTALL_TABS, SETS } from "../data/site";
import { CopyButton, Reveal, SectionHead } from "./ui";

const FORMAT_NOTES: { icon: typeof Package; title: string; body: string }[] = [
  {
    icon: Package,
    title: "格式",
    body: "扩展名决定格式：wav 与 flac 直接写出；ogg、webm、m4a、mp3 经由 ffmpeg。面向网页写 webm,mp3：Safari 18.4 之前的 Ogg Vorbis 还不能播放。",
  },
  {
    icon: ScrollText,
    title: "雪碧图",
    body: "一套声音加 --sprite sprite（或 earshot pack FOLDER -o sprite.webm），所有声音合进一个文件，附带 howler.js 可读的映射。循环请写成 ogg、webm、wav 或 flac——mp3 与 m4a 的循环接缝会有空隙。",
  },
  {
    icon: Volume1,
    title: "响度",
    body: "单声峰值不超过 −1 dBFS 真峰值、−14 LUFS 瞬时（环境声 −22，音乐循环 −16），--lufs 可改。一套声音先各自做好，再互相校准：最响的不会比最轻的高出 2.5 dB。",
  },
];

export function ShipSection() {
  const [tab, setTab] = useState(INSTALL_TABS[0].id);
  const current = INSTALL_TABS.find((t) => t.id === tab) ?? INSTALL_TABS[0];

  const onTabKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const idx = INSTALL_TABS.findIndex((t) => t.id === tab);
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % INSTALL_TABS.length;
    if (e.key === "ArrowLeft") next = (idx - 1 + INSTALL_TABS.length) % INSTALL_TABS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = INSTALL_TABS.length - 1;
    const target = INSTALL_TABS[next];
    setTab(target.id);
    requestAnimationFrame(() => document.getElementById(`install-tab-${target.id}`)?.focus());
  };

  return (
    <section id="install" className="border-t border-line bg-ink-2/40 py-24 md:py-32">
      <div className="shell">
        <SectionHead
          no="07"
          en="SHIP · 交付与安装"
          title={
            <>
              一整套声音，
              <br />
              一次交付。
            </>
          }
          lead={
            <>
              一个界面、一款游戏、一部影片需要的不是一条音效，而是一整套互相协调的声音。earshot
              用一次调用做出整组，附带清单，可以直接放进项目； 也可以用 JSON 规格只做指定的那几条。
            </>
          }
        />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {SETS.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.05} className="h-full">
              <article className="panel flex h-full flex-col p-5 transition-colors hover:border-lime/40">
                <div className="flex items-center justify-between">
                  <code className="rounded-md border border-line bg-ink/60 px-2 py-0.5 font-mono text-[12px] text-lime">
                    --set {s.id}
                  </code>
                  <span className="tnum font-serif text-[2.6rem] leading-none font-black text-paper">
                    {s.count}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-[1.3rem] font-black text-paper">{s.zh}套装</h3>
                <p className="mt-2 flex-1 text-[13px] leading-[1.85] text-muted">{s.desc}</p>
                <p className="mt-4 border-t border-line pt-3 font-mono text-[10.5px] leading-relaxed text-muted-2">
                  {s.items}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {FORMAT_NOTES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.05}>
              <div className="flex h-full gap-3 rounded-xl border border-line bg-panel/60 p-4">
                <f.icon className="mt-0.5 size-4 shrink-0 text-lime" />
                <div>
                  <h4 className="text-[13.5px] font-medium text-paper">{f.title}</h4>
                  <p className="mt-1.5 text-[12.5px] leading-[1.85] text-muted">{f.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.06} className="mt-10">
          <div className="panel overflow-hidden">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-3 md:px-5">
              <Layers className="size-3.5 text-lime" />
              <span className="label text-muted">安装 · 从零到第一声</span>
              <span className="ml-auto font-mono text-[10px] text-muted-2">
                Python 3.10+ · CPU only
              </span>
            </div>
            <div
              className="flex gap-1.5 overflow-x-auto border-b border-line px-4 py-3 no-scrollbar md:px-5"
              role="tablist"
              aria-label="安装方式"
              onKeyDown={onTabKey}
            >
              {INSTALL_TABS.map((t) => (
                <button
                  key={t.id}
                  id={`install-tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={t.id === tab}
                  aria-controls="install-panel"
                  tabIndex={t.id === tab ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  className={`chip shrink-0 ${t.id === tab ? "border-lime bg-lime text-ink hover:text-ink" : ""}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div
              id="install-panel"
              role="tabpanel"
              aria-labelledby={`install-tab-${tab}`}
              className="bg-ink/70 px-4 py-5 md:px-6 md:py-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <pre className="code-scroll min-w-0 flex-1 overflow-x-auto font-mono text-[11.5px] leading-[1.95] whitespace-pre-wrap break-words text-paper/85 md:text-[12.5px]">
                  {current.code}
                </pre>
                <CopyButton text={current.code} label="复制命令" className="shrink-0" />
              </div>
            </div>
            <div className="border-t border-line px-4 py-4 md:px-6">
              <p className="max-w-4xl text-[13px] leading-[1.9] text-muted">{current.note}</p>
            </div>
          </div>
        </Reveal>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 font-mono text-[10.5px] text-muted-2">
          <span>* 基础安装约 350 MB：numpy、scipy、soundfile、soxr、numba。</span>
          <span>* 聆听模型另需约 2.2 GB 磁盘，装在 listen 附加包里。</span>
          <span>* CLI、Python 包、MCP 服务器、Claude Code 插件，共用一个引擎。</span>
        </div>
      </div>
    </section>
  );
}
