/* Data for the /apps UI showcase and the NOMI detail layout.
   Text is distilled from the project boards in /public/slide3/ui/*. */

type L = { en: string; zh: string };

export type AppShow = {
  id: string; // works id → /work/<id>
  name: string;
  index: string;
  year: string;
  bg: string; // brand panel colour
  ink: string; // text on the panel
  accent: string;
  tagline: L;
  blurb: L;
  tags: string[];
  cover: string;
  stats: { k: L; v: string }[];
  prototype?: string; // any figma.com link — converted to an embed URL
};

export const APPS: AppShow[] = [
  {
    id: "ui-1",
    name: "NOMI",
    index: "01",
    year: "2025 – 26",
    bg: "#C7D19B",
    ink: "#1E2A17",
    accent: "#EE5513",
    tagline: { en: "Less waste. Less spent. More cooked.", zh: "少浪费，少花钱，多下厨。" },
    blurb: {
      en: "A cooking companion for solo renters: a shopping list that knows your pantry, one-photo portions, and leftovers that loop back into the next meal.",
      zh: "为独居租客设计的烹饪伙伴：懂你库存的购物清单、一张照片定份量、剩菜自动变成下一餐。",
    },
    tags: ["Mobile app", "Service design", "SDG 12.3"],
    cover: "/slide3/ui/1/1.jpg",
    stats: [
      { k: { en: "Prototype rounds", zh: "原型迭代" }, v: "6" },
      { k: { en: "Core features", zh: "核心功能" }, v: "3" },
      { k: { en: "App flow steps", zh: "使用流程" }, v: "7" },
    ],
    prototype:
      "https://www.figma.com/proto/s1kfhEYuEIC3MTqN8nvv4t/NOMI-%C2%B7-Design-System-v1.0?node-id=114-2586&starting-point-node-id=114%3A2586&page-id=0%3A1",
  },
  {
    id: "ui-2",
    name: "DineLink",
    index: "02",
    year: "2024",
    bg: "#F1C9A5",
    ink: "#3A1D0E",
    accent: "#B5481C",
    tagline: { en: "Dinner together, from far apart.", zh: "隔着距离，也能一起吃饭。" },
    blurb: {
      en: "A desktop device plus app that recreates shared family meals across distance — gestures, light and sound instead of a formal video call.",
      zh: "桌面设备 + 应用，用手势、灯光与声音代替正式的视频通话，让分隔两地的家人重拾一起吃饭的感觉。",
    },
    tags: ["Product + app", "Remote interaction"],
    cover: "/slide3/ui/2/1.png",
    stats: [
      { k: { en: "Touchpoints", zh: "触点" }, v: "2" },
      { k: { en: "Weeks", zh: "周期（周）" }, v: "6" },
    ],
  },
  {
    id: "ui-3",
    name: "Holo-History",
    index: "03",
    year: "2023",
    bg: "#1F2B5E",
    ink: "#DCE6FF",
    accent: "#8FB2FF",
    tagline: { en: "History you can stand inside.", zh: "能走进去的历史。" },
    blurb: {
      en: "A holographic museum station for children. I designed the screen UI — language and battle selection, transcripts and detail pages.",
      zh: "面向儿童的全息博物馆互动装置。我负责屏幕 UI：语言与战役选择、文字记录与详情页。",
    },
    tags: ["Exhibition UI", "Group project"],
    cover: "/slide3/ui/3/1.png",
    stats: [{ k: { en: "My role", zh: "我的角色" }, v: "UI" }],
  },
];

/* figma.com/{design,file,proto}/KEY/... → embeddable prototype URL */
export function figmaEmbed(url: string): string {
  const m = url.match(/figma\.com\/(?:design|file|proto)\/([\w-]+)\/?([^?]*)\??(.*)$/);
  if (!m) return url;
  const [, key, name, query] = m;
  const params = new URLSearchParams(query);
  const out = new URLSearchParams({
    "node-id": params.get("node-id") ?? "0-1",
    "embed-host": "share",
    "hide-ui": "1", // no Figma toolbar / footer
    "hotspot-hints": "0", // no blue flashes when you tap empty space
    scaling: "contain", // fill the phone screen instead of shrinking to 1×
    "content-scaling": "fixed",
    "show-proto-sidebar": "0",
  });
  for (const k of ["starting-point-node-id", "page-id"]) {
    const v = params.get(k);
    if (v) out.set(k, v);
  }
  return `https://embed.figma.com/proto/${key}/${name || "proto"}?${out.toString()}`;
}

