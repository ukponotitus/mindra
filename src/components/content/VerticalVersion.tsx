import { LoaderCircle, RectangleVertical } from "lucide-react";
import { buttonStyles } from "../ui/button";
import { SHORT_FORM_PLATFORMS, usePostVideoShape } from "../../lib/content";
import { platformInfo } from "../../lib/projects";
import type { ContentPiece } from "../../lib/types";

/**
 * For a YouTube Shorts, TikTok or Instagram post (they want vertical video): a vertical version of its landscape video,
 * or of its short recording when it has no video, made by Mindra with the whole picture across the middle of a blurred
 * copy of itself (the backend's content/short_video.py); "being made" while it is, and Try again or Use the original
 * when it couldn't be made. Nothing for other posts, posted ones, or a video that's vertical already.
 */
export default function VerticalVersion({ piece }: { piece: ContentPiece }) {
  const change = usePostVideoShape();
  const clip = piece.clip;
  if (!SHORT_FORM_PLATFORMS.includes(piece.platform) || piece.published_at) return null;
  const platform = platformInfo(piece.platform).label;
  const error = change.error ? <p role="alert" className="mt-2 text-sm text-pretty text-red-700">{change.error.message}</p> : null;

  if (clip?.status === "rendering") {
    return (
      <p role="status" className="mt-3 flex items-center gap-2 text-sm text-pretty text-muted-foreground">
        <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none" />
        Making the vertical video. It takes a few minutes; you can leave this page.
      </p>
    );
  }
  if (clip && clip.status === "failed" && clip.shape === "vertical") {
    return (
      <div role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-pretty text-red-800">
        <p>{clip.error || "The vertical version couldn't be made."}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" disabled={change.isPending} onClick={() => change.mutate({ id: piece.id, change: "vertical" })} className={buttonStyles({ variant: "secondary", size: "sm" })}>
            Try again
          </button>
          {clip.uploaded && (
            <button type="button" disabled={change.isPending} onClick={() => change.mutate({ id: piece.id, change: "original" })} className={buttonStyles({ variant: "ghost", size: "sm" })}>
              Use the original
            </button>
          )}
        </div>
        {error}
      </div>
    );
  }
  const landscape = clip && clip.status === "ready" && clip.shape !== "vertical";
  const recording = !clip && piece.project_source_type === "video";
  if (!landscape && !recording) return null;
  return (
    <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-pretty text-amber-900">
      <p className="font-medium">{landscape ? `${platform} wants vertical video, and this one is landscape.` : `Post the recording as this ${platform} post's video?`}</p>
      <p className="mt-0.5">
        Mindra makes a vertical version with the whole picture across the middle, on a blurred copy of itself.
        {recording ? " Recordings of up to 3 minutes." : ""}
      </p>
      <button
        type="button"
        disabled={change.isPending}
        onClick={() => change.mutate({ id: piece.id, change: "vertical" })}
        className={buttonStyles({ variant: "secondary", size: "sm", className: "mt-2" })}
      >
        {change.isPending ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <RectangleVertical aria-hidden="true" className="size-4" />}
        Make a vertical version
      </button>
      {error}
    </div>
  );
}
