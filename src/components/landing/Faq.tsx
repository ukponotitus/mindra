import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, MessageCircleQuestion, Plus } from "lucide-react";
import { defaultCurrency, firstDays, freeAllowances, fromPrice, useOfferLastDay, usePricingPlans } from "../../lib/billing";
import { cn } from "../../lib/cn";
import { COMPANY_NAME, COMPANY_NUMBER } from "../../lib/legal";
import { whatsappUrl } from "./contact";
import Reveal from "./Reveal";
import SectionLabel from "./SectionLabel";

// Answers describe what Mindra does today; anything still to come says so. The offer's dates and the Free plan come
// from the API (billing/plans.py), so they're never out of date.
const questions = [
  {
    q: "What exactly does Mindra do?",
    a: "Mindra works like a social media team in one place. It learns your brand, plans with you (a content calendar, then a brief for each post), writes the posts and makes clips and short videos from what you already have (videos, audio, text, photos, event flyers and content plans), for 11 platforms in your brand voice. You approve each step, and Mindra publishes for you where that's available or reminds you when a post is due.",
  },
  {
    q: "Can Mindra plan my content for me?",
    a: "Yes. Ask the assistant (\"two posts a day for next week\") or fill in a content calendar, and Mindra drafts what goes out, when and where, from your brand profile. You approve the calendar, then a brief for each post (its hook, script and visuals), then each post itself. Only approved posts go out.",
  },
  {
    q: "Is there an AI assistant?",
    a: "Yes. It sits beside every page and knows your brand profile, your calendar and your results. Ask it to plan a month, rewrite a post or explain what worked. It suggests changes as cards you apply, and never posts or changes anything by itself. Each plan includes a number of assistant messages a month.",
  },
  {
    q: "Can I use Mindra without uploading a video?",
    a: "Yes. You can upload audio, paste text or a transcript, add photos or a flyer, or import a content plan. A video is only needed for clips.",
  },
  {
    q: "What can I upload?",
    a: "Video (MP4, MOV, AVI, MKV, WEBM) and audio (MP3, WAV, AAC, M4A, FLAC) up to 2 GB, a transcript you already have (including SRT and WebVTT captions), photos, and event flyers.",
  },
  {
    q: "Can Mindra create posts from images and flyers?",
    a: "Yes. Photo posts get captions written from what's in the pictures. For a flyer, Mindra reads every word on it (names, dates, times, venues and phone numbers) and writes announcements from it. You can check and correct what it read.",
  },
  {
    q: "Which social media platforms does Mindra support?",
    a: "Mindra writes for Instagram, Facebook, TikTok, YouTube Shorts, YouTube, WhatsApp, X, LinkedIn, newsletters, blogs and quote cards. Posts automatically to YouTube, TikTok and LinkedIn. Reminds you to share on Facebook, Instagram and WhatsApp in one tap. Automatic posting to Facebook, Instagram and X is built and waiting on each platform's approval.",
  },
  {
    q: "Can Mindra publish posts automatically?",
    a: "Yes. Posts automatically to YouTube, TikTok and LinkedIn. Reminds you to share on Facebook, Instagram and WhatsApp in one tap.",
  },
  {
    q: "Is my content published without my approval?",
    a: "No. Nothing is posted unless you schedule it or choose Post now, and only to an account you've connected and picked for that post. You can change or unschedule a post at any time before it goes out.",
  },
  {
    q: "Can I edit content before publishing?",
    a: "Yes. Every post opens in an editor where you can change the text, ask for suggestions or have it written again. Clips can be trimmed and their caption style changed.",
  },
  {
    q: "Does Mindra support my brand voice?",
    a: "Yes. In your Brand profile you set what you offer and at what price, your audience, your tone, the words you use and avoid, and sample posts. Everything Mindra writes follows them.",
  },
  {
    q: "Can I import an existing content calendar?",
    a: "Yes. Paste your plan, or upload a spreadsheet (.xlsx), a CSV or text file, or a photo of it. Mindra reads it into posts and writes each one, and the ones you approve go on your calendar.",
  },
  {
    q: "Can I use Mindra for my church or business?",
    a: "Yes. Mindra is built for churches and ministries, small and medium businesses, creators and educators (YouTubers, podcasters, coaches and trainers), and marketing agencies and organisations.",
  },
  {
    q: "Will Mindra provide analytics and performance reports?",
    a: "Yes, the basics. Mindra counts the clicks on its links in any post, on any platform, and shows the views, likes and comments of your YouTube posts, with the days and times that work best. Facebook, Instagram and X posts get theirs once Mindra can post there, and reach and watch time come as each platform gives access.",
  },
  {
    q: "Can I pay in Naira from Nigeria?",
    a: "Yes. Plans are priced in Naira for Nigeria and paid through Paystack using Naira debit cards, bank transfer or USSD. International teams see prices in US dollars.",
  },
  {
    q: "How is Mindra different from Canva, Buffer or CapCut?",
    a: "Those tools each handle one piece, so you pay for three or four subscriptions and still do the editing and writing by hand. Mindra transcribes your recordings, cuts captioned clips, makes graphics, writes posts in your brand voice, plans your calendar and publishes from one workspace.",
  },
  {
    q: "Who builds and operates Mindra?",
    a: `Mindra is built and operated by ${COMPANY_NAME} (${COMPANY_NUMBER}), a registered Nigerian software company based in Abuja, Nigeria.`,
  },
  {
    q: "Who owns the content I upload?",
    a: "You do. Your recordings, transcripts and posts are private to your workspace, and you can delete them at any time.",
  },
  {
    q: "Which languages does it support?",
    a: "Transcription works in many languages, including English. Better support for Yoruba, Hausa, Igbo, Swahili and Pidgin is a priority on our roadmap.",
  },
  {
    q: "Can my whole team use it?",
    a: "Inviting teammates with their own sign-in, roles and approval before publishing are planned.",
  },
];

