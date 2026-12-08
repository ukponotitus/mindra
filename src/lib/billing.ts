// The plans (billing/plans.py in the backend, the one list of prices and limits), the workspace's own plan and usage,
// and paying for a plan through Paystack (billing/payments.py), for the landing page's pricing cards and the Billing
// page.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./api";

export type PricingPlanId = "beta" | "free" | "creator" | "pro" | "teams";

/** Plans are priced in US dollars, with a naira price for Nigeria. */
export type Currency = "USD" | "NGN";
export const CURRENCIES: { id: Currency; label: string }[] = [
  { id: "USD", label: "$ USD" },
  { id: "NGN", label: "₦ NGN" },
];

export type PlanPrices = Record<Currency, { monthly: number; yearly: number }>;

export type PricingPlan = {
  id: PricingPlanId;
  name: string;
  /** A month and a year (ten months) in each currency. */
  prices: PlanPrices;
  /** Null: no limit. */
  hours_per_month: number | null;
  max_recording_minutes: number | null;
  connected_accounts: number | null;
  accounts_per_platform?: number | null;
  /** False on Free: one-time starter credits that don't reset each month. */
  resets_monthly?: boolean;
  clips_per_recording: number | null;
  watermark: boolean;
  /** What's counted each month (billing/usage.py); null: as many as wanted. */
  posts_per_month: number | null;
  clips_per_month: number | null;
  picture_projects_per_month: number | null;
  ai_images_per_month: number | null;
  /** Messages to the assistant; only listed on the cards once the assistant is switched on. */
  assistant_messages_per_month?: number | null;
  /** Who the plan is for, under its name. */
  tagline: string;
  /** What the card lists after the recording time; `soon` for what isn't built yet, `included` false for what the
   * plan doesn't have. */
  features: { text: string; soon: boolean; included: boolean }[];
  recommended: boolean;
};

export type PlanList = {
  plans: PricingPlan[];
  /** Whether Paystack charges a dollar price in dollars; otherwise in naira at `usd_ngn_rate`. */
  charge_usd: boolean;
  usd_ngn_rate: number;
  in_beta: boolean;
  beta_ends_on: string | null;
  /** How long a new account has Full access once the launch offer is over (0: none). */
  new_account_days: number;
};

export type BillingInterval = "monthly" | "yearly";

/** A subscription that's paid for now. "active" renews by itself; "cancelled" ends with its period; "past_due": the
 * renewal payment failed, and the plan lasts until `plan_ends_at` (the grace days) unless it's paid. */
export type BillingSubscription = {
  plan: PricingPlanId;
  plan_name: string;
  interval: BillingInterval;
  /** A period's price in `currency`, from the `priced_in` price list (a dollar price may be charged in naira). */
  amount: number;
  currency: Currency;
  priced_in: Currency;
  status: "active" | "cancelled" | "past_due";
  /** The end of the period paid for. */
  period_end: string | null;
  /** When the plan ends if nothing more is paid. */
  plan_ends_at: string | null;
};

/** One payment Paystack took (the first one or a renewal). */
export type BillingPayment = {
  reference: string;
  paid_at: string;
  plan: PricingPlanId;
  plan_name: string;
  interval: BillingInterval;
  amount: number;
  currency: string;
  /** "card", "bank", "ussd"..., and the card ("Visa ending 4081") when one was used. */
  channel: string;
  card: string;
  period_end: string | null;
};

/** GET /api/billing/: the workspace's plan and what it has used this month. */
export type BillingOverview = PlanList & {
  workspace: number;
  plan: PricingPlan;
  /** "beta" or "free": the default plan; "trial": a new account's first week after the launch offer; "given" by
   * Mindra; "paid" for. */
  source: "beta" | "trial" | "free" | "given" | "paid";
  /** When a given or paid plan, or a new account's first week, ends (then it's back to the default plan), or null. */
  ends_at: string | null;
  usage: {
    hours_used: number;
    hours_limit: number | null;
    /** The first day of next month (YYYY-MM-DD), when allowances reset; null for one-time starter plans. */
    resets_on: string | null;
    connected_accounts: number;
    connected_accounts_limit: number | null;
    /** This month's counts; a null limit is as many as wanted. Deleting something doesn't give it back. */
    posts_used: number;
    posts_limit: number | null;
    clips_used: number;
    clips_limit: number | null;
    picture_projects_used: number;
    picture_projects_limit: number | null;
    ai_images_used: number;
    ai_images_limit: number | null;
    assistant_messages_used: number;
    assistant_messages_limit: number | null;
  };
  payments: {
    /** Paying online is switched on (the API has Paystack's key). */
    available: boolean;
    /** The person is the workspace's owner or an admin, who can change its plan. */
    can_manage: boolean;
    grace_days: number;
    subscription: BillingSubscription | null;
    /** Newest first. */
    invoices: BillingPayment[];
  };
};

