import { useRef, useState } from "react";
import { Clapperboard, CloudUpload, Play, Send } from "lucide-react";
import { Link, useLocation } from "react-router";
import Reveal from "./Reveal";
import SectionLabel from "./SectionLabel";
import { useCtaLinks } from "./useCtaLinks";

/**
 * Product demo video embedded on the landing page.
 *
 * Drop the compressed recording into `public/demo/mindra-demo.mp4` (and an optional poster image at
 * `public/demo/mindra-demo-poster.jpg`), then set `src: "/demo/mindra-demo.mp4"`. While `src` is empty, the section
 * stays hidden for visitors so the live page never shows an empty player; open `/?demo=preview` to preview the layout.
 */
export const DEMO_VIDEO = {
  src: "/demo/mindra-demo.mp4",
  poster: "/demo/mindra-demo-poster.jpg",
  duration: "4:28",
  title: "See Mindra in action, start to finish.",
  subtitle: "Watch the real workflow — from uploading media and auto-filling your brand profile to writing, editing and scheduling posts in minutes.",
};

export const hasDemoVideo = Boolean(DEMO_VIDEO.src);

/** Compact browser-framed demo video player for the hero's side-by-side layout. */
export function HeroDemoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  if (!DEMO_VIDEO.src) return null;

  const startPlayback = () => {
    setStarted(true);
    void videoRef.current?.play();
  };

  return (
    <div id="demo" className="relative scroll-mt-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(91,77,224,0.24),transparent_70%)]"
      />
      <div className="overflow-hidden rounded-2xl bg-[#09090C] ring-1 ring-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        <div className="relative aspect-video w-full bg-[#09090C]">
          <video
            ref={videoRef}
            src={DEMO_VIDEO.src}
            poster={DEMO_VIDEO.poster || undefined}
            controls={started}
            playsInline
            preload="metadata"
            onPlay={() => setStarted(true)}
            className="size-full object-contain"
          />
          {!started && (
            <button
              type="button"
              onClick={startPlayback}
              aria-label="Play product demo video"
              className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/35 transition-colors duration-200 hover:bg-black/25 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
            >
              <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl transition-transform duration-200 ease-out group-hover:scale-105 sm:size-[72px]">
                <Play aria-hidden="true" className="size-7 translate-x-0.5 fill-current" />
              </span>
              <span className="rounded-full bg-black/75 px-4 py-1.5 text-sm font-medium text-white ring-1 ring-white/15">
                Watch demo{DEMO_VIDEO.duration ? ` · ${DEMO_VIDEO.duration}` : ""}
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-4 px-1 text-xs font-medium text-white/45">
        <span>Upload media · Brand voice &amp; AI posts · Schedule &amp; publish</span>
        {DEMO_VIDEO.duration && <span className="shrink-0 tabular-nums">{DEMO_VIDEO.duration}</span>}
      </div>
    </div>
  );
}

const highlights = [
  {
    step: "01",
    icon: CloudUpload,
    title: "Upload what you already have",
    text: "Start from a video, audio recording, photos or an event flyer.",
  },
  {
    step: "02",
    icon: Clapperboard,
    title: "Clips, graphics and posts in your voice",
    text: "Mindra finds highlights, cuts captioned clips and drafts posts for each platform.",
  },
  {
    step: "03",
    icon: Send,
    title: "Approve, schedule and publish",
    text: "Posts automatically to YouTube, TikTok and LinkedIn, or reminds you to share in one tap.",
  },
];

export default function DemoVideo() {
  const { search } = useLocation();
  const { signedIn, startTo } = useCtaLinks();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const preview = new URLSearchParams(search).get("demo") === "preview";

  if (!DEMO_VIDEO.src && !preview) return null;

  const startPlayback = () => {
    setStarted(true);
    void videoRef.current?.play();
  };

  return (
    <section id="demo" className="scroll-mt-16 bg-black px-6 pt-20 pb-8 lg:pt-28 lg:pb-12">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-3xl text-center">
          <SectionLabel icon={Play} dark>
            Product demo
          </SectionLabel>
          <h2 className="mt-6 text-4xl leading-[1.05] font-medium text-balance text-white md:text-5xl">
            {DEMO_VIDEO.title}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-white/55">
            {DEMO_VIDEO.subtitle}
          </p>
        </Reveal>

        <Reveal delay={100} className="mt-12">
          <div className="overflow-hidden rounded-[1.75rem] bg-[#121216] ring-1 ring-white/12 shadow-2xl">
            {/* Browser chrome framing the real product recording */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
              <div aria-hidden="true" className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-white/15" />
                <span className="size-2.5 rounded-full bg-white/15" />
                <span className="size-2.5 rounded-full bg-white/15" />
              </div>
              <span className="rounded-md bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/55">
                mindra.online
              </span>
              <span className="text-xs font-medium text-white/40 tabular-nums">
                {DEMO_VIDEO.duration || "Live walkthrough"}
              </span>
            </div>

            <div className="relative aspect-video w-full bg-[#09090C]">
              {DEMO_VIDEO.src ? (
                <>
                  <video
                    ref={videoRef}
                    src={DEMO_VIDEO.src}
                    poster={DEMO_VIDEO.poster || undefined}
                    controls={started}
                    playsInline
                    preload="metadata"
                    onPlay={() => setStarted(true)}
                    className="size-full object-contain"
                  />
                  {!started && (
                    <button
                      type="button"
                      onClick={startPlayback}
                      aria-label="Play product demo video"
                      className="group absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/45 transition-colors duration-200 hover:bg-black/35 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
                    >
                      <span className="grid size-20 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl transition-transform duration-200 ease-out group-hover:scale-105">
                        <Play aria-hidden="true" className="size-8 translate-x-0.5 fill-current" />
                      </span>
                      <span className="rounded-full bg-black/70 px-4 py-1.5 text-sm font-medium text-white ring-1 ring-white/15">
                        Watch demo{DEMO_VIDEO.duration ? ` · ${DEMO_VIDEO.duration}` : ""}
                      </span>
                    </button>
                  )}
                </>
              ) : (
                <div className="flex size-full flex-col items-center justify-center gap-3 px-6 text-center">
                  <span className="grid size-16 place-items-center rounded-full bg-primary/20 text-[#C9C1FF] ring-1 ring-primary/40">
                    <Play aria-hidden="true" className="size-7 translate-x-0.5" />
                  </span>
                  <p className="text-base font-medium text-white">Demo video slot ready</p>
                  <p className="max-w-md text-sm text-pretty text-white/55">
                    Add your recording to <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-white/85">public/demo/mindra-demo.mp4</code> and set{" "}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-white/85">DEMO_VIDEO.src</code> to publish it here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {highlights.map((item, i) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.step} delay={140 + i * 70}>
                <div className="h-full rounded-2xl bg-[#121216] p-5 ring-1 ring-white/10">
                  <div className="flex items-center justify-between">
                    <span className="grid size-9 place-items-center rounded-xl bg-white/[0.06] text-[#B4A9FF] ring-1 ring-white/10">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span className="text-xs font-medium text-white/35 tabular-nums">{item.step}</span>
                  </div>
                  <h3 className="mt-4 text-[15px] font-semibold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-pretty text-white/55">{item.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={260} className="mt-8 text-center">
          <Link
            to={startTo}
            className="inline-flex items-center rounded-full bg-card px-7 py-3 text-sm font-semibold text-black transition-colors hover:bg-card/85"
          >
            {signedIn ? "Open your workspace" : "Try it free with your own content"}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
