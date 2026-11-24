import { useState } from "react";
import { ExternalLink, LoaderCircle, Sparkles } from "lucide-react";
import { Link } from "react-router";
import { buttonStyles } from "../ui/button";
import { ApiError } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { useAutomationResults, useFindTopics, type PostNumbers, type VideoResult } from "../../lib/automations";
import { ErrorNote } from "./parts";
import TopicIdeas from "./TopicIdeas";

const PLATFORM_NAMES = { youtube: "YouTube", tiktok: "TikTok" } as const;

function count(value: number | null, noun: string) {
  return value === null ? `– ${noun}` : `${value.toLocaleString()} ${value === 1 ? noun.replace(/s$/, "") : noun}`;
}

/** One platform's numbers for a video, as Mindra last read them there: never added to another platform's (YouTube's
 * numbers stay as YouTube gives them). */
function Numbers({ post }: { post: PostNumbers }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-muted-foreground tabular-nums">
      <span className="font-medium text-foreground">{PLATFORM_NAMES[post.platform]}</span>
      <span>{count(post.views, "views")}</span>
      <span>{count(post.likes, "likes")}</span>
      <span>{count(post.comments, "comments")}</span>
      {post.url && (
        <a href={post.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
          Watch
          <ExternalLink aria-hidden="true" className="size-3.5" />
          <span className="sr-only"> on {PLATFORM_NAMES[post.platform]} (opens in a new tab)</span>
        </a>
      )}
    </p>
  );
}

function Row({ automationId, video }: { automationId: string; video: VideoResult }) {
  const find = useFindTopics(automationId);
  const [open, setOpen] = useState(false);
  return (
    <li className="space-y-2 py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <Link to={`/automations/runs/${video.run}`} className="font-medium text-foreground hover:underline">
            {video.title}
          </Link>
          <p className="text-xs text-muted-foreground">Out {formatDate(video.posted_at)}</p>
        </div>
        <button
          type="button"
          disabled={find.isPending}
          onClick={() => find.mutate(video.run, { onSuccess: () => setOpen(true) })}
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          {find.isPending ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Sparkles aria-hidden="true" className="size-4" />}
          More like this
        </button>
      </div>
      {video.posts.map((post) => (
        <Numbers key={post.platform} post={post} />
      ))}
      {find.error && <ErrorNote>{find.error instanceof ApiError ? find.error.message : "Mindra couldn't find ideas. Try again."}</ErrorNote>}
      {open && find.data && <TopicIdeas automationId={automationId} found={find.data} onClose={() => setOpen(false)} />}
    </li>
  );
}

/** Step 9: each video that went out, with its numbers on each platform as Mindra last read them, and More like this,
 * which adds topics following on from the one that did well. `limit` shows only the newest, with a link to the rest. */
export default function VideoResults({ automationId, limit }: { automationId: string; limit?: number }) {
  const results = useAutomationResults(automationId);
  if (results.isPending) return <div aria-busy="true" className="h-20 animate-pulse rounded-lg bg-secondary" />;
  if (results.isError) return <ErrorNote>{results.error.message}</ErrorNote>;
  const videos = results.data.videos;
  if (!videos.length) {
    return (
      <p className="text-sm text-pretty text-muted-foreground">
        Once videos are out, each one&apos;s views, likes and comments show here. Mindra reads them from YouTube and TikTok
        about an hour after posting, then every so often. Use More like this on the ones that do best.
      </p>
    );
  }
  const shown = limit ? videos.slice(0, limit) : videos;
  return (
    <div>
      <ul className="divide-y divide-border">
        {shown.map((video) => (
          <Row key={video.run} automationId={automationId} video={video} />
        ))}
      </ul>
      {limit && videos.length > limit && (
        <Link to={`/automations/${automationId}#results`} className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
          See all {videos.length} videos
        </Link>
      )}
    </div>
  );
}
