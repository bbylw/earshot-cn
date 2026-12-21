export type GroupId =
  | "learned"
  | "bank"
  | "action"
  | "film"
  | "notes"
  | "figures"
  | "ambience"
  | "drums"
  | "interface"
  | "chip"
  | "music";

export type Category = {
  id: GroupId;
  no: string;
  zh: string;
  en: string;
  count: number;
  how: string;
  examples: string[];
  color: string;
};

export const CATEGORIES: Category[] = [
  {
    id: "learned",
    no: "01",
    zh: "学习的声音",
    en: "LEARNED",
    count: 309,
    how: "从 692 段公有领域录音中学习而来：脚步、门、开关、键盘、玻璃、水、动物、街巷与厨房。每一段都不是回放录音，而是按请求重新渲染的新版本。",
    examples: [
      "step/pebbles",
      "door/shut",
      "switch/lamp",
      "camera/shutter",
      "dog/bark",
      "rocket/launch",
    ],
    color: "#d7ff3e",
  },
  {
    id: "bank",
    no: "02",
    zh: "电影声效库",
    en: "BANK",
    count: 209,
    how: "以代码储存的电影音效库，这 209 个具名成员进入了 make 目录。整个库共 252 个，由 sfx 按 id 直接渲染，其中 15 个拟合自 CC0 录音。",
    examples: ["whoosh_fast/crisp", "riser/tension", "ui_pop", "cut_hit"],
    color: "#9be7ff",
  },
  {
    id: "action",
    no: "03",
    zh: "动作与物体",
    en: "ACTION & OBJECTS",
    count: 83,
    how: "按物理规律发明：跳跃、出拳、硬币落地、桌面铃响。",
    examples: ["jump/soft", "hit/punch", "coin/drop", "bell/desk"],
    color: "#ff9d5c",
  },
  {
    id: "film",
    no: "04",
    zh: "影视与动效",
    en: "FILM & MOTION",
    count: 69,
    how: "55 个用学习录音搭建的动效素材：门合上、重包落地、挥棍、一口气；另有 14 个小发明。",
    examples: ["thump/door", "title/bag", "logo/bag", "whoosh/sweep", "rise/breath"],
    color: "#ff6a3d",
  },
  {
    id: "notes",
    no: "05",
    zh: "音符与合成器",
    en: "NOTES & SYNTH",
    count: 65,
    how: "51 个逐个音符学习的真实乐器（卡林巴、马林巴等），加上 14 个合成器音色。",
    examples: ["note/kalimba", "note/marimba", "pad/warm"],
    color: "#c9a7ff",
  },
  {
    id: "figures",
    no: "06",
    zh: "界面与游戏乐句",
    en: "FIGURES",
    count: 48,
    how: "45 个在真实乐器上按节拍演奏的音符（默认马林巴），外加 3 个 tick。界面里只有在点名音乐或主题时才出现。",
    examples: ["success/rise", "coin/bright", "level_up/fanfare", "logo/bloom"],
    color: "#ffd36e",
  },
  {
    id: "ambience",
    no: "07",
    zh: "环境声",
    en: "AMBIENCE",
    count: 43,
    how: "25 个学习自真实地点与质感，18 个由规则生成；默认无缝循环。",
    examples: [
      "fire/camp",
      "waves/sand",
      "rain/tin_roof",
      "cafe/busy",
      "rain/window",
      "forest/morning",
    ],
    color: "#7ee0b8",
  },
  {
    id: "drums",
    no: "08",
    zh: "鼓",
    en: "DRUMS",
    count: 40,
    how: "33 个由公有领域的鼓组敲击录音演奏，7 个为发明。",
    examples: ["kick/soft", "snare/tight", "conga/muted", "kick/electro"],
    color: "#ff8fa3",
  },
  {
    id: "interface",
    no: "09",
    zh: "界面",
    en: "INTERFACE",
    count: 29,
    how: "手的动作，由录音搭建：按键按下与回弹、翻页、抽屉、软木塞、敲门、快门、剪刀。",
    examples: ["toggle/key_down", "next/page", "notify/knock", "success/shutter", "delete/snip"],
    color: "#ece7db",
  },
  {
    id: "chip",
    no: "10",
    zh: "芯片音",
    en: "CHIP",
    count: 24,
    how: "8 位游戏机的声道。仅在点名 8-bit、retro 或 chiptune 时出现。",
    examples: ["coin/chip", "jump/chip", "laser/chip"],
    color: "#b6f36a",
  },
  {
    id: "music",
    no: "11",
    zh: "音乐循环",
    en: "MUSIC LOOPS",
    count: 3,
    how: "给游戏菜单或演示用的短垫乐。earshot 不做完整音乐。",
    examples: ["bed/warm", "bed/playful", "bed/8bit"],
    color: "#a0a6ff",
  },
];