/* NOMI case-study content (from boards 2–4) */
export const NOMI = {
  problem: {
    en: "Solo renters buy family-size packs, then struggle to remember, measure and reuse what's left — overbuying, forgotten food and guilt about waste.",
    zh: "独居租客只能买家庭装，之后很难记住、称量和再利用剩下的食材——于是买多、遗忘、对浪费心怀愧疚。",
  },
  principles: [
    { en: "Stop waste at the supermarket", zh: "在超市就阻止浪费" },
    { en: "Make sustainable choices effortless", zh: "让可持续选择毫不费力" },
    { en: "Make every decision obvious", zh: "让每个决定一目了然" },
  ],
  research: {
    en: "Interviews and diary studies with solo renters; an AR portion concept was dropped after testing in favour of a single photo.",
    zh: "对独居租客的访谈与日记研究；AR 份量方案在测试后被放弃，改为只需一张照片。",
  },
  outcome: {
    en: "A full design system, a six-round prototype and a two-stage business model grounded in UN SDG 12.3.",
    zh: "完整的设计系统、六轮迭代原型，以及基于联合国 SDG 12.3 的两阶段商业模式。",
  },
  flow: [
    { en: "Sign up", zh: "注册" },
    { en: "Add your pantry", zh: "录入库存" },
    { en: "Pick a recipe", zh: "选菜谱" },
    { en: "Get the list", zh: "生成清单" },
    { en: "Snap to portion", zh: "拍照定份量" },
    { en: "Cook", zh: "下厨" },
    { en: "Leftovers loop", zh: "剩菜再循环" },
  ],
  features: [
    {
      title: { en: "Smart shopping list", zh: "智能购物清单" },
      body: { en: "Staples already in your cupboard are filtered out automatically.", zh: "橱柜里已有的常备食材会被自动过滤。" },
    },
    {
      title: { en: "One photo, one portion", zh: "一张照片，一人份" },
      body: {
        en: "Snap the ingredient; grams are suggested from WRAP UK solo-portion data, with a Less / Just right / More chip.",
        zh: "拍下食材，按 WRAP UK 单人份数据建议克数，并可选「少一点 / 刚好 / 多一点」。",
      },
    },
    {
      title: { en: "Leftover reuse", zh: "剩余再利用" },
      body: { en: "What's left becomes the next meal's suggestions.", zh: "吃剩的食材会变成下一餐的推荐。" },
    },
  ],
};

/* Chapters laid out on the 3D runway: a leader-line label (standing up off the
   surface), a heading + text printed flat on the surface, and an optional board. */
export type Chapter = { label: L; title: L; body: L; img?: string; list?: L[] };

export const CHAPTERS: Record<string, Chapter[]> = {
  "ui-1": [
    {
      label: { en: "background", zh: "背景" },
      title: { en: "Family packs, single lives", zh: "家庭装，一个人住" },
      body: NOMI.problem,
      img: "/slide3/ui/1/2.png",
    },
    {
      label: { en: "ideation", zh: "构思" },
      title: { en: "Three principles", zh: "三条设计原则" },
      body: NOMI.research,
      list: NOMI.principles,
    },
    {
      label: { en: "app flow", zh: "使用流程" },
      title: { en: "Seven steps, one loop", zh: "七步，一个循环" },
      body: { en: "Leftovers flow back into recipe picking, so nothing is bought twice.", zh: "剩下的食材回到选菜谱这一步，不再重复购买。" },
      list: NOMI.flow,
    },
    {
      label: { en: "features", zh: "核心功能" },
      title: { en: "List · Portion · Reuse", zh: "清单 · 份量 · 再利用" },
      body: { en: NOMI.features.map((f) => `${f.title.en} — ${f.body.en}`).join("  "), zh: NOMI.features.map((f) => `${f.title.zh}：${f.body.zh}`).join("  ") },
      img: "/slide3/ui/1/3.png",
    },
    {
      label: { en: "outcome", zh: "成果" },
      title: { en: "A system, not just screens", zh: "一套系统，而不只是界面" },
      body: NOMI.outcome,
      img: "/slide3/ui/1/4.png",
    },
  ],
  "ui-2": [
    {
      label: { en: "background", zh: "背景" },
      title: { en: "Video calls feel too formal", zh: "视频通话太正式了" },
      body: {
        en: "Families living apart lose the everyday ritual of eating together; a video call is an appointment, not a meal.",
        zh: "分隔两地的家庭失去了一起吃饭的日常仪式；视频通话像一次预约，而不是一顿饭。",
      },
      img: "/slide3/ui/2/2.png",
    },
    {
      label: { en: "ideation", zh: "构思" },
      title: { en: "A device on the table", zh: "放在餐桌上的设备" },
      body: { en: "Gesture, light and sound feedback with passive camera visibility.", zh: "手势、灯光与声音反馈，配合被动的摄像头可见性。" },
      img: "/slide3/ui/2/3.png",
    },
    {
      label: { en: "app", zh: "应用" },
      title: { en: "Reminders and food reports", zh: "远程提醒与饮食报告" },
      body: { en: "Voice chat, remote reminders and weekly food data keep the family in sync.", zh: "语音聊天、远程提醒和每周饮食数据，让家人保持同步。" },
      img: "/slide3/ui/2/5.png",
    },
  ],
  "ui-3": [
    {
      label: { en: "my role", zh: "我的角色" },
      title: { en: "Screen UI", zh: "屏幕界面" },
      body: {
        en: "Language and battle selection, transcript and detail pages — designed so children rely less on the touchscreen and more on physical buttons.",
        zh: "语言与战役选择、文字记录与详情页——让孩子少依赖触屏，多用实体按钮。",
      },
    },
  ],
};

/* Load the Figma player once in a hidden iframe so its (large) scripts are
   cached before the visitor opens the prototype page. */
let warmed = false;
export function warmFigma(url: string) {
  if (warmed || typeof document === "undefined") return;
  warmed = true;
  const f = document.createElement("iframe");
  f.src = figmaEmbed(url);
  f.setAttribute("aria-hidden", "true");
  f.tabIndex = -1;
  f.style.cssText = "position:fixed;left:-9999px;top:0;width:323px;height:700px;opacity:0;pointer-events:none;border:0";
  document.body.appendChild(f);
  // drop it once the player has had time to download its assets
  setTimeout(() => f.remove(), 25000);
}
