import type { Knock, Verdict } from "../core/types";

/** Persian digits for numbers shown to the player. */
export const faNum = (n: number) => n.toLocaleString("fa-IR");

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
  knockSubtitle: {
    solid: "[صدای ضربه‌ای محکم و توپُر]",
    hollow: "[صدای ضربه‌ای توخالی]",
  } satisfies Record<Knock, string>,
  stampSubtitle: "[صدای کوبیدن مُهر]",
  speaker: (name: string, role: string) => `${name}، ${role}`,
  quote: (line: string) => `«${line}»`,
  wageEarned: (amount: number) => `مزد: ${faNum(amount)} شاهی`,
  noWage: "برای این پرونده مزدی نگرفتی",
  purse: (coins: number) => `${faNum(coins)} شاهی`,
  dayEnded: (day: number) => `غروب شد. روز ${faNum(day)} به پایان رسید.`,
  playAgain: "بازی دوبارهٔ این روز",
};