export const TOTAL_DESIGNS = CATEGORIES.reduce((sum, c) => sum + c.count, 0);

export const HERO_STATS: { value: string; label: string }[] = [
  { value: "922", label: "个声音设计" },
  { value: "384", label: "个声音家族" },
  { value: "309", label: "个学自公有领域录音" },
  { value: "99", label: "份配方 · 20 个 MCP 工具" },
  { value: "0", label: "个音频文件入库" },
];

export const ASK_TABLE: { key: string; en: string; what: string; example: string }[] = [
  {
    key: "事物 / 任务 / 声音",
    en: "the thing",
    what: "决定选哪个设计：东西（一盏灯开关、软木塞）、任务（成功、金币拾取、切换）或声音（钟声、掠风、雨）。",
    example: "“一条通知” 选中 notify/knock",
  },
  {
    key: "感受",
    en: "feelings",
    what: "落在八条共享轴上的偏移：明亮、坚硬、余韵、体量、空间、宽度、能量、动势。",
    example: "“更大、更暗的掠风” 换算为 size +0.84、bright −0.6",
  },
  {
    key: "表面 / 地点",
    en: "surface",
    what: "on / in 后面是声音发生的位置；没有这个表面，就取最近的并明说。",
    example: "“雨打帐篷” 选中 rain/tent（最近的表面）",
  },
  {
    key: "数量 / 时长 / 音高",
    en: "numbers",
    what: "长度、间隔、音高、调性、变奏数、事件次数都能读出来。",
    example: "“400 毫秒” · “D 小调” · “三个变奏”",
  },
  {
    key: "一次事件或整套动作",
    en: "event or action",
    what: "复数、动作词、次数或时长会播放人做的那套动作；单数只播一次。",
    example: "“脚步声” 是一段行走，“一步” 是一步，“三下敲门” 是三下",
  },
  {
    key: "否定与比较",
    en: "negation",
    what: "“不要那么刺耳”“成功音的反面”“像……” 都会被读懂。",
    example: "“成功音的反面” 选中 error/knock",
  },
  {
    key: "音色与材质",
    en: "voice & material",
    what: "点名乐器来演奏有音高的声音；材质决定音色并影响排序；“8-bit” 只允许芯片音。",
    example: "“竖琴上的通知” · “8-bit 金币拾取” 选中 coin/chip",
  },
  {
    key: "循环与否",
    en: "loop",
    what: "环境声默认循环；说 “不循环” 或加 --no-loop 就只渲染一次并加淡入淡出。",
    example: "“雨打帐篷，不循环”",
  },
];

export type AxisKey = "bright" | "hard" | "ring" | "size" | "space" | "width" | "energy" | "motion";

export const AXES: { key: AxisKey; zh: string; en: string; low: string; high: string }[] = [
  { key: "bright", zh: "明亮", en: "bright", low: "暗", high: "亮" },
  { key: "hard", zh: "坚硬", en: "hard", low: "软", high: "硬" },
  { key: "ring", zh: "余韵", en: "ring", low: "干", high: "长" },
  { key: "size", zh: "体量", en: "size", low: "小", high: "大" },
  { key: "space", zh: "空间", en: "space", low: "近", high: "远" },
  { key: "width", zh: "宽度", en: "width", low: "窄", high: "宽" },
  { key: "energy", zh: "能量", en: "energy", low: "轻", high: "重" },
  { key: "motion", zh: "动势", en: "motion", low: "静", high: "动" },
];

