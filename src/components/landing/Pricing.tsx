import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Minus, Tag } from "lucide-react";
import { Link } from "react-router";
import Reveal from "./Reveal";
import SectionLabel from "./SectionLabel";
import { CURRENCIES, defaultCurrency, firstDays, money, offerLastDay, planPrice, pricePerPost, recordingAllowance, rememberCurrency, usePricingPlans, type Currency } from "../../lib/billing";
import { whatsappUrl } from "./contact";
import { useCtaLinks } from "./useCtaLinks";

// Prices in US dollars, or in naira for Nigeria (the browser's time zone or language chooses, with a switch); yearly
// billing gives two months free. The plans come from the API (billing/plans.py, the one list of prices and limits),
// shown from the built-in copy until it answers. Features Mindra doesn't have yet are marked `soon`, so the cards
// never promise what isn't built.
function yearlyPerMonth(monthly: number) {
  return Math.round((monthly * 10) / 12);
}

export default function Pricing() {
  const { startTo } = useCtaLinks();
  const [yearly, setYearly] = useState(false);
  const [currency, setCurrency] = useState<Currency>(defaultCurrency);
  const chooseCurrency = (chosen: Currency) => {
    setCurrency(chosen);
    rememberCurrency(chosen);
  };
  const pricing = usePricingPlans().data;
  const plans = pricing?.plans ?? [];
  // The launch offer: every account has everything open, free, to its last day.
  const inBeta = pricing?.in_beta ?? true;
  const lastDay = offerLastDay(pricing?.beta_ends_on ?? null);
  // After the offer, new accounts still start with everything open for a while.
  const newDays = !inBeta && pricing?.new_account_days ? pricing.new_account_days : 0;

  return (
    <section id="pricing" className="relative scroll-mt-16 overflow-hidden bg-black px-6 py-24 lg:py-32">
      <div className="relative mx-auto max-w-7xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <SectionLabel icon={Tag} dark>
            Pricing
          </SectionLabel>
          <h2 className="mt-6 text-[2.6rem] leading-[1.02] font-medium text-balance text-white sm:text-6xl">
            Simple plans,
            <br />
            <span className="text-white/40">built to grow with you.</span>
          </h2>
          <p className="mt-5 text-lg text-white/50">Start free and upgrade as your content grows — with recording hours, posts, clips, graphics and AI credits included.</p>
        </Reveal>

        <Reveal className="mt-10 flex flex-col items-center gap-5">
          {(inBeta || newDays > 0) && (
            <div className="inline-flex items-center rounded-full bg-[#34D399]/10 px-4 py-2 text-sm font-medium text-[#6EE7B7] ring-1 ring-[#34D399]/20">
              {!inBeta
                ? `New accounts: everything open, free, for the ${firstDays(newDays)}`
                : lastDay
                  ? `Launch offer: everything open, free, until ${lastDay}`
                  : "Launch offer: everything open, free"}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3">
          <div role="group" aria-label="Billing period" className="relative flex rounded-full bg-card/[0.06] p-1 ring-1 ring-white/10">
            {[
              { label: "Monthly", value: false },
              { label: "Yearly · 2 months free", value: true },
            ].map((option) => {
              const selected = yearly === option.value;
              return (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setYearly(option.value)}
                  className={`relative whitespace-nowrap rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                    selected ? "text-black" : "text-white/60 hover:text-white"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="billing-pill"
                      className="absolute inset-0 rounded-full bg-card"
                      transition={{ duration: 0.2, ease: "easeOut" }}
                    />
                  )}
                  <span className="relative">{option.label}</span>
                </button>
              );
            })}
          </div>
          <div role="group" aria-label="Currency" className="flex rounded-full bg-card/[0.06] p-1 ring-1 ring-white/10">
            {CURRENCIES.map((option) => {
              const selected = currency === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => chooseCurrency(option.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${selected ? "bg-card text-black" : "text-white/60 hover:text-white"}`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan, i) => {
            const monthly = planPrice(plan, currency, "monthly");
            const price = yearly ? yearlyPerMonth(monthly) : monthly;
            const perPost = pricePerPost(plan, currency, yearly);
            const resets = plan.resets_monthly !== false;
            return (
              <Reveal key={plan.name} delay={i * 90}>
                <div
                  className={`relative flex h-full flex-col overflow-hidden rounded-[1.6rem] p-7 ${
                    plan.recommended
                      ? "bg-[#17142E] ring-1 ring-[#8B7CFF]/60"
                      : "bg-card/[0.03] ring-1 ring-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-white">{plan.name}</h3>
                    {plan.recommended && (
                      <span className="rounded-full bg-card px-2.5 py-1 text-[11px] font-semibold text-black">Recommended</span>
                    )}
                  </div>
                  {plan.tagline && <p className="mt-1.5 min-h-10 text-sm text-white/50">{plan.tagline}</p>}
                  <p className="mt-5 flex h-14 items-baseline overflow-hidden">
                    <span className="text-[2.75rem] font-medium text-white">{currency === "USD" ? "$" : "₦"}</span>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={`${currency}-${price}`}
                        initial={{ y: 40, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -40, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="text-[2.75rem] font-medium text-white tabular-nums"
                      >
                        {price.toLocaleString("en-NG")}
                      </motion.span>
                    </AnimatePresence>
                    <span className="ml-1.5 text-sm text-white/40">{monthly > 0 ? "/month" : "starter"}</span>
                  </p>
                  <p className="mt-1 min-h-4 text-xs text-white/45 tabular-nums">
                    {monthly > 0
                      ? yearly
                        ? `${money(planPrice(plan, currency, "yearly"), currency)} paid once a year`
                        : "Billed monthly · cancel any time"
                      : "One-time starter credits · no card"}
                  </p>
                  {perPost ? (
                    <p className="mt-3 text-xs font-medium text-[#5EEAD4] tabular-nums">{perPost}</p>
                  ) : (
                    <p className="mt-3 text-xs font-medium text-white/50">Upgrade once you use your starter credits</p>
                  )}
                  <p className="mt-4 text-sm font-medium text-[#B4A9FF]">{recordingAllowance(plan.hours_per_month, resets)}</p>
                  <ul className="mt-5 flex-1 space-y-3">
                    {plan.features.map(({ text, soon, included }) => {
                      const Icon = included ? Check : Minus;
                      return (
                        <li key={text} className={`flex items-start gap-2.5 text-sm ${soon || !included ? "text-white/45" : "text-white/70"}`}>
                          <Icon aria-hidden="true" className={`mt-0.5 h-4 w-4 flex-shrink-0 ${soon || !included ? "text-white/25" : "text-[#5EEAD4]"}`} strokeWidth={3} />
                          <span>
                            {text}
                            {soon && (
                              <span className="ml-2 inline-block rounded-full border border-white/15 px-1.5 py-px align-middle text-[10px] font-medium text-white/55">
                                Coming soon
                              </span>
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <Link
                    to={startTo}
                    className={`mt-8 block rounded-full py-3 text-center text-sm font-semibold transition-colors ${
                      plan.recommended ? "bg-card text-black hover:bg-card/90" : "bg-card/[0.07] text-white ring-1 ring-white/10 hover:bg-card/[0.12]"
                    }`}
                  >
                    Start free
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>

        <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-white/45">
          {currency === "USD" ? "Prices in US dollars; in Nigeria, in naira." : "Prices in naira for Nigeria; in US dollars elsewhere."}
          {inBeta && (lastDay ? ` Every account has everything open, free, until ${lastDay}; the plans apply after that.` : " The plans apply after the launch offer.")}{" "}
          Agency plans for multi-brand teams are on the way. Need custom Enterprise onboarding or a quick demo?{" "}
          <a
            href={whatsappUrl("Hi Mindra, I'd like to ask about plans or book a quick demo.")}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#B4A9FF] underline-offset-4 hover:underline"
          >
            Chat on WhatsApp
          </a>
          .
        </p>
      </div>
    </section>
  );
}