/** "₦32,000" or "$29". */
export function money(amount: number, currency: Currency | string): string {
  const whole = amount.toLocaleString("en-NG", { maximumFractionDigits: 2 });
  return currency === "USD" ? `$${whole}` : `₦${whole}`;
}

const CURRENCY_KEY = "mindra.currency";

/** The currency to show prices in: the one chosen on this device, else naira in Nigeria (the browser's time zone or
 * language) and dollars everywhere else. */
export function defaultCurrency(): Currency {
  try {
    const chosen = localStorage.getItem(CURRENCY_KEY);
    if (chosen === "USD" || chosen === "NGN") return chosen;
  } catch {
    // Blocked storage: the guess below.
  }
  if (typeof Intl === "undefined" || typeof navigator === "undefined") return "USD";
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  const nigerian = zone === "Africa/Lagos" || navigator.languages?.some((language) => language.toUpperCase().endsWith("-NG"));
  return nigerian ? "NGN" : "USD";
}

export function rememberCurrency(currency: Currency) {
  try {
    localStorage.setItem(CURRENCY_KEY, currency);
  } catch {
    // Not kept, that's all.
  }
}

/** A plan's price for the period in the currency. */
export function planPrice(plan: PricingPlan, currency: Currency, interval: BillingInterval): number {
  return interval === "yearly" ? plan.prices[currency].yearly : plan.prices[currency].monthly;
}

/** The cheapest paid plan's monthly price, as "from $9 a month"; "" without plans. */
export function fromPrice(plans: PricingPlan[] | undefined, currency: Currency): string {
  const paid = (plans ?? []).map((plan) => plan.prices[currency].monthly).filter((price) => price > 0);
  return paid.length ? `from ${money(Math.min(...paid), currency)} a month` : "";
}

/** What a dollar price is charged as: "$29" once Paystack takes dollars, else "$29, charged as ₦40,600". */
export function chargedAs(amount: number, currency: Currency, list: Pick<PlanList, "charge_usd" | "usd_ngn_rate">): string {
  if (currency === "USD" && !list.charge_usd) return `${money(amount, "USD")}, charged as ${money(amount * list.usd_ngn_rate, "NGN")}`;
  return money(amount, currency);
}

/** "30 recording minutes a month", "30 starter recording minutes", "3 recording hours a month". */
export function recordingAllowance(hours: number | null, resetsMonthly = true): string {
  if (hours == null) return "Recordings without a monthly limit";
  const period = resetsMonthly ? " a month" : " (one-time starter)";
  if (hours < 1) return `${Math.round(hours * 60)} recording minutes${period}`;
  return `${hours.toLocaleString(undefined, { maximumFractionDigits: 2 })} recording hour${hours === 1 ? "" : "s"}${period}`;
}

/** "45 posts/month · ₦333/post" or "45 posts/month · $0.27/post", or "" for Free. */
export function pricePerPost(plan: PricingPlan, currency: Currency, yearly = false): string {
  const monthly = planPrice(plan, currency, "monthly");
  const posts = plan.posts_per_month;
  if (!monthly || !posts) return "";
  const effective = yearly ? (monthly * 10) / 12 : monthly;
  const per = effective / posts;
  const formatted = currency === "NGN" ? `₦${Math.round(per).toLocaleString("en-NG")}` : `$${per.toFixed(2)}`;
  return `${posts.toLocaleString()} posts/month · ${formatted}/post`;
}

