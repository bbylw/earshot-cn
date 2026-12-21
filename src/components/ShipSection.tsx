import { useState } from "react";
import { Package, ScrollText, Volume1 } from "lucide-react";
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
    <section id="install" className="border-t border-line bg-ink-2/40 py-20 md:py-28">
      <div className="shell">
        <SectionHead
          no="06"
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
              装上两个智能体技能，或一次性做出整组声音。earshot
              用一次调用做出互相协调的一整套，附带清单，可以直接放进项目；也可以用 JSON
              规格只做指定的那几条。
            </>
          }
        />

        <Reveal>
          <div className="overflow-hidden rounded-[1.5rem] border border-lime/35 bg-panel shadow-[0_36px_90px_-50px_rgba(215,255,62,0.35)]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-3.5 md:px-6">
              <span className="size-2 rounded-full bg-lime" />
              <span className="label text-paper/85">安装 · 从零到第一声</span>
              <span className="ml-auto font-mono text-[10px] text-muted-2">
                Python 3.10+ · CPU only
              </span>
            </div>
            <div
              className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-line px-4 py-3 md:flex-wrap md:px-6"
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
              className="bg-ink/75 px-4 py-6 md:px-6 md:py-7"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <pre className="code-scroll min-w-0 flex-1 overflow-x-auto font-mono text-[11.5px] leading-[1.95] whitespace-pre-wrap break-words text-paper/85 md:text-[12.5px]">
                  {current.code}
                </pre>
                <CopyButton
                  text={current.code}
                  label="复制命令"
                  className="self-start sm:shrink-0"
                />
              </div>
            </div>
            <div className="border-t border-line px-4 py-4 md:px-6">
              <p className="max-w-5xl text-[13px] leading-[1.9] text-muted">{current.note}</p>
              <p className="mt-2 font-mono text-[10.5px] leading-relaxed text-muted-2">
                聆听模型另需约 2.2 GB 磁盘，装在 listen 附加包里。CLI、Python 包、MCP 服务器、Claude
                Code 插件共用一个引擎。
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.06} className="mt-12 md:mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
            <span className="label text-muted">一次调用，交付整套</span>
            <span className="font-mono text-[10px] text-muted-2">--set · 4 组现成套件</span>
          </div>
          <div className="grid gap-x-10 md:grid-cols-2">
            {SETS.map((s) => (
              <article
                key={s.id}
                className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1.5 border-b border-line py-4"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <code className="rounded-md border border-line bg-ink/60 px-2 py-0.5 font-mono text-[11.5px] text-lime">
                    --set {s.id}
                  </code>
                  <h3 className="font-serif text-[1.2rem] font-black text-paper">{s.zh}套装</h3>
                </div>
                <span className="tnum font-serif text-[2rem] leading-none font-black text-paper">
                  {s.count}
                </span>
                <p className="col-span-2 text-[13px] leading-[1.85] text-muted">{s.desc}</p>
                <p className="col-span-2 pt-0.5 font-mono text-[10.5px] leading-relaxed text-muted-2">
                  {s.items}
                </p>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.08} className="mt-8">
          <div className="border-t border-line">
            {FORMAT_NOTES.map((f) => (
              <div
                key={f.title}
                className="grid gap-2 border-b border-line py-4 sm:grid-cols-[7rem_1fr] sm:gap-5"
              >
                <div className="flex items-center gap-2 self-start">
                  <f.icon className="size-3.5 shrink-0 text-lime" />
                  <h4 className="text-[13px] font-medium text-paper">{f.title}</h4>
                </div>
                <p className="text-[12.5px] leading-[1.9] text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
