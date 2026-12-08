import { useLocation } from "react-router";

// Who the landing page's first screen speaks to: a link with ?for=business, ?for=church, ?for=creator or ?for=agency
// (each ad or post links to its own) changes the headline and the words in the demo phones, so a shop owner sees a
// product launch and a church sees its service. Without one the headline speaks to everyone and the phones show a small
// business. The choice is kept for the visit.

export type Audience = "general" | "business" | "church" | "creator" | "agency";

export interface AudienceCopy {
  /** The headline's two lines: what you start from, then what you get. */
  headline: [string, string];
  /** The first sentence under it (shown on phones too) and the second (computers only). */
  lead: string;
  more: string;
  /** The demo phones: what's being recorded, who's speaking, the transcript, the sentences the recording phone
   * shows (a hook, a quote and a clip), and the posts made from it. */
  recordingTitle: string;
  speaker: string;
  transcript: [string, string][];
  sentences: [string, string, string];
  reel: [string, string, string];
  whatsapp: string;
  card: string;
  cardLabel: string;
}

const BUSINESS_DEMO = {
  recordingTitle: "New arrivals live",
  speaker: "Ada Okafor, Glow by Ada",
  transcript: [
    ["0:05", "Hi everyone, welcome to our live!"],
    ["1:12", "Today I'm showing you our new sunscreen."],
    ["2:03", "It's called Daily Glow, SPF 50."],
    ["3:45", "No white cast, even on deep skin tones."],
    ["4:20", "Use it every morning, even indoors."],
    ["5:02", "Order on WhatsApp for delivery this week."],
  ] as [string, string][],
  sentences: ["No white cast, even on deep skin tones.", "Use it every morning, even indoors.", "Order on WhatsApp and we deliver this week."] as [string, string, string],
  reel: ["No white cast. ", "Just", " glow."] as [string, string, string],
  whatsapp: "New in: Daily Glow SPF 50, ₦12,500. Watch the 40-second demo, then order here.",
  card: "Use it every morning, even indoors.",
  cardLabel: "Tip card · Facebook",
};

const COPY: Record<Audience, AudienceCopy> = {
  general: {
    headline: ["Turn one video", "into a week of posts."],
    lead: "Mindra transforms your existing videos, photos and flyers into clips, graphics and posts in your voice — posting automatically to YouTube, TikTok and LinkedIn, and reminding you to share on Facebook, Instagram and WhatsApp in one tap.",
    more: "One platform for businesses, churches, creators and teams — without juggling multiple expensive tools.",
    ...BUSINESS_DEMO,
  },
  business: {
    headline: ["Turn your product video", "into a week of posts."],
    lead: "Mindra turns your product videos, photos and flyers into ready-to-publish posts, clips and graphics in your brand's voice — saving hours and replacing multiple tools.",
    more: "Posts automatically to YouTube, TikTok and LinkedIn, and reminds you to share on Facebook, Instagram and WhatsApp in one tap.",
    ...BUSINESS_DEMO,
  },
  church: {
    headline: ["Turn Sunday's service", "into a week of posts."],
    lead: "Mindra turns your sermons, devotionals and event flyers into captioned clips, quote cards and posts in your church's voice — keeping your community engaged all week.",
    more: "Posts automatically to YouTube, TikTok and LinkedIn, and reminds you to share on Facebook, Instagram and WhatsApp in one tap.",
    recordingTitle: "Sunday Service",
    speaker: "Pastor David Okon",
    transcript: [
      ["0:05", "Good morning, church! You can be seated."],
      ["1:12", "Today I want to talk about waiting."],
      ["2:03", "The title of my message is “Waiting Without Worry.”"],
      ["3:45", "Has your worrying moved that email one inch closer?"],
      ["4:20", "Worry empties today of its strength."],
      ["5:02", "Turn with me to Philippians chapter four."],
    ],
    sentences: ["Worry does not empty tomorrow of its trouble.", "It empties today of its strength.", "So pray about it, then trust God with the timing."],
    reel: ["Fear is loud. ", "Faith", " is louder."],
    whatsapp: "Missed Sunday? Three lessons on waiting without worry, plus a 40-second clip.",
    card: "Worry empties today of its strength.",
    cardLabel: "Quote card · Facebook",
  },
  creator: {
    headline: ["Turn one video", "into a week of content."],
    lead: "Mindra cuts captioned clips and writes posts for every platform in your voice, instead of starting from scratch every week.",
    more: "Posts automatically to YouTube, TikTok and LinkedIn, and reminds you to share on Facebook, Instagram and WhatsApp in one tap.",
    recordingTitle: "Episode 12",
    speaker: "Tobi, The Side Hustle Show",
    transcript: [
      ["0:05", "Welcome back to the show!"],
      ["1:12", "Today: how I got my first 1,000 followers."],
      ["2:03", "I posted every single day for 30 days."],
      ["3:45", "Most people quit in week two."],
      ["4:20", "Consistency beats talent online."],
      ["5:02", "Here's the system I use every Sunday."],
    ],
    sentences: ["Most people quit in week two.", "Consistency beats talent online.", "Here's the system I use every Sunday."],
    reel: ["Consistency ", "beats", " talent."],
    whatsapp: "New episode: how I got my first 1,000 followers, plus a 40-second clip.",
    card: "Consistency beats talent online.",
    cardLabel: "Quote card · Facebook",
  },
  agency: {
    headline: ["Turn client content", "into a month of posts."],
    lead: "Mindra turns recordings, product photos and event flyers into clips, graphics and platform-ready posts in each brand's voice — planned and scheduled from one platform.",
    more: "Posts automatically to YouTube, TikTok and LinkedIn, and reminds you to share on Facebook, Instagram and WhatsApp in one tap.",
    ...BUSINESS_DEMO,
  },
};

const KEPT = "mindra.visit.for";

function kept(): string {
  try {
    return sessionStorage.getItem(KEPT) ?? "";
  } catch {
    return "";
  }
}

/** The audience the address names (?for=), else the one kept for the visit, else everyone. */
export function useAudience(): AudienceCopy {
  const { search } = useLocation();
  const asked = new URLSearchParams(search).get("for")?.toLowerCase() ?? "";
  if (asked in COPY) {
    try {
      sessionStorage.setItem(KEPT, asked);
    } catch {
      // Private windows: the choice holds for this page only.
    }
  }
  const audience = (asked in COPY ? asked : typeof window === "undefined" ? "" : kept()) as Audience;
  return COPY[audience in COPY ? audience : "general"];
}
