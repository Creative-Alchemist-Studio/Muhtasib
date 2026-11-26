import type { Bleed, Drop, Ending, ExpenseId, FamilyId, Knock, RuleTopic, StoryBeat, Verdict } from "../core/types";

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
      text: "محتسبِ پیشین، میرزا حسن، بی‌خبر ناپدید شد. حجره‌اش حالا مالِ یوسف است، با ترازویش و دفترِ احکامش. جارچی هر صبح خبرهای بازار را می‌گوید. ترازو را باور کن، نه آدم‌ها را.",
    },
  ],
  prologueNext: "ادامه",
  prologueBegin: "آغازِ روزِ نخست",
  prologueSkip: "رد شدن",

  // Menu and settings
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
