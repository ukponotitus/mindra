import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./api";
import type { AiProvider, AiStatus, BrandVoice, ContentPiece, Countdown, Generation, Paginated, Platform, Suggestions, WritingLanguages } from "./types";

/** How each writer is named in the app. */
export const AI_PROVIDER_NAMES: Record<AiProvider, string> = { gemini: "Gemini", anthropic: "Claude", fake: "the stand-in writer" };

export const TONES = ["Warm", "Inspiring", "Teaching", "Storytelling", "Conversational", "Bold", "Professional"];

export type ContentFilters = {
  project?: string;
  clip?: string;
  platform?: Platform | "";
  /** Posts in one language (a code). */
  language?: string;
  favorite?: boolean;
  search?: string;
  /** Only posts on the calendar (true) or only posts that aren't (false). */
  scheduled?: boolean;
  /** Posts scheduled at or after this ISO time; results then come in time order. */
  scheduledAfter?: string;
  /** Posts scheduled before this ISO time. */
  scheduledBefore?: string;
  /** One of the Content Library's tabs. */
  stage?: LibraryStage;
  /** How a tab of posts that went out is sorted: newest first unless a number is chosen. */
  sort?: LibrarySort | "";
  page?: number;
  pageSize?: number;
};

function contentQuery(filters: ContentFilters): string {
  const params = new URLSearchParams();
  if (filters.project) params.set("project", filters.project);
  if (filters.clip) params.set("clip", filters.clip);
  if (filters.platform) params.set("platform", filters.platform);
  if (filters.language) params.set("language", filters.language);
  if (filters.favorite) params.set("favorite", "true");
  if (filters.search) params.set("search", filters.search);
  if (filters.scheduled !== undefined) params.set("scheduled", String(filters.scheduled));
  if (filters.scheduledAfter) params.set("scheduled_after", filters.scheduledAfter);
  if (filters.scheduledBefore) params.set("scheduled_before", filters.scheduledBefore);
  if (filters.stage) params.set("stage", filters.stage);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("page_size", String(filters.pageSize));
  return params.toString();
}

export function useAiStatus() {
  return useQuery({
    queryKey: ["ai-status"],
    queryFn: () => apiRequest<AiStatus>("/api/ai/status/"),
    staleTime: 60_000,
  });
}

/** How often a list or a post is fetched again while Mindra is posting one of its posts, to show when it's out. */
const PUBLISHING_POLL_MS = 4000;
const isPublishing = (piece: ContentPiece | undefined) => piece?.schedule_status === "publishing";

export function useContentList(filters: ContentFilters) {
  return useQuery({
    queryKey: ["content", "list", filters],
    queryFn: () => apiRequest<Paginated<ContentPiece>>(`/api/content/?${contentQuery(filters)}`),
    placeholderData: keepPreviousData,
    refetchInterval: (query) => (query.state.data?.results.some(isPublishing) ? PUBLISHING_POLL_MS : false),
  });
}

/** The Content Library's tabs: where each post is. A post that failed to go out by itself, or whose reminder was missed,
 * stays in Scheduled until it's posted or taken off the Planner. */
export type LibraryStage = "drafts" | "scheduled" | "published" | "posted";

export const LIBRARY_STAGES: { id: LibraryStage; label: string }[] = [
  { id: "drafts", label: "Drafts" },
  { id: "scheduled", label: "Scheduled" },
  { id: "published", label: "Published" },
  { id: "posted", label: "Posted" },
];

/** The numbers a tab of posts that went out can be sorted by, largest first. */
export type LibrarySort = "views" | "engagement" | "likes" | "comments" | "shares" | "clicks";

export const LIBRARY_SORTS: { id: LibrarySort; label: string }[] = [
  { id: "views", label: "Views" },
  { id: "engagement", label: "Engagement" },
  { id: "likes", label: "Likes" },
  { id: "comments", label: "Comments" },
  { id: "shares", label: "Shares" },
  { id: "clicks", label: "Link clicks" },
];

/** How many posts each tab has, under the same filters (the tab, sort and page aside). */
export function useContentStages(filters: Pick<ContentFilters, "project" | "platform" | "language" | "favorite" | "search">) {
  return useQuery({
    queryKey: ["content", "stages", filters],
    queryFn: () => apiRequest<Record<LibraryStage, number>>(`/api/content/stages/?${contentQuery(filters)}`),
    placeholderData: keepPreviousData,
  });
}

export function useContentPiece(id: string | undefined) {
  return useQuery({
    queryKey: ["content", "detail", id],
    queryFn: () => apiRequest<ContentPiece>(`/api/content/${id}/`),
    enabled: Boolean(id),
    // While it's posting, or its video is being made (a vertical version, or the recording made vertical).
    refetchInterval: (query) => (isPublishing(query.state.data) ? PUBLISHING_POLL_MS : query.state.data?.clip?.status === "rendering" ? VIDEO_POLL_MS : false),
  });
}

const VIDEO_POLL_MS = 5000;

/** The platforms that want vertical video (the backend's content/short_video.py). */
export const SHORT_FORM_PLATFORMS = ["youtube_shorts", "tiktok", "instagram"];

/** A vertical version of the post's video (`vertical`), made from its landscape one or its short recording; or back to
 * the original (`original`) when one failed or isn't wanted. */