/** Is it free, and what happens after the launch offer, in the API's own dates and allowances. */
function offerQuestions(lastDay: string | null, plans: ReturnType<typeof usePricingPlans>["data"]) {
  const free = freeAllowances(plans?.plans.find((plan) => plan.id === "free"));
  const from = fromPrice(plans?.plans, defaultCurrency()).replace(/^from /, "") || "a small monthly price";
  const newDays = plans?.new_account_days ?? 0;
  if (lastDay) {
    return [
      {
        q: "Is Mindra free?",
        a: `Yes. Everything is open to everyone, free, until ${lastDay}, with no credit card needed.`,
      },
      {
        q: `What happens after ${lastDay}?`,
        a: `Workspaces that haven't chosen a paid plan move to the Free plan: ${free}. Paid plans start at ${from}.${newDays ? ` Anyone who joins after that has everything open for their ${firstDays(newDays)}.` : ""} Nothing you've made is removed.`,
      },
    ];
  }
  return [
    {
      q: "Is Mindra free?",
      a: `You can start free with one-time starter credits (${free}), with no credit card needed. Paid plans start at ${from}.${newDays ? ` New accounts also have everything open for their ${firstDays(newDays)}.` : ""}`,
    },
  ];
}

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const lastDay = useOfferLastDay();
  const plans = usePricingPlans().data;
  // The offer's questions go before "Who owns the content I upload?".
  const owns = questions.findIndex((item) => item.q.startsWith("Who owns"));
  const shown = [...questions.slice(0, owns), ...offerQuestions(lastDay, plans), ...questions.slice(owns)];
  const faqSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: shown.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  });

  return (
    <section id="faq" className="scroll-mt-16 bg-card px-6 py-24 lg:py-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqSchema }} />
      <div className="mx-auto max-w-7xl">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel icon={MessageCircleQuestion}>FAQ</SectionLabel>
            <h2 className="mt-6 text-[2.6rem] leading-[1.02] font-medium text-balance text-[#0B0B0F] sm:text-6xl">
              Questions, <span className="text-[#A3A3AB]">answered.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#52525B]">
              The short version: {lastDay ? `it's free in full until ${lastDay}` : "start free with starter credits"}, your content stays yours, and nothing is
              posted without your approval.
            </p>
          </div>
          <a
            href={whatsappUrl("Hi Mindra, I have a question about Mindra.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-sm font-medium text-[#0B0B0F] transition-colors hover:bg-black/[0.04]"
          >
            <MessageCircle aria-hidden="true" className="size-4 text-[#5B4DE0]" />
            Ask us on WhatsApp
          </a>
        </Reveal>

        <Reveal delay={100} className="mt-12">
          <div className="grid items-start gap-3 md:grid-cols-2">
            {shown.map((item, i) => {
              const isOpen = open === i;
              return (
                <div
                  key={item.q}
                  className={cn(
                    "rounded-2xl border transition-colors duration-200",
                    isOpen ? "border-[#5B4DE0]/35 bg-[#FAFAFC]" : "border-black/10 bg-card hover:border-black/20",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${i}`}
                    className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="text-[16px] font-medium text-balance text-[#0B0B0F] sm:text-[17px]">{item.q}</span>
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full transition-[background-color,rotate] duration-200 ease-out",
                        isOpen ? "rotate-45 bg-[#0B0B0F] text-white" : "bg-[#F4F4F5] text-[#18181B]",
                      )}
                    >
                      <Plus aria-hidden="true" className="size-4" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      // The answer opens in place and fades in; its height isn't animated.
                      <motion.div
                        id={`faq-answer-${i}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0 } }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                      >
                        <p className="px-5 pb-5 text-[15px] leading-relaxed text-pretty text-[#52525B] sm:px-6">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