export const AXIS_PRESETS: { name: string; axes: Partial<Record<AxisKey, number>> }[] = [
  { name: "更亮、更脆", axes: { bright: 0.7, hard: 0.6, ring: -0.3, energy: 0.3 } },
  { name: "更大、更暗", axes: { size: 0.7, bright: -0.6, motion: 0.4 } },
  { name: "空旷的回声", axes: { space: 0.8, ring: 0.5, width: 0.5 } },
  { name: "轻一点、近一点", axes: { energy: -0.5, space: -0.6, hard: -0.4 } },
];

export type PresetId = "knock" | "whoosh" | "steps" | "success" | "campfire" | "whale";

export type MakePreset = {
  id: PresetId;
  chip: string;
  zh: string;
  cmd: string;
  out: string[];
  note: string;
  playLabel: string;
};

export const MAKE_PRESETS: MakePreset[] = [
  {
    id: "knock",
    chip: "三声敲门",
    zh: "三声敲门",
    cmd: `earshot make "three knocks on a door" -o knocks.wav`,
    out: [`knocks.wav: door/knock (0.86 s, peak at 0.54 s, -17 LUFS, clean) [knocks on a door]`],
    note: "它从请求里读出了数量词「三下」，渲染出一段敲了三下的声音。",
    playLabel: "试听 · 敲三下",
  },
  {
    id: "whoosh",
    chip: "一阵快风",
    zh: "快速掠过的风声",
    cmd: `earshot make "a fast whoosh" -o whoosh_fast.wav`,
    out: [`whoosh_fast.wav: whoosh/fast (0.30 s, peak at 0.04 s, -19 LUFS, clean) [whoosh, fast]`],
    note: "每个回答都会给出最响的那一刻。若在 12.00 秒处剪辑，把文件从 11.96 秒开始放，峰值正好落在剪点上。",
    playLabel: "试听 · 掠风",
  },
  {
    id: "steps",
    chip: "砾石路三步",
    zh: "三段不同的砾石脚步声",
    cmd: `earshot make "three variations of a footstep on gravel" -o step.ogg`,
    out: [
      `step_1.ogg: step/pebbles (0.51 s, peak at 0.10 s, -15 LUFS, clean) [gravel, footstep]`,
      `step_2.ogg: step/pebbles (0.40 s, peak at 0.07 s, -16 LUFS, clean)`,
      `step_3.ogg: step/pebbles (0.60 s, peak at 0.02 s, -16 LUFS, clean)`,
      `played: one event; the action: events=<n> or say it ("footsteps", "knocking", "three knocks")`,
      `also: step/gravel, step/floorboard, step/heels`,
    ],
    note: "step/pebbles 学自公有领域的砾石脚步录音，三段各是一次新渲染，不是同一段录音的复制。",
    playLabel: "试听 · 三步",
  },
  {
    id: "success",
    chip: "金融 App 成功音",
    zh: "金融 App 的柔和成功音",
    cmd: `earshot make "a soft success sound for a finance app" -o success.ogg`,
    out: [
      `success.ogg: success/shutter (0.36 s, peak at 0.10 s, -15 LUFS, clean) [success]`,
      `also: complete/shutter, success/click, complete/chop`,
    ],
    note: "“in my finance app” 这类产品与场景词不参与选声；“soft” 落在轴上的偏移里。",
    playLabel: "试听 · 成功",
  },
  {
    id: "campfire",
    chip: "营火 24 秒",
    zh: "一段 24 秒的营火",
    cmd: `earshot make "a campfire" -o fire.ogg --dur 24`,
    out: [
      `fire.ogg: fire/camp (24.00 s, peak at 19.96 s, -22 LUFS, seamless loop, clean) [campfire]`,
      `also: fire/large, fire/small, fire/whoosh`,
    ],
    note: "环境声默认循环，首尾无缝。这里的试听是浏览器合成的 4 秒节选。",
    playLabel: "试听 · 营火节选",
  },
  {
    id: "whale",
    chip: "鲸鱼的歌 · 无此声",
    zh: "一条鲸鱼在唱歌",
    cmd: `earshot make "a whale singing" -o whale_near.wav`,
    out: [
      `whale_near.wav: wolf/howl (4.44 s, peak at 0.71 s, -14 LUFS, clean)`,
      `also (the pick is a guess: earshot makes no singing; wolf/howl is only the nearest sound it has):`,
      `  cow/moo · door/creak · underwater/deep`,
      `not understood: whale, singing`,
    ],
    note: "目录里没有鲸鱼。它给出最接近的狼嚎，坦白这是猜测，并提示用 earshot build 现场合成。",
    playLabel: "试听 · 狼嚎",
  },
];

