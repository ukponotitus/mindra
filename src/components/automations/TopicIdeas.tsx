import { useState } from "react";
import { ExternalLink, LoaderCircle, Plus } from "lucide-react";
import { buttonStyles } from "../ui/button";
import { ApiError } from "../../lib/api";
import { useAddTopics, type FoundTopics } from "../../lib/automations";
import { ErrorNote } from "./parts";

/** Ideas from Find topics or More like this, to tick and add to the list (nothing is added until then), with where
 * they come from: the niche's most watched videos on YouTube, or Mindra's AI. */
export default function TopicIdeas({ automationId, found, onClose }: { automationId: string; found: FoundTopics; onClose: () => void }) {
  const add = useAddTopics(automationId);
  const [chosen, setChosen] = useState<string[]>(found.topics.map((idea) => idea.topic));
  const toggle = (topic: string) => setChosen((current) => (current.includes(topic) ? current.filter((item) => item !== topic) : [...current, topic]));
  return (
    <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
      <div>
        <p className="text-sm font-semibold text-foreground">{found.like ? `More like “${found.like}”` : "Topic ideas"}</p>
        <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
          {found.like
            ? "Following on from that video. Tick the ones you want."
            : found.from_youtube
              ? "Based on the most watched videos in your niche on YouTube this year. Tick the ones you want."
              : "These ideas come from Mindra's AI, from what people in your niche usually look for. Tick the ones you want."}
        </p>
        {found.note && <p className="mt-1 text-sm text-pretty text-amber-800">{found.note}</p>}
      </div>
      {found.topics.length ? (
        <ul className="space-y-1.5">
          {found.topics.map((idea) => (
            <li key={idea.topic}>
              <label className="flex items-start gap-2.5 rounded-lg bg-card px-3 py-2">
                <input type="checkbox" checked={chosen.includes(idea.topic)} onChange={() => toggle(idea.topic)} className="mt-0.5 size-4 shrink-0 accent-primary" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">{idea.topic}</span>
                  {idea.why && <span className="block text-xs text-pretty text-muted-foreground">{idea.why}</span>}
                </span>
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No new ideas this time: the ones found were already on your list. Try again, or add your own.</p>
      )}
      {found.popular.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer font-medium text-foreground">Most watched in your niche this year</summary>
          <ul className="mt-2 space-y-1">
            {found.popular.map((video) => (
              <li key={video.url} className="flex items-center gap-2 text-muted-foreground">
                <a href={video.url} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1 hover:text-foreground hover:underline">
                  <span className="truncate">{video.title}</span>
                  <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
                  <span className="sr-only"> (opens YouTube)</span>
                </a>
                {video.views !== null && <span className="shrink-0 tabular-nums">{video.views.toLocaleString()} views</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
      {add.error && <ErrorNote>{add.error instanceof ApiError ? add.error.message : "Mindra couldn't add them. Try again."}</ErrorNote>}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!chosen.length || add.isPending}
          onClick={() => add.mutate({ topics: chosen }, { onSuccess: onClose })}
          className={buttonStyles({ size: "sm" })}
        >
          {add.isPending ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Plus aria-hidden="true" className="size-4" />}
          Add {chosen.length || ""} to the list
        </button>
        <button type="button" onClick={onClose} className={buttonStyles({ variant: "ghost", size: "sm" })}>
          Close
        </button>
      </div>
    </div>
  );
}