/** The pricing cards' plans as the API lists them, so the landing page shows them at once (and if the API can't be
 * reached). Keep in step with billing/plans.py. */
export const BUILT_IN_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    prices: { USD: { monthly: 0, yearly: 0 }, NGN: { monthly: 0, yearly: 0 } },
    hours_per_month: 0.5,
    max_recording_minutes: 30,
    connected_accounts: 1,
    accounts_per_platform: 1,
    resets_monthly: false,
    clips_per_recording: 2,
    watermark: true,
    posts_per_month: 6,
    clips_per_month: 2,
    picture_projects_per_month: 2,
    ai_images_per_month: 2,
    tagline: "Try Mindra with one-time starter credits",
    features: [
      { text: "6 AI-generated posts", soon: false, included: true },
      { text: "2 watermarked video clips", soon: false, included: true },
      { text: "2 image or flyer projects", soon: false, included: true },
      { text: "2 AI images", soon: false, included: true },
      { text: "1 connected social account, changed once a month", soon: false, included: true },
      { text: "Automatic post publishing", soon: false, included: true },
      { text: "1 brand profile", soon: false, included: true },
      { text: "Content library", soon: false, included: true },
    ],
    recommended: false,
  },
  {
    id: "creator",
    name: "Creator",
    prices: { USD: { monthly: 12, yearly: 120 }, NGN: { monthly: 15000, yearly: 150000 } },
    hours_per_month: 3,
    max_recording_minutes: 120,
    connected_accounts: 3,
    accounts_per_platform: 1,
    resets_monthly: true,
    clips_per_recording: null,
    watermark: false,
    posts_per_month: 45,
    clips_per_month: 10,
    picture_projects_per_month: 15,
    ai_images_per_month: 15,
    tagline: "Create and publish consistently",
    features: [
      { text: "45 AI-generated posts", soon: false, included: true },
      { text: "10 watermark-free clips", soon: false, included: true },
      { text: "15 image or flyer projects", soon: false, included: true },
      { text: "15 AI images", soon: false, included: true },
      { text: "3 connected accounts (up to 1 per platform)", soon: false, included: true },
      { text: "Automatic post publishing", soon: false, included: true },
      { text: "Content calendar and scheduling", soon: false, included: true },
      { text: "1 brand profile", soon: false, included: true },
    ],
    recommended: false,
  },
  {
    id: "pro",
    name: "Pro",
    prices: { USD: { monthly: 29, yearly: 290 }, NGN: { monthly: 35000, yearly: 350000 } },
    hours_per_month: 10,
    max_recording_minutes: 180,
    connected_accounts: 10,
    accounts_per_platform: 2,
    resets_monthly: true,
    clips_per_recording: null,
    watermark: false,
    posts_per_month: 150,
    clips_per_month: 35,
    picture_projects_per_month: 60,
    ai_images_per_month: 60,
    tagline: "Automate your content workflow",
    features: [
      { text: "150 AI-generated posts", soon: false, included: true },
      { text: "35 watermark-free clips", soon: false, included: true },
      { text: "60 image or flyer projects", soon: false, included: true },
      { text: "60 AI images", soon: false, included: true },
      { text: "10 connected accounts (up to 2 per platform)", soon: false, included: true },
      { text: "Automatic multi-platform publishing", soon: false, included: true },
      { text: "Content plans", soon: false, included: true },
      { text: "Recurring content scheduling", soon: true, included: true },
      { text: "Advanced brand voice", soon: true, included: true },
    ],
    recommended: true,
  },
  {
    id: "teams",
    name: "Organisation",
    prices: { USD: { monthly: 79, yearly: 790 }, NGN: { monthly: 80000, yearly: 800000 } },
    hours_per_month: 25,
    max_recording_minutes: 180,
    connected_accounts: 20,
    accounts_per_platform: 5,
    resets_monthly: true,
    clips_per_recording: null,
    watermark: false,
    posts_per_month: 400,
    clips_per_month: 80,
    picture_projects_per_month: 150,
    ai_images_per_month: 150,
    tagline: "Manage content across your organisation",
    features: [
      { text: "400 AI-generated posts", soon: false, included: true },
      { text: "80 watermark-free clips", soon: false, included: true },
      { text: "150 image or flyer projects", soon: false, included: true },
      { text: "150 AI images", soon: false, included: true },
      { text: "20 connected accounts (up to 5 per platform)", soon: false, included: true },
      { text: "Automatic multi-platform publishing", soon: false, included: true },
      { text: "Multiple brand profiles", soon: true, included: true },
      { text: "Team roles and approval workflows", soon: true, included: true },
    ],
    recommended: false,
  },
];