export const OUTPUT_TOKENS: { text: string; label: string; desc: string }[] = [
  {
    text: "step_1.ogg:",
    label: "文件名",
    desc: "扩展名决定格式：wav 与 flac 直接写出；ogg、webm、m4a、mp3 经由 ffmpeg。",
  },
  {
    text: "step/pebbles",
    label: "设计 ID",
    desc: "family/name：先说它是什么，再说它的性格。同一请求可以再生出别的 seed 与变奏。",
  },
  { text: "(0.51 s,", label: "时长", desc: "这一条声音的实际长度，单位为秒。" },
  {
    text: "peak at 0.10 s,",
    label: "最响的时刻",
    desc: "声音最响的一刻落在哪里，用来把音效对齐到画面剪辑点。",
  },
  {
    text: "-15 LUFS,",
    label: "响度",
    desc: "按 LUFS 标定的响度：单声不超过 -14 LUFS 瞬时，环境声 -22，音乐循环 -16。",
  },
  {
    text: "clean)",
    label: "检查结果",
    desc: "写出前检查点击声、截断的尾巴、削波、直流偏移等；不合格就换种子重新渲染，最多再试三个。",
  },
  { text: "[gravel, footstep]", label: "决定选择的词", desc: "请求里真正推动这次选择的词。" },
];

export type RecipeId = "car_crash" | "tin_roof_rain" | "car_passing";

export type RecipeLayer = {
  sound: string;
  zh: string;
  start: number;
  end: number;
  color: string;
  json: Record<string, unknown>;
};

export type RecipeDemo = {
  id: RecipeId;
  title: string;
  says: string;
  cmd: string;
  duration: number;
  excerptNote?: string;
  layers: RecipeLayer[];
  out: string[];
  blurb: string;
};

