import {
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Church,
  Clapperboard,
  Clock,
  FileText,
  Images,
  Layers,
  Mail,
  MessageCircle,
  Mic,
  Palette,
  Quote,
  RectangleVertical,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  type LucideIcon,
} from "lucide-react";

export type SolutionSlug = "churches" | "businesses" | "creators" | "agencies";

export interface SolutionFeature {
  icon: LucideIcon;
  title: string;
  text: string;
}

export interface SolutionStep {
  number: string;
  title: string;
  text: string;
}

export interface SolutionFaq {
  q: string;
  a: string;
}

export interface SolutionContent {
  slug: SolutionSlug;
  path: string;
  file: string;
  label: string;
  navLabel: string;
  icon: LucideIcon;
  seoTitle: string;
  seoDescription: string;
  badge: string;
  headline: string;
  headlineMuted: string;
  lead: string;
  whatsappPrompt: string;
  example: {
    eyebrow: string;
    inputTitle: string;
    inputMeta: string;
    outputs: string[];
    footerNote: string;
  };
  beforeTitle: string;
  beforeItems: string[];
  afterTitle: string;
  afterItems: string[];
  featuresHeading: string;
  featuresSubheading: string;
  features: SolutionFeature[];
  workflowHeading: string;
  workflowSubheading: string;
  steps: SolutionStep[];
  recommendedPlanId: "creator" | "pro" | "teams";
  recommendedPlanReason: string;
  faqs: SolutionFaq[];
}

