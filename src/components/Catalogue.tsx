import { useRef } from "react";
import { Play } from "lucide-react";
import { CATEGORIES, TOTAL_DESIGNS, type Category } from "../data/site";
import { playGroup } from "../audio/engine";
import { Reveal, SectionHead } from "./ui";

function CategoryCard({ cat, i }: { cat: Category; i: number }) {
  const counter = useRef(0);
  const play = (offset: number) => {
    counter.current += 1;
    playGroup(cat.id, counter.current + offset);
  };
  return (
    <Reveal delay={(i % 3) * 0.06} className="h-full">
      <article
        className="panel group relative flex h-full flex-col p-5 transition-all duration-300 hover:-translate-y-1 hover:border-lime/40 md:p-6"
        style={{ "--c": cat.color } as React.CSSProperties}
      >
        <div className="flex items-center gap-2">
          <span className="label text-muted-2">{cat.no}</span>
          <span className="size-2 rounded-full" style={{ background: cat.color }} />
          <span className="label text-muted">{cat.en}</span>
          <button
            type="button"
            onClick={() => play(0)}
            className="ml-auto inline-flex size-8 items-center justify-center rounded-full border border-line text-paper/70 transition-colors hover:border-lime hover:bg-lime hover:text-ink"
            aria-label={`试听「${cat.zh}」类别的示意声`}
          >
            <Play className="size-3 fill-current" />
          </button>
        </div>

        <div className="mt-5 flex items-end justify-between gap-4">
          <h3 className="font-serif text-[1.65rem] leading-tight font-black text-paper">
            {cat.zh}
          </h3>
          <span className="tnum font-serif text-[3.2rem] leading-[0.8] font-black text-paper/25 transition-colors duration-300 group-hover:text-[var(--c)]">
            {cat.count}
          </span>
        </div>

        <p className="mt-3.5 flex-1 text-[13.5px] leading-[1.9] text-muted">{cat.how}</p>

        <div className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4">
          {cat.examples.map((id, idx) => (
            <button
              key={id}
              type="button"
              onClick={() => play(idx + 1)}
              className="chip px-2.5 py-1 text-[10.5px]"
              title={`播放「${id}」所在类别的示意声`}
            >
              {id}
            </button>
          ))}
        </div>
      </article>
    </Reveal>
  );
}

export function Catalogue() {
  return (
    <section id="catalogue" className="scroll-mt-16 border-t border-line py-24 md:py-32">
      <div className="shell">
        <SectionHead
          no="04"
          en="CATALOGUE · 目录"
          title={
            <>
              {TOTAL_DESIGNS} 个设计，
              <br />
              11 个抽屉。
            </>
          }
          lead={
            <>
              写实的声音不是公式算出来的，而是从公有领域的录音里学来的：earshot
              把每段录音保存成数字（每 2 毫秒 56 个频段的电平、每个频段的有调性、立体声像），
              再用新的噪声和请求里的控制量渲染出一个新版本。仓库里没有一个音频文件。
            </>
          }
        />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {CATEGORIES.map((cat, i) => (
            <CategoryCard key={cat.id} cat={cat} i={i} />
          ))}
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl border border-line bg-ink-2/60 p-5 md:grid-cols-3 md:p-6">
          <div>
            <span className="label text-lime">学习优先</span>
            <p className="mt-2 text-[13.5px] leading-[1.9] text-muted">
              当学习来的设计和发明的设计都能回答同一个请求，学习的那一个胜出。同一件东西有两种写法时（knock/door
              与 door/knock 这样的 34 对）， 点名事物就取学习的那一个，发明的那个仍可按 id 找到。
            </p>
          </div>
          <div>
            <span className="label text-lime">不是回放</span>
            <p className="mt-2 text-[13.5px] leading-[1.9] text-muted">
              学习的设计不是把录音播一遍。种子 0、1、2
              依次走过该设计名下的录音，每次都重新合成；一个人的动作（走路、敲门、打字、硬币）在请求用复数或次数点名时，会作为整套动作演奏。
            </p>
          </div>
          <div>
            <span className="label text-lime">出处清楚</span>
            <p className="mt-2 text-[13.5px] leading-[1.9] text-muted">
              每段录音都记在数字文件旁的 CREDITS.md 里：BigSoundBank、Kenney、VCSL、VSCO-2
              CE、Karoryfer 以及 Freesound 上的 CC0 上传，全部是 CC0 或明确的公有领域献礼。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