export const RECIPE_DEMOS: RecipeDemo[] = [
  {
    id: "car_crash",
    title: "一场车祸",
    says: "a car crash",
    cmd: `earshot make "a car crash" -o crash.wav`,
    duration: 3.1,
    blurb:
      "目录里没有任何一个设计是车祸，于是由食谱配方 car_crash 把五个部件按时间叠在一起。点播放，看每个部件在时间线上依次落下。",
    layers: [
      {
        sound: "tyres/screech",
        zh: "轮胎尖叫",
        start: 0,
        end: 1.6,
        color: "#d7ff3e",
        json: { sound: "tyres/screech", gain: -2, cut: [0, 1.6], decay: 0.2 },
      },
      {
        sound: "car_door/slam",
        zh: "车门重摔 · −7 半音",
        start: 1.5,
        end: 1.82,
        color: "#ff6a3d",
        json: { sound: "car_door/slam", pitch: -7, at: 1.5, gain: 0 },
      },
      {
        sound: "metal/drop",
        zh: "金属落地 · −5 半音",
        start: 1.52,
        end: 2.25,
        color: "#ffd36e",
        json: { sound: "metal/drop", pitch: -5, at: 1.52, gain: -3 },
      },
      {
        sound: "glass/break",
        zh: "玻璃碎裂",
        start: 1.58,
        end: 2.15,
        color: "#9be7ff",
        json: { sound: "glass/break", at: 1.58, gain: -6 },
      },
      {
        sound: "can/drop",
        zh: "罐子落地 · −3 半音",
        start: 2.1,
        end: 2.55,
        color: "#c9a7ff",
        json: { sound: "can/drop", pitch: -3, at: 2.1, gain: -12 },
      },
    ],
    out: [
      `crash.wav: recipe/car_crash (3.11 s, peak at 1.58 s, -14 LUFS, clean) [recipe]`,
      `built from: tyres/screech; car_door/slam (-7 semitones); metal/drop (-5 semitones); glass/break; can/drop (-3 semitones)`,
      `built from parts by the cookbook recipe car_crash: no design of the catalogue is this sound; the nearest designs: impact/car, boom/door, slam/door (sound=<id>)`,
    ],
  },
  {
    id: "tin_roof_rain",
    title: "铁皮屋顶上的雨",
    says: "rain on a tin roof",
    cmd: `earshot make --recipe tin_roof_rain.json -o tin_roof.wav`,
    duration: 4,
    excerptNote: "试听节选 0–4 秒；原配方长 8 秒",
    blurb:
      "scatter 把同一个部件变成许多个：一个金属轻敲每秒撒下 90 次，一颗水珠每秒撒下 40 次，每次的响度、音高与左右位置都略有不同，于是一场雨就下起来了。",
    layers: [
      {
        sound: "tick/metal",
        zh: "metal tick · 90 次/秒",
        start: 0,
        end: 4,
        color: "#9be7ff",
        json: {
          sound: "tick/metal",
          scatter: { rate: 90, dur: 8.5, pitch: 5, gain: 14, pan: 0.9 },
        },
      },
      {
        sound: "water/drop",
        zh: "水滴 · 40 次/秒",
        start: 0,
        end: 4,
        color: "#7ee0b8",
        json: {
          sound: "water/drop",
          scatter: { rate: 40, dur: 8.5, pitch: 4, pan: 0.9 },
          gain: -5,
        },
      },
    ],
    out: [
      `tin_roof.wav: recipe/tin_roof_rain (8.00 s, -22 LUFS, seamless loop, clean) [recipe]`,
      `built from: tick/metal (scattered 90 a second over 8.5 s); water/drop (scattered 40 a second over 8.5 s)`,
    ],
  },
  {
    id: "car_passing",
    title: "一辆驶过的车",
    says: "a car passing by",
    cmd: `earshot make --recipe car_passing.json -o car_passing.wav`,
    duration: 6,
    blurb:
      "pass 让一个引擎从耳边驶过：它在 3.0 秒时最近，速度 22 m/s——音高随多普勒效应下落，越近越响越亮，并从一侧横穿到另一侧。",
    layers: [
      {
        sound: "tractor/idle",
        zh: "引擎经过 · 3.0 s 最近 · 22 m/s",
        start: 0,
        end: 6,
        color: "#ff6a3d",
        json: { sound: "tractor/idle", pitch: 4, cut: [0, 6.5], pass: { at: 3.0, speed: 22 } },
      },
    ],
    out: [
      `car_passing.wav: recipe/car_passing (6.00 s, peak at 3.00 s, clean) [recipe]`,
      `built from: tractor/idle (pitch +4, passing at 3.0 s at 22 m/s)`,
    ],
  },
];

export const RECIPE_FIELDS: { name: string; zh: string }[] = [
  {
    name: "scatter",
    zh: "一个变许多：雨滴来自一滴、掌声来自一拍，每秒 rate 次，可带音高、响度、声像随机",
  },
  { name: "level", zh: "按时间描出响度曲线，例如蹄声从 -18 dB 一路涨到 0 dB" },
  { name: "bend", zh: "按时间弯曲音高，像磁带一样滑上滑下" },
  { name: "pan", zh: "左右位置，可随时间从一侧移到另一侧" },
  { name: "pass", zh: "从耳边经过：多普勒降调、由远及近再远离、横穿左右" },
  { name: "spin", zh: "按速率脉动：旋翼、翅膀、风扇、猫的呼噜" },
  { name: "stretch", zh: "在不改变音高的前提下把一声拉长或压短，起音保持原样" },
  { name: "follow", zh: "让一层的响度跟随另一层，例如风起时枯枝才折断" },
];