export function usePostVideoShape() {
  const queryClient = useQueryClient();
  const refresh = useRefreshContent();
  return useMutation({
    mutationFn: ({ id, change }: { id: string; change: "vertical" | "original" }) =>
      apiRequest<ContentPiece>(`/api/content/${id}/media/${change}/`, { method: "POST" }),
    onSuccess: (piece) => {
      queryClient.setQueryData(["content", "detail", piece.id], piece);
      refresh();
    },
  });
}

/** Everything that shows posts or counts them has to refresh after a change (content plans show their drafts). */
function useRefreshContent() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["content"] });
    queryClient.invalidateQueries({ queryKey: ["projects"] });
    queryClient.invalidateQueries({ queryKey: ["plans"] });
  };
}

export function useUpdatePiece() {
  const queryClient = useQueryClient();
  const refresh = useRefreshContent();
  return useMutation({
    mutationFn: ({ id, ...changes }: { id: string } & Partial<Pick<ContentPiece, "title" | "body" | "status" | "is_favorite">>) =>
      apiRequest<ContentPiece>(`/api/content/${id}/`, { method: "PATCH", body: changes }),
    onSuccess: (piece) => {
      queryClient.setQueryData(["content", "detail", piece.id], piece);
      refresh();
    },
  });
}

/** A post's own photos or video (the backend's content/media.py): `assets` (ready uploads: up to 10 photos or one
 * video) replace what it had; null removes them. */
export function useSetPostMedia() {
  const queryClient = useQueryClient();
  const refresh = useRefreshContent();
  return useMutation({
    mutationFn: ({ id, assets }: { id: string; assets: string[] | null }) =>
      apiRequest<ContentPiece>(`/api/content/${id}/media/`, assets ? { method: "POST", body: { assets } } : { method: "DELETE" }),
    onSuccess: (piece) => {
      queryClient.setQueryData(["content", "detail", piece.id], piece);
      refresh();
    },
  });
}

export function useDeletePiece() {
  const refresh = useRefreshContent();
  return useMutation({
    mutationFn: (id: string) => apiRequest<null>(`/api/content/${id}/`, { method: "DELETE" }),
    onSuccess: refresh,
  });
}

export type RewriteAction = "shorter" | "longer" | "rephrase" | "tone";

export function useRewritePiece() {
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; action: RewriteAction; tone?: string; body: string }) =>
      apiRequest<{ body: string }>(`/api/content/${id}/rewrite/`, { method: "POST", body }),
  });
}

/** The languages posts are written and translated in, the workspace's own, and the ones its posts are in. */
export function useWritingLanguages() {
  return useQuery({
    queryKey: ["content", "languages"],
    queryFn: () => apiRequest<WritingLanguages>("/api/content/languages/"),
    staleTime: 60_000,
  });
}

/** "en" → "English", from the API's list (the browser's name for it until the list loads). */
export function writingLanguageName(code: string, languages: WritingLanguages | undefined): string {
  const known = languages?.choices.find((choice) => choice.code === code)?.name;
  if (known) return known;
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** A new draft of the post in another language, linked to it (an AI call, counted as an AI-generated post). */
export function useTranslatePiece() {
  const refresh = useRefreshContent();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; language: string; body: string }) =>
      apiRequest<ContentPiece>(`/api/content/${id}/translate/`, { method: "POST", body }),
    onSuccess: refresh,
  });
}

/** Ideas, openers, calls to action, hashtags and emoji for the post's current text. Each run is an AI call. */
export function useSuggestPiece() {
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; tone?: string; body: string }) =>
      apiRequest<Suggestions>(`/api/content/${id}/suggestions/`, { method: "POST", body }),
  });
}

export function useStartGeneration() {
  return useMutation({
    mutationFn: (body: {
      project: string;
      clip?: string;
      platforms: Platform[];
      tone?: string;
      language?: string;
      variations: number;
      countdown?: Pick<Countdown, "event_date" | "days" | "time" | "time_zone">;
    }) =>
      apiRequest<Generation>("/api/generations/", { method: "POST", body }),
  });
}

/** Polls a writing run until it finishes, then refreshes the posts it wrote. */
export function useGeneration(id: string | null) {
  const queryClient = useQueryClient();
  const refresh = useRefreshContent();
  return useQuery({
    queryKey: ["generation", id],
    queryFn: async () => {
      const generation = await apiRequest<Generation>(`/api/generations/${id}/`);
      // Posts are saved platform by platform, so show each batch as it lands; refresh counts at the end.
      if (generation.status === "completed" || generation.status === "failed") refresh();
      else queryClient.invalidateQueries({ queryKey: ["content", "list"] });
      return generation;
    },
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const state = query.state.data?.status;
      return state === "completed" || state === "failed" ? false : 1500;
    },
  });
}

export function useBrandVoice() {
  return useQuery({
    queryKey: ["brand-voice"],
    queryFn: () => apiRequest<BrandVoice>("/api/brand-voice/"),
  });
}

export function useSaveBrandVoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (voice: Partial<BrandVoice>) => apiRequest<BrandVoice>("/api/brand-voice/", { method: "PUT", body: voice }),
    onSuccess: (voice) => queryClient.setQueryData(["brand-voice"], voice),
  });
}