// The launch offer's end as the backend has it (its `BETA_ENDS_ON`, the first day after the offer), so the landing
// page names the date at once, before the API answers and when it doesn't. It lapses by itself on that day; keep it in
// step when the offer is moved.
const BUILT_IN_BETA_ENDS_ON = "2026-11-23";
const builtInOfferOn = () => {
  const [year, month, date] = BUILT_IN_BETA_ENDS_ON.split("-").map(Number);
  return new Date() < new Date(year, month - 1, date);
};
const BUILT_IN_LIST: PlanList = {
  plans: BUILT_IN_PLANS,
  charge_usd: false,
  usd_ngn_rate: 1400,
  in_beta: builtInOfferOn(),
  beta_ends_on: builtInOfferOn() ? BUILT_IN_BETA_ENDS_ON : null,
  new_account_days: 0,
};

/** The launch offer's last day ("15 November"), from `beta_ends_on`, the first day after it; null when it has no end. */
export function offerLastDay(betaEndsOn: string | null): string | null {
  if (!betaEndsOn) return null;
  const [year, month, date] = betaEndsOn.split("-").map(Number);
  return new Date(year, month - 1, date - 1).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}

/** The launch offer's last day ("15 November") while it's on, from the API; null after it, or until the API answers. */
export function useOfferLastDay(): string | null {
  const plans = usePricingPlans().data;
  return plans?.in_beta ? offerLastDay(plans.beta_ends_on) : null;
}

/** The sign-up offer in words, for the landing page and the sign-up form. While the launch offer is on it leads:
 * everything free until its last day, then what a free account gets each month. After it, the Free plan's monthly
 * allowances lead. Dates and numbers are the API's. `form` is the sign-up form's note, under a subtitle that
 * already gives the launch offer's date. */
export function useSignupOffer(): { headline: string; short: string; detail: string; form: string } {
  const plans = usePricingPlans().data;
  const free = plans.plans.find((plan) => plan.id === "free");
  const lastDay = plans.in_beta ? offerLastDay(plans.beta_ends_on) : null;
  const posts = free?.posts_per_month;
  const resets = free?.resets_monthly !== false;
  const more = [
    free?.clips_per_month ? `${free.clips_per_month} video clips` : "",
    free?.ai_images_per_month ? `${free.ai_images_per_month} AI images` : "",
  ].filter(Boolean);
  const items = posts ? [`${posts} AI-written posts`, ...more].join(", ").replace(/, ([^,]*)$/, " and $1") : "";
  if (lastDay) {
    return {
      headline: `Sign up now: everything is free until ${lastDay}`,
      short: `Everything free until ${lastDay}`,
      detail: posts
        ? resets
          ? `After that, ${posts} AI-written posts free every month. No card needed.`
          : `After that, try with ${posts} free starter AI posts, or pick a plan. No card needed.`
        : "No card needed.",
      form: items
        ? resets
          ? `After that you keep ${items} free every month. No card needed.`
          : `After that you keep ${items} as starter credits. No card needed.`
        : "No card needed.",
    };
  }
  if (!resets) {
    return {
      headline: posts ? `Sign up free with ${posts} starter AI posts` : "Sign up free and start posting today",
      short: posts ? `Start free with ${posts} AI posts` : "Free to start, no card needed",
      detail: more.length ? `Includes ${more.join(" and ")} to try Mindra. No card needed.` : "No card needed.",
      form: items ? `Starter credits included free: ${items}. No card needed.` : "No card needed.",
    };
  }
  return {
    headline: posts ? `Sign up free and get ${posts} AI-written posts every month` : "Sign up free and start posting today",
    short: posts ? `${posts} free AI-written posts every month` : "Free to start, no card needed",
    detail: more.length ? `Plus ${more.join(" and ")} a month. No card needed.` : "No card needed.",
    form: items ? `Free every month: ${items}. No card needed.` : "No card needed.",
  };
}