export const LISTEN_COMMANDS: { cmd: string; zh: string }[] = [
  {
    cmd: "describe FILE",
    zh: "它听起来像什么：校准后的标签（z 分数）与其他接近的读法、AudioSet 标签和测量值。",
  },
  {
    cmd: "match FILE QUERY",
    zh: "描述有多贴合：在词汇表里给出 z 分数与判定（strong / plausible / weak / no match）。",
  },
  { cmd: "rank QUERY PATHS...", zh: "按一段描述给一批候选文件排序。" },
  { cmd: "find FILE QUERY", zh: "在长录音里找出最贴合的片段，直接给出起止秒数。" },
  {
    cmd: "compare FILE --refs DIR",
    zh: "找最接近的参考录音与典型度；ab A B 则把两段声音的差异讲成一句话。",
  },
  { cmd: "realness FILE...", zh: "真录音、专业制作，还是代码合成，并给出依据。" },
  {
    cmd: "timeline FILE --video V",
    zh: "事件的时间、电平与标签，段落、响度、节拍网格，以及声画同步。",
  },
  {
    cmd: "sheet FILE -o out.png",
    zh: "给会读图的智能体生成一张标注图：帧、段落、事件、频谱图、响度与同步。",
  },
  {
    cmd: "critique FILE --video V",
    zh: "对照 7 部专业发布影片的画像打出评分卡，并给出带时间戳的修改建议。",
  },
  { cmd: "measure FILE", zh: "只做测量、不加载模型：LUFS、真峰值、LRA、包络、频谱、速度与调性。" },
];

export const SETS: { id: string; zh: string; count: number; desc: string; items: string }[] = [
  {
    id: "ui",
    zh: "界面",
    count: 17,
    desc: "一套界面所需的声音，全部是手的动作，不用乐器：机械键盘的敲击、指尖悬停、翻页、抽屉、快门的成功音、敲门的通知与错误。",
    items: "tap · hover · toggle_on · next · success · error",
  },
  {
    id: "game",
    zh: "游戏",
    count: 22,
    desc: "菜单、奖励、短乐句与动作，一次成组。",
    items: "菜单 · 奖励 · 乐句 · 动作",
  },
  {
    id: "arcade",
    zh: "街机",
    count: 16,
    desc: "整组芯片音，一次到位。",
    items: "coin · jump · laser · power-up",
  },
  {
    id: "film",
    zh: "影片",
    count: 17,
    desc: "按照专业动效视频的测量结果剪辑，全部是小而真实的动作：出现时门合上，标题下重包落地，掠过是快风，闪光像拔剑。",
    items: "pop · tick · title · logo · whoosh · sweep · slide · impact · rise · shine",
  },
];

export const INSTALL_TABS: { id: string; label: string; code: string; note: string }[] = [
  {
    id: "quick",
    label: "快速开始",
    code: `# 从 GitHub 安装（PyPI 上的 earshot 属于另一个项目）
pip install "earshot @ git+https://github.com/Leonxlnx/earshot"

# 生成第一段声音
earshot make "a soft success sound" -o success.wav`,
    note: "Python 3.10 或更新，纯 CPU。基础安装约 350 MB（numpy、scipy、soundfile、soxr、numba），不含模型，生成时不联网；写出 ogg / mp3 / m4a / webm 需要 PATH 上有 ffmpeg。",
  },
  {
    id: "skills",
    label: "智能体技能",
    code: `npx skills add Leonxlnx/earshot`,
    note: "装上两个技能：skills/earshot 教智能体何时、如何用 earshot 做声音与聆听；skills/real-sound 是使用有许可的真实录音为代码影片制作写实声轨的流程。也可以把 skills/ 复制进 ~/.claude/skills/。",
  },
  {
    id: "uv",
    label: "uv 工具",
    code: `uv tool install "earshot[mcp] @ git+https://github.com/Leonxlnx/earshot"
earshot doctor --fetch   # 可选：提前下载聆听模型（约 1.1 GB）`,
    note: "extras 可叠加：listen（聆听，torch / transformers / librosa）、mcp（MCP 服务器）、measure、images、llm、all。",
  },
  {
    id: "mcp",
    label: "MCP 服务器",
    code: `claude mcp add earshot --scope user -e EARSHOT_THREADS=3 -- earshot mcp

# 或任意客户端的 .mcp.json：
{"mcpServers": {"earshot": {"command": "earshot", "args": ["mcp"],
  "env": {"EARSHOT_THREADS": "3"}}}}`,
    note: "20 个工具：make、make_set、sounds（无需模型）；build；measure、describe、match、rank、find、compare、ab、realness、timeline、sheet、critique、doctor、llm_critique；以及 sfx_list、sfx_render、kit_render。模型只在第一次聆听时加载，之后常驻。",
  },
  {
    id: "plugin",
    label: "Claude Code 插件",
    code: `# 先装好带 mcp 附加包的工具，然后在 Claude Code 里：
/plugin marketplace add Leonxlnx/earshot
/plugin install earshot@earshot

# 两个命令：
/earshot:make WORDS
/earshot:make-set ui|game|arcade|film [theme]`,
    note: "插件自带两个技能与 MCP 服务器（以 EARSHOT_THREADS=3 启动 earshot mcp），安装插件后就不必再手动 claude mcp add。",
  },
  {
    id: "python",
    label: "Python",
    code: `from earshot.make import make, make_set
make('a door shutting', 'door.wav')
make_set('ui', out='public/sounds', fmt='webm,mp3', sprite='sprite')

from earshot.build import build
build('a stampede of horses', out='stampede.wav')

from earshot import sounds as catalogue
y, meta = catalogue.render('step/heels', seed=1)`,
    note: "python 里的返回值与命令行一致，是字典；from earshot import api 可拿到 make、rank、critique、realness_many 等全部接口。",
  },
];

