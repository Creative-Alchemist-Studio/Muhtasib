import type { Bleed, Drop, Ending, ExpenseId, FamilyId, Knock, RuleTopic, StoryBeat, Tool, Verdict } from "../core/types";

/** Persian digits for numbers shown to the player. */
export const faNum = (n: number) => n.toLocaleString("fa-IR");

/** The weights in Act I, in words: the official set is 1, ½, ¼ and ⅛ man. */
const MASS_WORDS: Record<number, string> = {
  0.125: "یک‌هشتم مَن",
  0.25: "یک‌چهارم مَن",
  0.5: "نیم مَن",
  1: "۱ مَن",
  1.5: "یک مَن و نیم",
};

// Every player-facing string the view sets itself. Case text lives in content/.
export const STRINGS = {
  verdict: {
    approve: "تأیید",
    reject: "رد",
    fine: "جریمه و ضبط",
    advice: "رد با راهنمایی",
    "order-to-sell": "حکم فروش",
    refer: "ارجاع به قاضی",
  } satisfies Record<Verdict, string>,
  /** In the warehouse, Approve means leaving the storehouse alone. */
  warehouseApprove: "بدون اقدام",
  knockSubtitle: {
    solid: "[صدای ضربه‌ای محکم و توپُر]",
    hollow: "[صدای ضربه‌ای توخالی]",
  } satisfies Record<Knock, string>,
  bleedCaption: {
    slow: "[رشته‌های زرد و طلایی، آرام‌آرام در آب باز می‌شوند]",
    fast: "[ابری سرخ، یک‌باره؛ رشته‌ها بی‌رنگ می‌شوند]",
    none: "[در آب هیچ رنگی پس نمی‌دهد]",
  } satisfies Record<Bleed | "none", string>,
  dropCaption: {
    holding: "[قطره گرد می‌ماند و شکلش را نگه می‌دارد]",
    running: "[قطره پهن می‌شود و روی لوح می‌دود]",
    none: "[قطره‌ای برای آزمودن نیست]",
  } satisfies Record<Drop | "none", string>,
  stampSubtitle: "[صدای کوبیدن مُهر]",
  speaker: (name: string, role: string) => `${name} · ${role}`,
  speechMore: "◂ ادامه دارد؛ کلیک کن",
  quote: (line: string) => `«${line}»`,
  wageEarned: (amount: number) => `مزد: ${faNum(amount)} شاهی`,
  noWage: "برای این پرونده مزدی نگرفتی",
  purse: (coins: number) => `${faNum(coins)} شاهی`,
  coins: (n: number) => `${faNum(n)} شاهی`,
  purseSplit: (clean: number, tainted: number) =>
    tainted > 0 ? `${faNum(clean)} شاهی پاک · ${faNum(tainted)} شاهی ناپاک ✕` : `${faNum(clean)} شاهی`,

  // Money at the booth: what Yusuf has, what home needs tonight, what each ruling brings.
  purseHave: (n: number) => `در کیسه: ${faNum(n)} شاهی`,
  tonightNeed: (n: number) => `امشب خانه لازم دارد: ${faNum(n)} شاهی`,
  shortBy: (n: number) => `هنوز ${faNum(n)} شاهی کم داری`,
  enough: "برای امشب بس است ✓",
  moneyPicture: (have: number, need: number) =>
    `در کیسه ${faNum(have)} شاهی داری؛ امشب خانه ${faNum(need)} شاهی لازم دارد.`,
  wagesSoFar: (n: number) => `مزدِ امروز تا اینجا: ${faNum(n)} شاهی`,
  coinGain: (n: number) => `+${faNum(n)} شاهی`,
  coinNone: "۰ شاهی",
  taintedGain: (n: number) => `+${faNum(n)} شاهی ناپاک ✕`,
  wageHint: (n: number) => `هر حکمِ درست ${faNum(n)} شاهی مزد دارد؛ حکمِ نادرست هیچ.`,

  // Weights on the desk. True weights are never shown: the scale is how the player finds them.
  mass: (man: number) => MASS_WORDS[man] ?? `${faNum(man)} مَن`,
  claimed: (man: number) => `ادعا: ${MASS_WORDS[man] ?? `${faNum(man)} مَن`}`,

  // Tools and compare mode
  swapPans: "⇄ جابه‌جاییِ کفه‌ها",
  officialScale: "ترازوی رسمیِ محتسب",
  merchantScale: (name: string) => `ترازوی خودِ ${name}، نه ترازوی رسمی`,
  merchantScaleArrived: (name: string) => `${name} ترازوی خودش را روی میز گذاشته؛ ترازوی رسمی کنار رفت.`,
  compare: "مقایسه",
  comparing: "مقایسه: روشن ✓",
  compareTitle: "مقایسه: دنبالِ تعارض بگرد",
  compareHint:
    "دو چیز را برگزین که باید با هم بخوانند: یک بند از سند و یک برگ از دفتر احکام، مُهرِ یک سند و دفتر مُهرها، یا دو نام در دفتر بدهکاران. اگر با هم نخوانند، تعارض آشکار می‌شود و می‌توانی از مراجعه‌کننده بپرسی.",
  compareStep1: "گامِ ۱ از ۲: نخستین مدرک را برگزین. چیزهای زرد را می‌شود برگزید؛ برای یک بند، سند را باز کن و برای یک حکم، دفتر احکام را.",
  compareStep2: "گامِ ۲ از ۲: حالا مدرکِ دوم را برگزین.",
  compareCancel: "لغو",
  noConflict: "این دو با هم تعارضی ندارند. اگر هنوز شک داری، جفتِ دیگری را بیازما.",
  sealMatched: "مُهر اصل است: با مُهرِ صنف در دفتر مُهرها یکی است.",
  forgedSeal: "مُهر با مُهرِ اصلیِ صنف یکی نیست: جعلی است!",
  findings: "یافته‌ها",
  findingsHint: "این مدرک‌ها با هم نمی‌خوانند. می‌توانی بپرسی، یا یکراست حکم بدهی.",
  discrepancy: (note: string) => `تعارض: ${note}`,
  ask: "بپرس",
  magnifierNothing: "چیزِ غیرعادی‌ای دیده نمی‌شود.",
  close: "بستن",
  rulebook: "دفتر احکام",
  registry: "دفتر مُهرها",
  ledger: "دفتر بدهکاران",
  ledgerEmpty: "هنوز نامی در دفتر نیست.",
  ledgerCases: (titles: string[]) => titles.join("، "),
  topic: {
    verdicts: "حکم‌ها",
    general: "عمومی",
    weights: "سنگ و ترازو",
    adulteration: "غش",
    loans: "قرض",
    exchange: "مبادله",
    contests: "مسابقه و قمار",
    sales: "فروش",
    bribes: "رشوه",
    hoarding: "احتکار",
  } satisfies Record<RuleTopic, string>,
  sealName: {
    "guild-spice": "صنف عطاران",
    "guild-cloth": "صنف بزازان",
    "guild-grain": "صنف غله‌فروشان",
    "guild-copper": "صنف مسگران",
    "guild-dairy": "صنف لبنیات",
    muhtasib: "محتسب",
    qadi: "قاضی",
    palace: "دربار",
    samad: "حاج صمد",
  } as Record<string, string>,
  executeWarrant: "اجرای حکمِ بازرسی",
  backToBooth: "بازگشت به حجره",
  warehouseTitle: { grain: "انبار گندم", silk: "انبار ابریشم" },
  pouchHint: "کیسه را به سوی پنجره بکش تا پس بدهی، یا در کشو بینداز.",
  pocketed: (n: number) => `${faNum(n)} شاهی در کشو رفت.`,
  returned: (n: number) => `کیسهٔ ${faNum(n)} شاهی پس داده شد.`,
  refused: "نشد.",

  // Time
  noon: "اذانِ ظهر؛ بازار تعطیل است",
  noonHint: "وقتِ نفس تازه کردن. دفترِ احکام را بی‌شتاب بخوان.",
  resume: "از سر گرفتنِ کار",
  sentHome: (n: number) => `غروب شد. ${faNum(n)} نفر بی‌نوبت به خانه رفتند.`,
  dayEnded: (day: number) => `غروبِ روز ${faNum(day)}`,
  dayWages: (wages: number) => `مزدِ امروز: ${faNum(wages)} شاهی`,
  citations: (n: number) => (n === 0 ? "ناظر خطایی ثبت نکرد." : `ناظر ${faNum(n)} خطا ثبت کرد.`),
  mistakesTitle: "اشتباه‌های امروز، و چرا:",
  noMistakes: "همهٔ احکامِ امروز درست بود.",
  mistakeCase: (title: string, cited: boolean) => `• ${title}${cited ? " (ناظر ثبت کرد)" : ""}`,
  mistakeVerdicts: (stamped: string, correct: string) => `زدی: «${stamped}» · حکمِ درست: «${correct}»`,
  why: (text: string) => `چرا: ${text}`,
  or: " یا ",
  prevPage: "قبلی",
  nextPage: "بعدی",
  docked: (n: number) => `سه خطا در یک روز: ${faNum(n)} شاهی از مزد کسر شد.`,
  goHome: "رفتن به خانه",

  // Morning
  crierTitle: (day: number) => `صبحِ روز ${faNum(day)}`,
  crierKind: { consequence: "پیامد", decree: "فرمان تازه", news: "خبر" },
  decreeAdded: "برگی تازه به دفتر احکام افزوده شد.",
  next: "بعدی",
  toBooth: "رفتن به حجره",

  // Evening
  homeTitle: (day: number) => `شبِ روز ${faNum(day)}، خانه`,
  income: "درآمد",
  expenses: "هزینه‌ها",
  expense: {
    rent: "اجارهٔ خانه",
    bread: "نان",
    oil: "روغنِ چراغ",
    medicine: "داروی بی‌بی‌خانم",
    school: "شهریهٔ مکتبِ گلنار",
  } satisfies Record<ExpenseId, string>,
  pay: "پرداخت",
  skipEffect: {
    rent: "نپردازی: فردا بدهیِ اجاره بیشتر",
    bread: "نپردازی: همه گرسنه‌تر",
    oil: "نپردازی: خانه سردتر",
    medicine: "نپردازی: بی‌بی‌خانم بدحال‌تر",
    school: "نپردازی: گلنار از مکتب جا می‌ماند",
  } satisfies Record<ExpenseId, string>,
  homeBudget: (have: number, need: number) =>
    have >= need ? `${faNum(have)} شاهی داری و همهٔ هزینه‌ها ${faNum(need)} شاهی است.` : `${faNum(have)} شاهی داری اما همهٔ هزینه‌ها ${faNum(need)} شاهی است: باید انتخاب کنی.`,
  cost: "بها",
  notes: "یادداشت",
  paid: "پرداخت شد ✓",
  family: { soraya: "ثریا", golnar: "گلنار", bibi: "بی‌بی‌خانم" } satisfies Record<FamilyId, string>,
  need: { hunger: "گرسنگی", cold: "سرما", sickness: "بیماری" },
  needLevel: ["خوب", "کمی", "سخت", "بسیار سخت", "از دست رفته"],
  storyBeat: {
    bibiFallsIll: "بی‌بی‌خانم بیمار شده؛ تا خوب شود دارو لازم دارد.",
    bibiRecovers: "بی‌بی‌خانم بهتر شده و دوباره پشتِ چرخِ نخ‌ریسی نشسته.",
    golnarMissesSchool: "گلنار امروز به مکتب نرفت. ملا گفته اگر شهریه نرسد، جایش را به دیگری می‌دهد.",
    golnarLeavesSchool: "گلنار دیگر به مکتب نمی‌رود. لوحش را زیرِ بالش گذاشته.",
  } satisfies Record<StoryBeat, string>,
  sorayaNote: (unpaid: number) =>
    unpaid === 0 ? "ثریا: «امشب همه سیر می‌خوابند. خدا را شکر.»" : "ثریا: «هر چه هست، باید با همین سر کنیم.»",
  lend: (n: number) => `قرض بده (${faNum(n)} شاهی)`,
  refuse: "نه",
  taintedNote: "سکه‌های ناپاک (تیره و لب‌پریده) هم خرج می‌شوند؛ اما بازار فراموش نمی‌کند.",
  returnBribe: (giver: string, amount: number) => `پس دادنِ ${faNum(amount)} شاهی به ${giver}`,
  nextMorning: "خواب، و صبحِ فردا",

  // Day 10
  notebookFound: "زیرِ نمدِ کشو، جایی پنهان... دفترچه‌ای کهنه.",
  notebookTitle: "دفترچهٔ میرزا حسن",

  // Endings
  ending: {
    dismissed: { title: "برکنار", text: "خطاها بیش از اندازه شد. مُهر و دفتر را از یوسف گرفتند و درِ حجره را تخته کردند." },
    "empty-table": { title: "سفرهٔ خالی", text: "فقر جای یکی از عزیزان را سرِ سفره خالی کرد. هیچ ترازویی این را جبران نمی‌کند." },
    "act1-end": { title: "پایانِ پردهٔ نخست: ترازو", text: "ده روز گذشت. دفترچهٔ میرزا حسن در جیبِ یوسف است و زمستان در راه." },
  } satisfies Record<Ending, { title: string; text: string }>,
  endingStats: (accuracy: number, citations: number) => `درستیِ احکام: ${faNum(accuracy)} · خطاهای ثبت‌شده: ${faNum(citations)}`,
  toMenu: "بازگشت به آغاز",

  // The gameplay guide: optional, opened from the corner; a page appears once its tool is on the desk.
  guide: "راهنما",
  guideTitle: "راهنمای محتسب",
  guidePage: (n: number, of: number) => `${faNum(n)} از ${faNum(of)}`,
  guidePages: [
    {
      title: "کارِ محتسب",
      figures: [{ key: "old-grocer", caption: "مراجعه‌کننده" }, { key: "purse-yusuf", caption: "کیسهٔ تو" }, { key: "stamp_approve", caption: "مُهرِ حکم" }, { key: "rulebook_closed", caption: "دفترِ احکام" }],
      lines: [
        "هر روز مراجعه‌کنندگان یکی‌یکی پشتِ پنجره می‌آیند: با کالا، سنگ یا سند، و ادعایی.",
        "بسنج، بیازما، بخوان؛ سپس مُهرِ حکم را بزن.",
        "هر حکمِ درست ۴ شاهی مزد دارد و حکمِ نادرست هیچ. ناظر بعضی خطاها را ثبت می‌کند؛ سه خطا در یک روز مزدِ آن روز را می‌برد.",
        "روشنایی محدود است: هر کار وقت می‌برد و با غروب، بقیهٔ صف بی‌حکم به خانه می‌رود.",
      ],
    },
    {
      title: "ترازو و سنگ",
      figures: [{ key: "weight-official_1-man", caption: "سنگِ رسمی" }, { key: "weight-stone", caption: "سنگِ فروشنده" }, { key: "goods-sack_rice", caption: "کالا" }, { key: "scale-pan", caption: "کفهٔ ترازو" }],
      lines: [
        "کالا یا سنگِ مراجعه‌کننده را به یک کفه بکش و سنگ‌های رسمی را به کفهٔ دیگر؛ برچسبِ هر سنگ وزنش را می‌گوید.",
        "کفه‌ای که پایین می‌رود سنگین‌تر است. اگر کفهٔ او بالا رفت، کم داده است.",
        "روی سنگ بزن تا صدایش را بشنوی: سنگِ توخالی صدای دیگری دارد.",
        "برای برداشتن، چیزی را از کفه بیرون بکش.",
      ],
    },
    {
      title: "مُهرها و حکم‌ها",
      figures: [{ key: "stamp_approve", caption: "تأیید" }, { key: "stamp_fine", caption: "جریمه و ضبط" }, { key: "stamp_reject", caption: "رد" }, { key: "rulebook_closed", caption: "دفترِ احکام" }],
      lines: [
        "مُهر را بردار و روی میز رها کن.",
        "تأیید: همه چیز درست است. جریمه و ضبط: چیزی دروغ است: سنگ، کیسه، کالا یا مُهر.",
        "رد: چیزی دروغ نیست، اما خودِ قرارداد حرام است.",
        "دفترِ احکام (کتابِ آبیِ بالای میز) همهٔ قانون‌ها را دارد؛ برگِ «حکم‌ها» هر مُهر را توضیح می‌دهد.",
      ],
    },
    {
      title: "کاسهٔ آب و لوح",
      figures: [{ key: "fx-saffron-bleed_slow", caption: "زعفرانِ اصل: آرام" }, { key: "fx-saffron-bleed_fast", caption: "رنگ‌کرده: یک‌باره" }, { key: "fx-milk-drop_holding", caption: "شیرِ خالص: گرد" }, { key: "fx-milk-drop_running", caption: "آب‌بسته: می‌دود" }],
      tool: "waterBowl",
      lines: [
        "زعفران را در کاسهٔ آب بینداز: زعفرانِ اصل آرام‌آرام رشته‌های زرد می‌دهد؛ رنگ‌کرده یک‌باره ابری سرخ.",
        "قطرهٔ شیر یا روغن را روی لوح بگذار: خالص گرد می‌ماند؛ آب‌بسته پهن می‌شود و می‌دود.",
        "به ظاهر اعتماد نکن؛ به آزمون اعتماد کن.",
      ],
    },
    {
      title: "سند، مقایسه و قاضی",
      figures: [{ key: "doc-loan-deed", caption: "سند" }, { key: "rulebook_closed", caption: "دفترِ احکام" }, { key: "merchant-scale-pan", caption: "ترازوی فروشنده" }, { key: "stamp_refer", caption: "ارجاع به قاضی" }],
      tool: "compare",
      lines: [
        "روی سند بزن تا بزرگ ببینی. بندهای حاشیه را از دست نده؛ رویشان بزن تا درشت شوند.",
        "«مقایسه» را بزن و دو چیز را برگزین که باید با هم بخوانند، مثلاً بندی از سند و برگی از دفترِ احکام. اگر نخوانند، در «یافته‌ها» می‌توانی بپرسی.",
        "ترازوی خودِ فروشنده را با «جابه‌جاییِ کفه‌ها» بیازما: ترازوی درست باز هم تراز می‌ماند.",
        "اگر حکم محلِ اختلاف است، «ارجاع به قاضی» همیشه درست است، اما بخشِ بزرگی از روز را می‌گیرد.",
      ],
    },
    {
      title: "ذره‌بین و دفترِ مُهرها",
      figures: [{ key: "magnifier", caption: "ذره‌بین" }, { key: "seal-registry_closed", caption: "دفترِ مُهرها" }, { key: "seal-guild-cloth", caption: "مُهرِ اصل" }, { key: "seal-guild-cloth_forged", caption: "مُهرِ جعلی" }],
      tool: "magnifier",
      lines: [
        "ذره‌بین را روی هر چیز بکش تا از نزدیک ببینی: درزِ سنگ، مُهر، امضا.",
        "در حالتِ مقایسه، سند را کنارِ مُهرِ صنف در دفترِ مُهرها بگذار تا مُهرِ جعلی پیدا شود.",
      ],
    },
    {
      title: "دفترِ بدهکاران",
      figures: [{ key: "debtors-ledger_closed", caption: "دفترِ بدهکاران" }, { key: "kazem_neutral", caption: "یک نام…" }, { key: "samad-servant", caption: "…و نامی دیگر" }],
      tool: "debtorsLedger",
      lines: [
        "نامِ همهٔ کسانی که در سندها آمده‌اند در این دفتر است.",
        "در حالتِ مقایسه دو نام را کنارِ هم بگذار: دفتر نشان می‌دهد کالا از دستِ چه کسی به دستِ چه کسی رفته.",
      ],
    },
    {
      title: "رشوه",
      figures: [{ key: "bribe-pouch_closed", caption: "کیسهٔ رشوه" }, { key: "drawer_closed", caption: "کشو" }, { key: "coin-shahi", caption: "سکهٔ پاک" }, { key: "coin-shahi_tainted", caption: "سکهٔ ناپاک" }],
      tool: "drawer",
      lines: [
        "گاهی کیسه‌ای لای کاغذها روی میز می‌ماند.",
        "به سوی پنجره بکشش تا پس بدهی، یا در کشو بینداز تا برداری.",
        "سکه‌های ناپاک مثلِ سکهٔ پاک خرج می‌شوند، اما بازار فراموش نمی‌کند. تا مهلتش، شب در خانه می‌توانی پسش بدهی.",
      ],
    },
    {
      title: "انبار و احتکار",
      figures: [{ key: "warrant", caption: "حکمِ بازرسی" }, { key: "stamp_order-to-sell", caption: "حکم فروش" }, { key: "wh-sack_stack", caption: "خوراکِ اصلی" }, { key: "goods-bolt_silk", caption: "کالای تجملی" }],
      tool: "warrant",
      lines: [
        "حکمِ بازرسی را باز کن و «اجرای حکمِ بازرسی» را بزن تا به انبار بروی.",
        "اگر خوراکِ اصلی، در روزِ نیازِ مردم، انبار شده: «حکم فروش». اگر کالای تجملی است: «بدون اقدام».",
      ],
    },
    {
      title: "پول و خانه",
      figures: [{ key: "purse-yusuf", caption: "کیسه" }, { key: "icon-bread_ok", caption: "نان بس است" }, { key: "icon-bread_low", caption: "گرسنگی" }, { key: "icon-health_low", caption: "بیماری" }],
      lines: [
        "کیسهٔ بالای صفحه نشان می‌دهد چه داری و امشب خانه چه لازم دارد.",
        "شب، هر هزینه را بپرداز یا نپرداز؛ زیرِ هر کدام نوشته که نپرداختنش چه می‌کند.",
        "نان نخری گرسنه می‌شوند، روغن نخری سرد؛ داروی بی‌بی‌خانم را جا بیندازی بدحال‌تر می‌شود.",
        "اگر نیازها روی هم انباشته شود، یکی از عزیزان را از دست می‌دهی.",
      ],
    },
  ] as { title: string; lines: string[]; tool?: Tool; figures: { key: string; caption: string }[] }[],

  // The prologue, before the first morning
  prologue: [
    {
      title: "اصفهان، پاییز",
      text: "میرزا یوسف، دبیرِ کم‌درآمدی از دیوان، امروز محتسبِ بازار شده است: کسی که سنگ و ترازو و قراردادهای بازار را می‌سنجد، و حکم می‌دهد که چه رواست و چه نه.",
    },
    {
      title: "خانهٔ یوسف",
      text: "در خانه‌ای کوچک سه نفر چشم به راهِ او هستند: ثریا، همسرش، که حسابِ خانه را نگه می‌دارد؛ گلنار، دخترِ هشت‌ساله‌اش، که عاشقِ مکتب است؛ و بی‌بی‌خانم، مادرِ پیرش، که این روزها زیاد سرفه می‌کند.",
    },
    {
      title: "حسابِ هر شب",
      text: "هر حکمِ درست {wage} شاهی مزد دارد و حکمِ نادرست هیچ. هر شب خانه دست‌کم {need} شاهی لازم دارد: اجاره، نان، روغنِ چراغ و شهریهٔ مکتب. هر چه نپردازی، خانواده گرسنه‌تر یا سردتر می‌شود؛ و اگر کار به جای باریک بکشد، سفره خالی می‌ماند.",
    },
    {
      title: "حجرهٔ میرزا حسن",
      text: "محتسبِ پیشین، میرزا حسن، بی‌خبر ناپدید شد. حجره‌اش حالا مالِ یوسف است، با ترازویش و دفترِ احکامش. جارچی هر صبح خبرهای بازار را می‌گوید. هر وقت لازم شد، «راهنما» در گوشهٔ بالای صفحه است. ترازو را باور کن، نه آدم‌ها را.",
    },
  ],
  prologueNext: "ادامه",
  prologueBegin: "آغازِ روزِ نخست",
  prologueSkip: "رد شدن",

  // Menu and settings
  loading: (percent: number) => `در حالِ آوردنِ بازار… ${faNum(percent)}٪`,
  title: "محتسب",
  continueGame: (day: number) => `ادامه، روز ${faNum(day)}`,
  newGame: "بازیِ تازه",
  debug: "انتخابِ روز (آزمایش)",
  debugPreset: { fresh: "تازه", comfortable: "آسوده", struggling: "تنگدست", corrupt: "آلوده" } as Record<string, string>,
  debugDay: (day: number) => `روز ${faNum(day)}`,
  settings: "تنظیمات",
  timePressure: (on: boolean) => `فشارِ زمان: ${on ? "روشن" : "خاموش"}`,
  textSize: (scale: number) => `اندازهٔ نوشته: ${faNum(Math.round(scale * 100))}٪`,
  smaller: "کوچک‌تر",
  larger: "بزرگ‌تر",
};
