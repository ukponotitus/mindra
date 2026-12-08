import type { ReactNode } from "react";
import { Mail, Newspaper } from "lucide-react";
import Reveal from "./Reveal";

interface Channel {
  name: string;
  icon: ReactNode;
}

const iconClass = "size-[18px] shrink-0 text-[#B4A9FF]";

const channels: Channel[] = [
  {
    name: "YouTube",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={iconClass}>
        <path d="M21.8 8.001a2.75 2.75 0 0 0-1.94-1.94C18.15 5.6 12 5.6 12 5.6s-6.15 0-7.86.46A2.75 2.75 0 0 0 2.2 8a28.7 28.7 0 0 0-.45 4 28.7 28.7 0 0 0 .45 4 2.75 2.75 0 0 0 1.94 1.94c1.71.46 7.86.46 7.86.46s6.15 0 7.86-.46A2.75 2.75 0 0 0 21.8 16a28.7 28.7 0 0 0 .45-4 28.7 28.7 0 0 0-.45-3.999ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={iconClass}>
        <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.6-2.59 2.59 2.59 0 0 1 2.6-2.59c.27 0 .52.04.76.12V9.68a5.7 5.7 0 0 0-.76-.05A5.68 5.68 0 0 0 4.18 15.3 5.68 5.68 0 0 0 9.86 21a5.68 5.68 0 0 0 5.68-5.68V9.01a7.35 7.35 0 0 0 4.28 1.38V7.3a4.28 4.28 0 0 1-3.22-1.48Z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={iconClass}>
        <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.34 18.34H5.67V10.1h2.67v8.24ZM7 8.95a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1Zm11.34 9.39h-2.67v-4.01c0-.96-.02-2.19-1.33-2.19-1.34 0-1.54 1.04-1.54 2.12v4.08h-2.67V10.1h2.56v1.12h.04a2.81 2.81 0 0 1 2.53-1.39c2.7 0 3.2 1.78 3.2 4.09v4.42Z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={iconClass}>
        <rect width="18" height="18" x="3" y="3" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={iconClass}>
        <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z" />
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={iconClass}>
        <path d="M12.04 2a9.94 9.94 0 0 0-8.6 14.9L2 22l5.26-1.38A9.94 9.94 0 1 0 12.04 2Zm5.8 14.08c-.24.69-1.42 1.32-1.97 1.4-.52.08-1.18.11-1.9-.12a17.6 17.6 0 0 1-1.72-.64c-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38h.58c.19 0 .44-.07.69.53.24.6.84 2.05.91 2.2.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.41-.25.69-.15.28.1 1.77.84 2.08.99.3.15.5.22.58.35.07.13.07.75-.17 1.44Z" />
      </svg>
    ),
  },
  {
    name: "X",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={iconClass}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
      </svg>
    ),
  },
  {
    name: "Newsletters",
    icon: <Mail aria-hidden="true" className={iconClass} />,
  },
  {
    name: "Blogs",
    icon: <Newspaper aria-hidden="true" className={iconClass} />,
  },
];

export default function PlatformMarquee() {
  return (
    <section aria-labelledby="channels-heading" className="relative border-y border-white/10 bg-black px-6 py-16 lg:py-20">
      <Reveal className="mx-auto max-w-5xl text-center">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#B4A9FF] uppercase">Your channels</p>
        <h2 id="channels-heading" className="mt-3 text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">
          Create for every platform your audience uses.
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-pretty text-white/55">
          Write, schedule and publish from one workspace — automatic posting to YouTube, TikTok and LinkedIn, plus one-tap sharing for Facebook,
          Instagram and WhatsApp.
        </p>

        <ul className="mx-auto mt-9 flex max-w-4xl flex-wrap items-center justify-center gap-3">
          {channels.map((channel) => (
            <li
              key={channel.name}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#121216] px-4 py-3 text-[15px] font-medium text-white/90 transition-colors hover:border-white/20 hover:bg-[#17171D]"
            >
              {channel.icon}
              <span>{channel.name}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