export const VALIDATION: { label: string; value: string; note: string }[] = [
  { label: "理解请求 · 5 个开发集", value: "91.8–96.8%", note: "首选命中；前三命中 95.9–99.1%" },
  {
    label: "未见过的 220 条请求",
    value: "69.1% / 76.4%",
    note: "由没见过目录的人撰写，只在一个较早版本的读者上评一次",
  },
  {
    label: "描述匹配 · 125 段留出真录音",
    value: "98% / 61%",
    note: "判为 strong 时类别正确的比例 / 精确变体正确的比例",
  },
  {
    label: "真录音 vs 代码合成",
    value: "ROC-AUC 0.92",
    note: "留出整类声音家族；确定判定下，6.7% 真录音被当成合成，5.5% 合成被当成真",
  },
  {
    label: "听见整条声轨",
    value: "93%",
    note: "60 秒影片混音里的音效事件被找到；音乐下较轻的为 89%。笔记本 CPU 约 1.5 分钟",
  },
  {
    label: "发布影片评分卡",
    value: "86%",
    note: "每部参考片对照其余六部，指标落在区间内的比例（无过拟合基线约 71%）",
  },
  {
    label: "30 个目录里没有的声音",
    value: "29 / 30",
    note: "build 的结果比 make 的兜底更贴合描述——由聆听模型评判，不是人耳",
  },
];

export const LIMITS: string[] = [
  "make 只从固定目录里挑选并塑形，不做语音、歌唱或旋律，乐器只演奏单音和短乐句。",
  "写实声音只覆盖有人录过、并放进公有领域的对象。",
  "描述情绪比直接点名声音更难懂；没有「猜测」提示的选择也可能是错的。",
  "build 不是通往任意声音的捷径：它擅长大量相似事件的质感与脉动（虫群、营火、呼噜），却拼不出新表面上的雨或冰雹、用别的引擎做的驶过车辆、人声或纯音；掌声仍只是「草图」。",
  "契合度来自聆听模型，不是人耳；第二只耳朵（AudioSet 标注器）有时也会对真实录音提出异议。",
  "模型只是评判，不生成音频：响度、时序和「是不是这类声音」在单个声音上可信；混音里的标签、曲风与情绪只是线索；品味、情感、许可与人声内容它判断不了。",
  "最后一批新做的声音——界面套装、影视动效、较新的学习声音、配方与构建——只经过了测量，还没有人耳评判。",
];

export const MARQUEE_ITEMS = [
  "922 个设计",
  "384 个家族",
  "纯 CPU",
  "不需要音频模型",
  "生成时不联网",
  "开源 MIT",
  "渲染结果归用户所有",
  "MCP 服务器",
  "Claude Code 插件",
];

export const SAMPLE_IDS = [
  "step/pebbles",
  "door/shut",
  "switch/lamp",
  "toggle/key_down",
  "success/shutter",
  "whoosh_fast/crisp",
  "fire/camp",
  "rain/tin_roof",
  "coin/chip",
  "note/kalimba",
  "kick/soft",
  "glass/break",
  "camera/shutter",
  "thump/door",
  "error/knock",
  "bed/warm",
];
