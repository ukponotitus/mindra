import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, MessageCircle, Plus, X } from "lucide-react";
import { Link } from "react-router";
import LandingFooter from "../components/landing/LandingFooter";
import LandingNav from "../components/landing/LandingNav";
import { StickyOffer } from "../components/landing/SignupOffer";
import { whatsappUrl } from "../components/landing/contact";
import { SOLUTIONS, SOLUTION_LIST, type SolutionSlug } from "../components/landing/solutions";
import { useCtaLinks } from "../components/landing/useCtaLinks";
import { defaultCurrency, money, planPrice, pricePerPost, usePricingPlans } from "../lib/billing";
import { cn } from "../lib/cn";
import { useDocumentTitle } from "../lib/useDocumentTitle";

export default function SolutionPage({ slug }: { slug: SolutionSlug }) {
  const solution = SOLUTIONS[slug];
  const Icon = solution.icon;
  const { signedIn, startTo } = useCtaLinks();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const currency = defaultCurrency();
  const plans = usePricingPlans().data.plans;
  const recommendedPlan = plans.find((plan) => plan.id === solution.recommendedPlanId);
  const others = SOLUTION_LIST.filter((item) => item.slug !== slug);

  useDocumentTitle(solution.seoTitle);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setOpenFaq(0);
  }, [slug]);

  const faqSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: solution.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  });

  const monthlyPrice = recommendedPlan ? planPrice(recommendedPlan, currency, "monthly") : 0;
  const perPost = recommendedPlan ? pricePerPost(recommendedPlan, currency, false) : "";

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-black text-[#111827] antialiased">
        <LandingNav />

        <main>
          {/* Hero */}
          <section className="relative overflow-hidden bg-black px-6 pt-28 pb-20 text-white sm:pt-32 lg:pt-36 lg:pb-28">
            <div className="mx-auto max-w-7xl">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-white/55 transition-colors hover:text-white"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Back to Mindra overview
              </Link>

              <div className="mt-8 grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#B4A9FF]/35 bg-[#B4A9FF]/[0.12] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#C9C1FF]">
                    <Icon aria-hidden="true" className="size-3.5" />
                    {solution.badge}
                  </span>

                  <h1 className="mt-6 text-4xl leading-[1.04] font-semibold text-balance sm:text-5xl lg:text-[3.75rem]">
                    <span className="block">{solution.headline}</span>
                    <span className="block text-white/50">{solution.headlineMuted}</span>
                  </h1>

                  <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-white/65 sm:text-lg">
                    {solution.lead}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <Link
                      to={startTo}
                      className="inline-flex items-center gap-2 rounded-full bg-card px-7 py-3.5 text-[15px] font-semibold text-black transition-colors hover:bg-card/90"
                    >
                      {signedIn ? "Open your workspace" : "Start free"}
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                    <a
                      href={whatsappUrl(solution.whatsappPrompt)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-[15px] font-medium text-white/85 transition-colors hover:bg-white/[0.06] hover:text-white"
                    >
                      <MessageCircle aria-hidden="true" className="size-4 text-[#B4A9FF]" />
                      Chat on WhatsApp
                    </a>
                  </div>

                  <p className="mt-4 text-xs text-white/40">
                    Start free with starter credits · Pay in Naira or USD · No credit card required
                  </p>
                </div>

                {/* Real-world input -> outputs card */}
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-6 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(91,77,224,0.22),transparent_70%)]"
                  />
                  <div className="rounded-3xl border border-white/12 bg-[#121216] p-6 shadow-2xl sm:p-8">
                    <p className="text-xs font-semibold tracking-[0.12em] text-[#B4A9FF] uppercase">
                      {solution.example.eyebrow}
                    </p>
                    <div className="mt-4 rounded-2xl border border-white/10 bg-black/50 p-4">
                      <p className="text-[15px] font-semibold text-white">{solution.example.inputTitle}</p>
                      <p className="mt-1 text-xs text-white/50">{solution.example.inputMeta}</p>
                    </div>

                    <p className="mt-6 text-xs font-semibold tracking-wide text-white/45 uppercase">
                      What Mindra produces from it
                    </p>
                    <ul className="mt-3 space-y-3">
                      {solution.example.outputs.map((item) => (
                        <li key={item} className="flex items-start gap-3 text-sm leading-snug text-white/85">
                          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary/25 text-[#C9C1FF]">
                            <Check aria-hidden="true" className="size-3.5" />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <p className="mt-6 border-t border-white/10 pt-4 text-xs text-white/45">
                      {solution.example.footerNote}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Before vs With Mindra */}
          <section className="bg-card px-6 py-20 lg:py-24">
            <div className="mx-auto max-w-7xl">
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-black/10 bg-[#FAFAFC] p-7 sm:p-9">
                  <p className="text-xs font-semibold tracking-[0.12em] text-[#71717A] uppercase">Without Mindra</p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance text-[#0B0B0F] sm:text-3xl">
                    {solution.beforeTitle}
                  </h2>
                  <ul className="mt-6 space-y-4">
                    {solution.beforeItems.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-[#52525B]">
                        <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-black/[0.06] text-[#71717A]">
                          <X aria-hidden="true" className="size-3.5" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-3xl border border-[#5B4DE0]/25 bg-[#0B0D1C] p-7 text-white sm:p-9">
                  <p className="text-xs font-semibold tracking-[0.12em] text-[#B4A9FF] uppercase">With Mindra</p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance text-white sm:text-3xl">
                    {solution.afterTitle}
                  </h2>
                  <ul className="mt-6 space-y-4">
                    {solution.afterItems.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-white/80">
                        <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-primary/30 text-[#C9C1FF]">
                          <Check aria-hidden="true" className="size-3.5" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Audience-specific Features */}
          <section className="bg-[#F5F5F7] px-6 py-20 lg:py-28">
            <div className="mx-auto max-w-7xl">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#5B4DE0] uppercase">What you get</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-[#0B0B0F] sm:text-4xl">
                  {solution.featuresHeading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-pretty text-[#52525B]">
                  {solution.featuresSubheading}
                </p>
              </div>

              <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {solution.features.map((feature) => {
                  const FeatureIcon = feature.icon;
                  return (
                    <div key={feature.title} className="rounded-2xl border border-black/10 bg-card p-6">
                      <span className="grid size-10 place-items-center rounded-xl bg-[#5B4DE0]/10 text-[#5B4DE0]">
                        <FeatureIcon aria-hidden="true" className="size-5" />
                      </span>
                      <h3 className="mt-4 text-lg font-semibold text-[#0B0B0F]">{feature.title}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-pretty text-[#52525B]">{feature.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3-Step Workflow */}
          <section className="bg-[#0B0D1C] px-6 py-20 text-white lg:py-28">
            <div className="mx-auto max-w-7xl">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#B4A9FF] uppercase">How it works</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  {solution.workflowHeading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-pretty text-white/60">
                  {solution.workflowSubheading}
                </p>
              </div>

              <div className="mt-12 grid gap-6 md:grid-cols-3">
                {solution.steps.map((step) => (
                  <div key={step.number} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                    <span className="text-sm font-semibold text-[#B4A9FF] tabular-nums">{step.number}</span>
                    <h3 className="mt-3 text-xl font-semibold text-white">{step.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-pretty text-white/65">{step.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Recommended Plan */}
          {recommendedPlan && (
            <section className="bg-card px-6 py-20 lg:py-24">
              <div className="mx-auto max-w-5xl rounded-3xl border border-black/10 bg-[#FAFAFC] p-7 sm:p-10">
                <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.14em] text-[#5B4DE0] uppercase">
                      Recommended for {solution.label}
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-[#0B0B0F] sm:text-3xl">
                      Mindra {recommendedPlan.name} ·{" "}
                      <span className="tabular-nums">{money(monthlyPrice, currency)}/month</span>
                    </h2>
                    {perPost && (
                      <p className="mt-1 text-sm font-medium text-[#5B4DE0] tabular-nums">{perPost}</p>
                    )}
                    <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#52525B]">
                      {solution.recommendedPlanReason}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 lg:flex-col">
                    <Link
                      to={startTo}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      {signedIn ? "Open your workspace" : "Try free first"}
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                    <a
                      href="/#pricing"
                      className="inline-flex items-center justify-center rounded-full border border-black/15 px-6 py-3 text-sm font-medium text-[#0B0B0F] transition-colors hover:bg-black/[0.04]"
                    >
                      Compare all plans
                    </a>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Audience-specific FAQ */}
          <section className="bg-[#F5F5F7] px-6 py-20 lg:py-24">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqSchema }} />
            <div className="mx-auto max-w-4xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#5B4DE0] uppercase">FAQ</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0B0B0F] sm:text-4xl">
                Common questions for {solution.label.toLowerCase()}
              </h2>

              <div className="mt-8 space-y-3">
                {solution.faqs.map((item, i) => {
                  const isOpen = openFaq === i;
                  return (
                    <div
                      key={item.q}
                      className={cn(
                        "rounded-2xl border bg-card transition-colors",
                        isOpen ? "border-[#5B4DE0]/35" : "border-black/10 hover:border-black/20",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : i)}
                        aria-expanded={isOpen}
                        aria-controls={`solution-faq-${i}`}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                      >
                        <span className="text-base font-medium text-[#0B0B0F] sm:text-[17px]">{item.q}</span>
                        <span
                          className={cn(
                            "grid size-8 shrink-0 place-items-center rounded-full transition-[background-color,rotate] duration-200",
                            isOpen ? "rotate-45 bg-[#0B0B0F] text-white" : "bg-[#F4F4F5] text-[#18181B]",
                          )}
                        >
                          <Plus aria-hidden="true" className="size-4" />
                        </span>
                      </button>
                      {isOpen && (
                        <div id={`solution-faq-${i}`} className="px-5 pb-5 text-[15px] leading-relaxed text-[#52525B] sm:px-6">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Explore other solutions */}
          <section className="bg-card px-6 py-16">
            <div className="mx-auto max-w-7xl">
              <p className="text-sm font-semibold text-[#0B0B0F]">Explore Mindra for other teams</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {others.map((other) => {
                  const OtherIcon = other.icon;
                  return (
                    <Link
                      key={other.slug}
                      to={other.path}
                      className="group flex items-center justify-between gap-4 rounded-2xl border border-black/10 bg-[#FAFAFC] p-5 transition-colors hover:border-[#5B4DE0]/35"
                    >
                      <span className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#5B4DE0]/10 text-[#5B4DE0]">
                          <OtherIcon aria-hidden="true" className="size-4" />
                        </span>
                        <span className="text-[15px] font-semibold text-[#0B0B0F]">{other.label}</span>
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 shrink-0 text-[#71717A] transition-transform group-hover:translate-x-0.5 group-hover:text-[#5B4DE0]"
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        </main>

        <LandingFooter />
        <StickyOffer />
      </div>
    </MotionConfig>
  );
}