function hoursText(value: number) {
  if (value < 1) return `${Math.round(value * 60)} minutes`;
  return `${value} hour${value === 1 ? "" : "s"}`;
}

/** "6 starter AI-written posts, 30 minutes of recordings and 2 clips, with Mindra's mark on clips". */
export function freeAllowances(plan: PricingPlan | undefined): string {
  if (!plan) return "starter credits";
  const resets = plan.resets_monthly !== false;
  const parts = [
    plan.posts_per_month != null && `${plan.posts_per_month} ${resets ? "AI-written posts" : "starter AI-written posts"}`,
    plan.hours_per_month != null && `${hoursText(plan.hours_per_month)} of recordings`,
    plan.clips_per_month != null && `${plan.clips_per_month} clips`,
  ].filter(Boolean) as string[];
  if (!parts.length) return resets ? "smaller monthly allowances" : "starter credits";
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
  return `${list}${resets ? " a month" : " (one-time)"}${plan.watermark ? ", with Mindra's mark on clips" : ""}`;
}

/** "your first week" or "your first 10 days": how long a new account has Full access after the launch offer. */
export function firstDays(days: number) {
  return days === 7 ? "first week" : `first ${days} days`;
}

/** The pricing cards' plans, for the landing page (no sign-in needed). */
/** The plans for the landing page: the built-in copy until the API answers, and still when it doesn't. */
export function usePricingPlans() {
  const query = useQuery({
    queryKey: ["billing", "plans"],
    queryFn: () => apiRequest<PlanList>("/api/billing/plans/"),
    placeholderData: BUILT_IN_LIST,
    staleTime: 10 * 60_000,
    retry: false,
  });
  return { ...query, data: query.data ?? BUILT_IN_LIST };
}

/** The workspace's plan and usage. */
export function useBilling() {
  return useQuery({
    queryKey: ["billing", "overview"],
    queryFn: () => apiRequest<BillingOverview>("/api/billing/"),
    staleTime: 60_000,
  });
}

const BILLING_KEY = ["billing"];

/** Pay for a plan: goes to Paystack's checkout page, which comes back to /billing with the payment's reference. */
export function useCheckout() {
  return useMutation({
    mutationFn: async (choice: { workspace: number; plan: PricingPlanId; interval: BillingInterval; currency: Currency }) => {
      const { url } = await apiRequest<{ url: string }>("/api/billing/checkout/", { method: "POST", body: choice });
      window.location.assign(url);
      // Stay busy while the browser leaves for Paystack.
      await new Promise((resolve) => window.setTimeout(resolve, 10_000));
    },
  });
}

export type PaymentCheck = { status: "paid" | "pending" | "failed"; plan_name: string };

/** Check a checkout's payment on the return from Paystack; a paid one has already changed the plan. The page's first
 * load of the plan runs at the same time and may answer from before the payment, so it's cancelled and loaded again
 * (invalidating alone would wait for that first load). */
export function useCheckPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reference: string) =>
      apiRequest<PaymentCheck>("/api/billing/verify/", { method: "POST", body: { reference } }),
    onSettled: async () => {
      await queryClient.cancelQueries({ queryKey: BILLING_KEY });
      await queryClient.invalidateQueries({ queryKey: BILLING_KEY });
    },
  });
}

/** Cancel the plan (it lasts until the end of the period paid for), or turn its renewals back on. */
export function useChangeRenewal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ workspace, action }: { workspace: number; action: "cancel" | "resume" }) =>
      apiRequest<BillingSubscription>(`/api/billing/${action}/`, { method: "POST", body: { workspace } }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: BILLING_KEY }),
  });
}

/** Go to Paystack's page for changing the card the plan renews with. */
export function useChangeCard() {
  return useMutation({
    mutationFn: async (workspace: number) => {
      const { url } = await apiRequest<{ url: string }>("/api/billing/card/", { method: "POST", body: { workspace } });
      window.location.assign(url);
      await new Promise((resolve) => window.setTimeout(resolve, 10_000));
    },
  });
}