export const SOLUTIONS: Record<SolutionSlug, SolutionContent> = {
  churches: {
    slug: "churches",
    path: "/churches",
    file: "churches.html",
    label: "Churches & ministries",
    navLabel: "For churches",
    icon: Church,
    seoTitle: "AI Sermon Clips & Church Social Media Tool",
    seoDescription:
      "Turn Sunday sermons, devotionals and church flyers into captioned video clips, quote cards, WhatsApp broadcasts and weekly social posts with Mindra.",
    badge: "Mindra for Churches & Ministries",
    headline: "Keep Sunday's message",
    headlineMuted: "reaching people all week.",
    lead: "Every week your church preaches a message worth hearing beyond Sunday morning. Mindra turns your sermon video, audio recording or programme flyer into captioned clips, quote cards, WhatsApp recaps and social posts in your church's own voice.",
    whatsappPrompt: "Hi Mindra, I run media for a church and would like to learn how Mindra works for sermons and flyers.",
    example: {
      eyebrow: "One Sunday service in Mindra",
      inputTitle: "Sunday Service · 48 min video + mid-week flyer",
      inputMeta: "Uploaded once on Sunday afternoon",
      outputs: [
        "6 short vertical sermon clips with burned-in captions",
        "4 programme countdown posts from your event flyer (7, 3, 1 & 0 days)",
        "WhatsApp Channel & fellowship group devotional recap",
        "Facebook, Instagram, TikTok, YouTube Shorts & X captions",
        "Branded sermon quote cards ready to share",
      ],
      footerNote: "Reviewed by your media lead · Nothing posts without approval",
    },
    beforeTitle: "Why most Sunday messages stop at noon",
    beforeItems: [
      "A 45-minute sermon sits on YouTube or a memory card while members miss key moments during the week.",
      "Volunteer media teams spend hours scrubbing footage in CapCut and rewriting captions in Canva.",
      "Upcoming programmes and vigils only get posted once instead of steady countdown reminders.",
      "Different volunteers write in different tones, so the church's voice feels inconsistent online.",
    ],
    afterTitle: "How your media team works with Mindra",
    afterItems: [
      "Upload Sunday's video or audio once — Mindra transcribes every word and finds the strongest sermon moments.",
      "Cut vertical 9:16 captioned clips in minutes with the full picture kept cleanly on screen or tracking the speaker.",
      "Drop in your church event flyer and Mindra reads dates, times and venues to build countdown posts automatically.",
      "Set your church's tone, scripture style and regular service times once in Brand Profile so every post sounds like you.",
    ],
    featuresHeading: "Built for how church media teams actually work",
    featuresSubheading: "From Sunday's sermon to Friday's programme reminder — one simple workspace any volunteer can learn in minutes.",
    features: [
      {
        icon: Clapperboard,
        title: "Sermon-to-clips with captions",
        text: "Mindra spots impactful moments in your sermon, lets you trim down to the exact word, and renders vertical clips with readable captions.",
      },
      {
        icon: Images,
        title: "Event flyer countdowns",
        text: "Upload your church programme flyer and Mindra reads the date, venue and theme — then drafts countdown posts for a week before, 3 days out, the day before and the morning of.",
      },
      {
        icon: MessageCircle,
        title: "WhatsApp Channel & group recaps",
        text: "Get concise devotionals, takeaway summaries and clips formatted specifically for WhatsApp broadcasts and church fellowships.",
      },
      {
        icon: Quote,
        title: "Sermon quote cards & carousels",
        text: "Turn key lines from the message into clean branded graphics using your church colours and logo — no design software needed.",
      },
      {
        icon: ShieldCheck,
        title: "Approval before anything goes out",
        text: "Pastors and media leads review every caption and clip first. Nothing publishes until someone explicitly schedules or approves it.",
      },
      {
        icon: Send,
        title: "Auto-posting & one-tap reminders",
        text: "Publish automatically to YouTube, TikTok and LinkedIn, and get phone reminders to share to Facebook, Instagram and WhatsApp in one tap.",
      },
    ],
    workflowHeading: "Sunday's message planned before Monday morning",
    workflowSubheading: "Three straightforward steps your media volunteers can repeat every week.",
    steps: [
      {
        number: "01",
        title: "Upload your sermon or flyer",
        text: "Drop in Sunday's video, audio recording, pasted notes or upcoming programme flyer — up to 2 GB per upload.",
      },
      {
        number: "02",
        title: "Review clips, graphics & captions",
        text: "Pick the best sermon clips, adjust any wording in your church's brand voice, and generate quote cards or countdowns.",
      },
      {
        number: "03",
        title: "Schedule the week in one Planner",
        text: "Place each post across Monday to Saturday. Mindra posts automatically to connected channels and reminds your team for the rest.",
      },
    ],
    recommendedPlanId: "pro",
    recommendedPlanReason:
      "Covers 4 Sunday services plus mid-week programmes every month (10 hours of recordings, 35 clips, 150 AI posts and 60 flyer/photo projects).",
    faqs: [
      {
        q: "Can our church media volunteers use Mindra without editing skills?",
        a: "Yes. Mindra handles transcription, clip finding, caption burn-in and branded graphics automatically. Volunteers only review, trim if needed, and schedule.",
      },
      {
        q: "What if we only record audio of our sermons?",
        a: "Audio works great. Upload MP3, WAV, M4A or AAC recordings and Mindra produces the full transcript, sermon summary, quotes, devotionals, WhatsApp recaps and social posts for every platform.",
      },
      {
        q: "How do church flyer countdowns work?",
        a: "Upload your programme flyer under New Project → Flyer. Mindra reads the text and event date on the flyer, lets you verify or edit it, and schedules countdown posts (7 days, 3 days, 1 day before, and on the day) straight onto your Planner.",
      },
      {
        q: "Will Mindra ever post something our pastor hasn't approved?",
        a: "Never. Every post starts as a draft you can read and edit. Nothing goes out unless someone on your team explicitly schedules it or clicks Post now.",
      },
      {
        q: "Can our church pay in Naira from Nigeria?",
        a: "Yes. All plans are priced in Naira for Nigeria and paid through Paystack via Naira card, bank transfer or USSD, with no dollar card required.",
      },
    ],
  },

  businesses: {
    slug: "businesses",
    path: "/businesses",
    file: "businesses.html",
    label: "Small & medium businesses",
    navLabel: "For businesses",
    icon: Briefcase,
    seoTitle: "AI Social Media Content & Scheduling for Businesses",
    seoDescription:
      "Turn product videos, photos and promo flyers into ready-to-publish posts, clips, price-list graphics and WhatsApp broadcasts in your brand voice with Mindra.",
    badge: "Mindra for Small & Medium Businesses",
    headline: "Stay visible online",
    headlineMuted: "without hiring a media team.",
    lead: "You already take product photos, film quick demos and design promo flyers. Mindra turns what's already on your phone into a consistent week of posts, short videos, price-list graphics and WhatsApp broadcasts that bring in customers.",
    whatsappPrompt: "Hi Mindra, I run a business and want to see how Mindra can help with our social media content.",
    example: {
      eyebrow: "One product drop in Mindra",
      inputTitle: "3-minute product demo + 6 product photos",
      inputMeta: "Shot on a phone · Brand profile saved once",
      outputs: [
        "Captions for Instagram, Facebook, TikTok & LinkedIn with exact prices",
        "Short vertical product demo clips with clear captions",
        "Branded price-list, offer and before/after graphics",
        "WhatsApp Status & broadcast copy ready to copy and send",
        "A full week of promo posts placed on your Planner",
      ],
      footerNote: "Uses your real prices & offers · Never invents discounts",
    },
    beforeTitle: "Why consistent marketing feels impossible when you're running a business",
    beforeItems: [
      "Good product photos and phone videos sit in your gallery because writing captions takes too much time.",
      "Paying separately for Canva, CapCut, a scheduler and a freelance writer drains monthly profit.",
      "Generic AI tools sound robotic and get your prices, delivery details and WhatsApp ordering info wrong.",
      "You post heavily for three days during a launch, then go quiet for two weeks when orders get busy.",
    ],
    afterTitle: "How growing businesses run marketing on Mindra",
    afterItems: [
      "Enter your website, bio or price list once — Mindra fills your Brand Profile so every post uses your real products and prices.",
      "Upload product photos, a phone video or a sale flyer and get platform-ready captions and visuals in minutes.",
      "Generate branded price lists, product spotlights, opening-hours cards and promo carousels without a designer.",
      "Plan a whole week or month on your Content Calendar so your brand stays active even during your busiest days.",
    ],
    featuresHeading: "Everything a lean business needs to sell on social media",
    featuresSubheading: "Replace three or four separate subscriptions with one workspace priced for Nigerian and global SMEs.",
    features: [
      {
        icon: Palette,
        title: "Brand profile with your real prices",
        text: "Save your products, services, prices, location and WhatsApp link once. Mindra writes every post accurately without making up offers.",
      },
      {
        icon: Images,
        title: "Product photo & flyer posts",
        text: "Upload up to 20 product photos or a promo flyer and get tailored captions for Instagram, Facebook, WhatsApp, TikTok, X and LinkedIn.",
      },
      {
        icon: Layers,
        title: "Branded graphics & price lists",
        text: "Create offer cards, price lists, product spotlights, testimonials, opening hours and before/after slides in your brand colours.",
      },
      {
        icon: Clapperboard,
        title: "Short videos & product clips",
        text: "Turn phone product videos into captioned vertical clips, or combine product photos with music in Motion Studio.",
      },
      {
        icon: CalendarDays,
        title: "AI Content Calendar & Assistant",
        text: "Ask Mindra's assistant to plan next week's promo posts, approve the schedule, and keep your marketing steady every month.",
      },
      {
        icon: MessageCircle,
        title: "Built for WhatsApp & click tracking",
        text: "Write ready-to-send WhatsApp broadcasts and track exactly how many customers tap your website or WhatsApp order links.",
      },
    ],
    workflowHeading: "From phone gallery to a week of sales posts",
    workflowSubheading: "Spend 20 minutes on Monday and let your Planner carry the rest of the week.",
    steps: [
      {
        number: "01",
        title: "Set up your brand in 2 minutes",
        text: "Paste your Instagram bio, price list or website link and let Mindra pre-fill your products, audience and tone.",
      },
      {
        number: "02",
        title: "Drop in photos, videos or flyers",
        text: "Mindra drafts platform-specific captions, captioned clips and branded promo graphics tailored to your customers.",
      },
      {
        number: "03",
        title: "Approve & stay consistent all month",
        text: "Schedule onto your Planner. Mindra posts automatically to YouTube, TikTok and LinkedIn and reminds you to share on Instagram, Facebook and WhatsApp.",
      },
    ],
    recommendedPlanId: "pro",
    recommendedPlanReason:
      "Gives active businesses 150 AI posts, 60 photo/flyer/graphic projects, 35 clips, 60 AI images and up to 10 connected accounts every month.",
    faqs: [
      {
        q: "How does Mindra know my actual prices and products?",
        a: "You list your offerings, prices and ordering details in your Brand Profile (or paste your bio/website to fill it automatically). Mindra's writer and assistant are instructed to use those exact facts and never invent prices or discounts.",
      },
      {
        q: "Can I use Mindra if I only have product photos and no videos?",
        a: "Yes. Most small businesses start with product photos, flyers and text promos. Mindra writes captions from your photos, draws branded graphics/carousels, and can even turn your photos into short Motion Studio videos.",
      },
      {
        q: "How is Mindra cheaper than hiring a social media manager or paying for multiple apps?",
        a: "Instead of paying separately for Canva, CapCut, Buffer and copywriting tools, paid plans start at ₦15,000/month (Creator) or ₦35,000/month (Pro) — less than ₦250 per finished post.",
      },
      {
        q: "Can I track whether my social posts actually bring WhatsApp clicks?",
        a: "Yes. Turn on click tracking in the post editor to create short Mindra links and see exactly which posts and platforms drive clicks to your store or WhatsApp chat.",
      },
      {
        q: "How do I pay from Nigeria?",
        a: "Pay securely in Naira via Paystack using your Naira debit card, bank transfer or USSD. You can start free with starter credits first — no card required.",
      },
    ],
  },

  creators: {
    slug: "creators",
    path: "/creators",
    file: "creators.html",
    label: "Creators & educators",
    navLabel: "For creators",
    icon: Mic,
    seoTitle: "AI Video Clips, Captions & Content Repurposing for Creators",
    seoDescription:
      "Turn long-form YouTube videos, podcasts, interviews and classes into captioned vertical clips, newsletters, blog posts and multi-platform social content with Mindra.",
    badge: "Mindra for Creators & Educators",
    headline: "Record once.",
    headlineMuted: "Publish everywhere all week.",
    lead: "You already put the real work into your YouTube video, podcast episode, coaching call or class. Mindra turns that single recording into captioned Shorts and TikToks, LinkedIn posts, newsletters and blog articles in your voice.",
    whatsappPrompt: "Hi Mindra, I'm a creator/educator and want to learn how Mindra turns long videos into clips and posts.",
    example: {
      eyebrow: "One 45-minute episode in Mindra",
      inputTitle: "YouTube episode or podcast recording",
      inputMeta: "Uploaded once · Transcribed with exact word timings",
      outputs: [
        "6+ vertical 9:16 captioned clips for Shorts, Reels & TikTok",
        "Timestamped transcript, key takeaways & quotable hooks",
        "LinkedIn posts, X threads & Instagram carousel copy",
        "Full email newsletter recap & SEO-ready blog draft",
        "Scheduled directly to YouTube, TikTok & LinkedIn",
      ],
      footerNote: "Sounds like your real voice · Trim clips down to the exact word",
    },
    beforeTitle: "Why great creators burn out on distribution",
    beforeItems: [
      "Finishing a 30-minute video or podcast already takes all week — cutting 6 clips after that feels like a second job.",
      "Rewriting the same ideas separately for YouTube, TikTok, LinkedIn, X and your newsletter eats up hours.",
      "Paying $29 for a clipper, $20 for an AI writer and $18 for a scheduler adds up fast in dollars.",
      "Great lessons get buried after launch day instead of compounding reach across short-form and written channels.",
    ],
    afterTitle: "How creators multiply every recording with Mindra",
    afterItems: [
      "Upload your video or audio once — Mindra timestamps every word and surfaces the highest-retention clip moments.",
      "Trim clip start and end points directly on the spoken words, reduce background noise, and burn in clean captions.",
      "Turn the same recording into platform-native LinkedIn posts, X threads, Instagram captions, newsletters and blog articles.",
      "Publish directly to YouTube, TikTok and LinkedIn from one Planner and see which YouTube posts and links perform best.",
    ],
    featuresHeading: "Built to turn long-form expertise into daily reach",
    featuresSubheading: "Keep your focus on filming and teaching while Mindra handles the repurposing heavy lifting.",
    features: [
      {
        icon: Clapperboard,
        title: "Word-accurate clip trimming",
        text: "Mindra finds highlight moments automatically, and lets you adjust clip boundaries word-by-word with clean or bold captions.",
      },
      {
        icon: RectangleVertical,
        title: "Vertical 9:16 reframing",
        text: "Convert landscape videos into clean 9:16 vertical format — keeping the full frame sharp or following the speaker.",
      },
      {
        icon: FileText,
        title: "Platform-native copy in your voice",
        text: "Train your Brand Profile with sample posts so LinkedIn posts, X threads and captions match how you actually talk.",
      },
      {
        icon: Mail,
        title: "Newsletter & blog drafts included",
        text: "Turn every episode or workshop into a structured email newsletter and blog article without starting from a blank page.",
      },
      {
        icon: SlidersHorizontal,
        title: "Motion Studio & audio cleanup",
        text: "Clean background noise on recordings, build quick video edits with music and overlays in Motion Studio, and export ready to post.",
      },
      {
        icon: Send,
        title: "Direct publishing & YouTube insights",
        text: "Auto-publish to YouTube, TikTok and LinkedIn, read your YouTube comments and post views, and plan next month from what worked.",
      },
    ],
    workflowHeading: "From one recording to 15+ pieces of content",
    workflowSubheading: "Keep creating deep work without disappearing from short-form feeds.",
    steps: [
      {
        number: "01",
        title: "Upload your episode or talk",
        text: "Drop in a video, audio file or existing SRT/transcript. Mindra transcribes and analyzes the key hooks and takeaways.",
      },
      {
        number: "02",
        title: "Render clips & refine posts",
        text: "Pick your favourite clips, customize caption styles, and review drafted posts for Shorts, TikTok, LinkedIn, X and email.",
      },
      {
        number: "03",
        title: "Schedule across the whole week",
        text: "Spread clips and posts across your Planner so one filming session keeps every channel active all week.",
      },
    ],
    recommendedPlanId: "creator",
    recommendedPlanReason:
      "Built for solo creators and educators — 3 hours of recordings, 10 rendered clips, 45 AI posts and 15 graphics/photo projects every month.",
    faqs: [
      {
        q: "Can I keep the full landscape video visible in my vertical clips?",
        a: "Yes. Mindra defaults to keeping your whole landscape picture crisp across a blurred vertical background (great for slides, tutorials and wide shots), or you can switch any clip to speaker-follow framing.",
      },
      {
        q: "Do paid clips have a Mindra watermark?",
        a: "No. Only Free starter clips carry a small 'Made with Mindra' mark. All paid plans (Creator, Pro and Organisation) render completely watermark-free.",
      },
      {
        q: "Can I clean up noisy audio from a room or phone mic?",
        a: "Yes. Mindra includes built-in background noise reduction on clips and vertical videos so spoken tutorials and interviews sound cleaner.",
      },
      {
        q: "Can I upload a transcript I already have instead of a video?",
        a: "Yes. Paste plain text or upload SRT/WebVTT subtitle files to generate social posts, newsletters, blogs and graphics without uploading a large video file.",
      },
      {
        q: "Can Mindra post directly to my YouTube channel?",
        a: "Yes. Connect your YouTube channel in Settings to schedule and publish both YouTube Shorts and full videos, plus track views, likes and comments inside Mindra.",
      },
    ],
  },

  agencies: {
    slug: "agencies",
    path: "/agencies",
    file: "agencies.html",
    label: "Agencies & organisations",
    navLabel: "For agencies",
    icon: Building2,
    seoTitle: "AI Content Calendar, Clips & Social Publishing for Agencies",
    seoDescription:
      "Plan monthly content calendars, draft post briefs, cut captioned clips, generate branded graphics and schedule posts across platforms from one workspace with Mindra.",
    badge: "Mindra for Agencies & Organisations",
    headline: "Plan, produce and publish",
    headlineMuted: "campaigns in one place.",
    lead: "Stop stitching together spreadsheets, Google Docs, Canva links and three scheduling tools. Mindra gives communications teams and marketing agencies one structured pipeline from monthly strategy and briefs to approved posts, graphics and clips.",
    whatsappPrompt: "Hi Mindra, I run an agency / communications team and would like to discuss using Mindra for our campaigns.",
    example: {
      eyebrow: "One monthly campaign in Mindra",
      inputTitle: "Monthly content calendar + client assets & recordings",
      inputMeta: "Structured approval from calendar → briefs → finished posts",
      outputs: [
        "AI-drafted monthly content calendar mapped to brand pillars",
        "Detailed post briefs with hooks, talking points & visual direction",
        "Finished copy, branded carousels & captioned short videos",
        "Full Activity Log of scheduled, approved & published posts",
        "Link click tracking & YouTube performance reporting",
      ],
      footerNote: "Structured approval gates · Dedicated onboarding available",
    },
    beforeTitle: "Where agency & comms teams lose billable hours",
    beforeItems: [
      "Content calendars live in spreadsheets, briefs in docs, visuals in Canva and schedules in another tool.",
      "Writing 40+ platform-specific captions and briefs every month eats junior and senior strategist time.",
      "Unapproved edits slip through when posts bounce between WhatsApp chats and email threads.",
      "Tool costs multiply per seat and per channel in USD, squeezing margins on local retainers.",
    ],
    afterTitle: "How teams run structured production in Mindra",
    afterItems: [
      "Draft an entire month's Content Calendar from the brand profile and campaign goals, then approve it step by step.",
      "Turn every approved calendar slot into a structured brief, then produce copy, graphics and videos in Content Studio.",
      "Hold every post at an explicit approval gate — editing an approved post automatically returns it for review.",
      "Manage up to 20 connected accounts on the Organisation plan at a predictable flat monthly rate in Naira or USD.",
    ],
    featuresHeading: "A disciplined workflow from strategy to published post",
    featuresSubheading: "Built for marketing agencies, communications departments and high-output organisations.",
    features: [
      {
        icon: CalendarDays,
        title: "Structured AI Content Calendars",
        text: "Generate versioned monthly calendars mapped to content pillars, then revise drafts with Mindra's assistant before approving.",
      },
      {
        icon: FileText,
        title: "Briefs before production",
        text: "Every approved calendar item gets a clear brief — objective, audience, hook, talking points, script outline and visual direction.",
      },
      {
        icon: Layers,
        title: "Content Studio & branded templates",
        text: "Produce multi-slide carousels, quote cards, announcements, price lists and Motion Studio videos straight from each approved brief.",
      },
      {
        icon: CheckCircle2,
        title: "Strict approval controls",
        text: "Calendar posts are held until approved. Changing an approved post's text or media automatically sends it back for sign-off.",
      },
      {
        icon: Clock,
        title: "Full Activity Log & audit trail",
        text: "Track every post approved, scheduled, published, missed or updated across the workspace in one searchable timeline.",
      },
      {
        icon: Users,
        title: "Built to scale with your team",
        text: "Organisation plan includes 400 AI posts, 80 clips, 150 graphic/photo projects, 25 recording hours and 20 connected accounts — with multi-brand agency features on the roadmap.",
      },
    ],
    workflowHeading: "Strategy, briefs, production and publishing — connected",
    workflowSubheading: "No more copy-pasting between five tabs to get a month's content out the door.",
    steps: [
      {
        number: "01",
        title: "Approve the monthly calendar",
        text: "Set dates, platforms and pillars — or import an existing CSV/Excel plan — and lock in what goes out and when.",
      },
      {
        number: "02",
        title: "Generate briefs, posts & media",
        text: "Produce platform copy, branded graphics and short videos in Content Studio and Motion Studio using the brand's rules.",
      },
      {
        number: "03",
        title: "Sign off, publish & measure",
        text: "Approve final posts onto the Planner, publish automatically where connected, and review link clicks and post analytics.",
      },
    ],
    recommendedPlanId: "teams",
    recommendedPlanReason:
      "Designed for high-volume teams — 400 AI posts, 80 video clips, 150 graphic/photo projects, 150 AI images, 25 recording hours and up to 20 connected accounts.",
    faqs: [
      {
        q: "Can we import a client's existing Excel or CSV content calendar?",
        a: "Yes. Upload an .xlsx spreadsheet, CSV, text file or even a screenshot of a content plan under Content Calendar → Bring your own plan, and Mindra turns each row into posts ready to write and approve.",
      },
      {
        q: "How many connected social accounts can we manage on one plan?",
        a: "The Organisation plan supports up to 20 connected accounts (up to 5 per platform), with Pro supporting up to 10 accounts (2 per platform).",
      },
      {
        q: "Are team roles and multi-brand workspaces available?",
        a: "Inviting teammates with separate roles and dedicated multi-brand agency plans are active items on our roadmap. Reach out on WhatsApp for priority agency onboarding.",
      },
      {
        q: "Can we prevent unfinished posts from accidentally going live?",
        a: "Yes. Posts created from a Content Calendar are held until explicitly approved, and any edit to an approved post's wording or media resets its approval so nothing unreviewed goes out.",
      },
      {
        q: "Do you offer onboarding or custom agency support in Nigeria?",
        a: "Yes. Message our Abuja team directly on WhatsApp and we'll walk your team through setting up brand profiles, calendars and connected accounts.",
      },
    ],
  },
};

export const SOLUTION_LIST: SolutionContent[] = [
  SOLUTIONS.churches,
  SOLUTIONS.businesses,
  SOLUTIONS.creators,
  SOLUTIONS.agencies,
];
