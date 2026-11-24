// Shapes of the Mindra API responses (see mindra-backend/README.md).

/** Which writer produced an analysis or post: Gemini, Claude, or the stand-in that needs no key. */
export type AiProvider = "gemini" | "anthropic" | "fake";

export type WorkspaceMembership = {
  id: number;
  name: string;
  role: "owner" | "admin" | "member";
  /** Whether the workspace has Automations while they're being built. */
  automations?: boolean;
};

export type User = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  /** False for an account made with Google that hasn't set a password. */
  has_password: boolean;
  workspaces: WorkspaceMembership[];
};

export type AuthResponse = {
  token: string;
  user: User;
};

/**
 * "photos": a photo post's pictures, uploaded one by one; nothing is processed, so it's ready at once.
 * "flyer": a flyer post, uploaded the same way; Mindra reads the text on its flyers ("analyzing") as they're added.
 */
export type SourceType = "video" | "audio" | "transcript" | "photos" | "flyer" | "plan" | "calendar";

export type ProjectStatus = "queued" | "extracting_audio" | "transcribing" | "analyzing" | "completed" | "failed";

export type Platform =
  | "instagram"
  | "facebook"
  | "tiktok"
  | "youtube_shorts"
  | "youtube"
  | "whatsapp"
  | "x"
  | "linkedin"
  | "newsletter"
  | "blog"
  | "quote_cards";

export type Project = {
  id: string;
  workspace: number;
  name: string;
  source_type: SourceType;
  source_filename: string;
  source_url: string | null;
  target_platforms: Platform[];
  status: ProjectStatus;
  progress: number;
  error: string;
  duration_seconds: number | null;
  language: string;
  segment_count: number;
  content_count: number;
  analysis: Analysis | Record<string, never>;
  analysis_error: string;
  /** What the photos show (or, for other projects, an optional description), up to 500 characters. */
  note: string;
  /** Photos projects: the recording whose message the captions can use. */
  linked_recording: string | null;
  linked_recording_name: string;
  photo_count: number;
  /** The first photo's thumbnail, or null. */
  cover_url: string | null;
  /** Flyer posts: the text Mindra read from the flyers, which can be corrected. Empty until they're read. */
  flyer_text: string;
  /** Flyer posts: the event's date found in that text ("2026-11-06"), for its countdown posts, or null. */
  flyer_event_date: string | null;
  /** For the project that carries a Motion Studio video into the Content Library: that video, edited in Motion Studio. */
  studio_project: string | null;
  /** Photo posts with audio: the video of the photos with the audio as its sound; null when none was asked for. */
  video: ProjectVideo | null;
  created_at: string;
  updated_at: string;
};

/** A photo post's video with its audio, made by the server (the backend's projects/slideshow.py). */
export type ProjectVideo = {
  /** Its Motion Studio project, once it's put together (it waits for the audio to be transcribed). */
  studio_project: string | null;
  /** Its newest render's state. */
  render_status: "queued" | "rendering" | "ready" | "failed" | null;
  progress: number;
  /** Why it couldn't be made, or "". */
  error: string;
};

/** One picture of a photos project (GET /api/projects/<id>/photos/), in posting order. */
export type Photo = {
  id: string;
  position: number;
  width: number;
  height: number;
  url: string;
  thumbnail_url: string;
  original_filename: string;
};

/** A picture as a post shows it. */
export type PostPhoto = Pick<Photo, "id" | "url" | "thumbnail_url" | "width" | "height">;

/** GET /api/projects/<id>/photos/files/: direct addresses a page can fetch to share the files. */
export type PhotoFile = { url: string; filename: string; content_type: string };

export type Moment = { text: string; start: number };

export type Analysis = {
  summary: string;
  topics: string[];
  takeaways: string[];
  quotes: Moment[];
  hooks: Moment[];
  provider: AiProvider;
  model: string;
};

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type TranscriptSegment = {
  index: number;
  start: number | null;
  end: number | null;
  speaker: string;
  text: string;
};

export type Transcript = {
  status: ProjectStatus;
  language: string;
  segments: TranscriptSegment[];
};

export type ProjectSummary = {
  total_projects: number;
  projects_this_week: number;
  completed_projects: number;
  processing_jobs: number;
  queued_jobs: number;
  failed_projects: number;
  minutes_processed: number;
  content_pieces: number;
};

/** A spoken language the transcription service is asked for; the code "auto" means detect it. */
export type SpokenLanguage = { code: string; name: string };

export type UploadOptions = {
  max_upload_mb: number;
  extensions: { video: string[]; audio: string[] };
  /** In the order to offer them: the default first, "auto" (detect automatically) last. */
  languages: SpokenLanguage[];
  default_language: string;
  /** True: files go straight to storage in parts (src/lib/upload.ts); false: the file is sent with the project. */
  direct_upload: boolean;
  /** Photo extensions the server takes, such as ".jpg" and ".heic". */
  photo_types: string[];
  /** Largest photo the server takes, before it processes it. */
  max_photo_mb: number;
  max_photos: number;
  /** Vertical videos: the longest video taken, in minutes. */
  vertical_max_minutes?: number;
};

/** "follow": a 9:16 window that follows the speaker; "fit": the whole picture on a blurred copy of itself. */
export type VerticalMode = "follow" | "fit";

/** "framing": finding the speaker (follow only); "rendering": making the video. */
export type VerticalStatus = "queued" | "framing" | "rendering" | "ready" | "failed";

/** A landscape video made vertical (GET /api/vertical-videos/). The links are signed and expire. */
export type VerticalVideo = {
  id: string;
  workspace: number;
  name: string;
  mode: VerticalMode;
  /** "Reduce background noise": changed only by making it again, so it's also how the video was (or is being) made. */
  clean_audio: boolean;
  source_filename: string;
  status: VerticalStatus;
  progress: number;
  error: string;
  duration_seconds: number | null;
  source_width: number | null;
  source_height: number | null;
  width: number | null;
  height: number | null;
  /** The mode the current video was made with ("" before the first one is made). */
  made_as: VerticalMode | "";
  video_url: string | null;
  download_url: string | null;
  thumbnail_url: string | null;
  source_url: string | null;
  created_at: string;
  updated_at: string;
};

/** POST /api/uploads/: a direct upload that has started. */
export type StartedUpload = {
  key: string;
  upload_id: string;
  part_size: number;
  part_count: number;
};

/** POST /api/uploads/parts/: presigned PUT URLs, valid for `expires_in` seconds. */
export type UploadPartUrls = {
  urls: { part_number: number; url: string }[];
  expires_in: number;
};

/** POST /api/uploads/status/: the parts storage already has. */
export type UploadStatus = {
  key: string;
  upload_id: string;
  parts: { part_number: number; etag: string; size: number }[];
};

/** "vertical": short form, 9:16, the whole picture on a blurred copy of itself; "original": long form, the
 * recording's own shape. */
export type ClipShape = "vertical" | "original";

/** What a post shows of the clip it goes with. */
export type ClipSummary = {
  id: string;
  title: string;
  start: number;
  end: number;
  duration: number;
  shape: ClipShape;
  status: "suggested" | "rendering" | "ready" | "failed";
  /** Why it couldn't be made, when it failed. */
  error?: string;
  is_stale: boolean;
  /** The Motion Studio project whose video this clip carries, or null for a clip of a recording. */
  studio_project: string | null;
  /** A video someone added to a post themselves (not cut from a recording, not in the project's clips). */
  uploaded: boolean;
  /** Made with the Free plan's mark. */
  watermarked: boolean;
  /** Made by Mindra with AI: Motion Studio's AI creator or an automation. */
  made_with_ai: boolean;
  video_url: string | null;
  download_url: string | null;
  thumbnail_url: string | null;
};

/**
 * Where a post is on the calendar: "" not scheduled; "planned" before its time; "reminded" once the reminder went out;
 * "posted" once someone marked it; "missed" when it wasn't marked within some hours of its time. Posts set to post
 * automatically (`publish_to`): "publishing" while Mindra posts it; "published" once it's out (it then counts as posted
 * everywhere, with `posted_at` its `published_at`); "failed" when automatic posting gave up and the person was reminded.
 */
export type ScheduleStatus = "" | "planned" | "reminded" | "posted" | "missed" | "publishing" | "published" | "failed";

export type ContentPiece = {
  id: string;
  project: string;
  project_name: string;
  /** "plan": written from a content plan's note alone, on the plan's own project (link to the plan instead). */
  project_source_type: SourceType;
  generation: string | null;
  /** The content plan it was written for, if any. */
  plan: { id: string; name: string } | null;
  /** The clip this post is the caption for, if any. */
  clip: ClipSummary | null;
  /** A photo post's pictures, in order (its project's photos); empty for other posts. */
  photos: PostPhoto[];
  platform: Platform;
  title: string;
  body: string;
  tone: string;
  /** The language it's written in, a code from the API's list (`useWritingLanguages`). */
  language: string;
  /** The post it was translated from, or null. */
  translated_from: { id: string; language: string } | null;
  /** Its translations. */
  translations: { id: string; language: string }[];
  status: "draft" | "approved";
  is_favorite: boolean;
  /** When the post is planned to go out (ISO 8601), or null when it isn't on the calendar. */
  scheduled_at: string | null;
  /** When the reminder for its current time went out. */
  reminded_at: string | null;
  /** When someone marked it as posted. */
  posted_at: string | null;
  schedule_status: ScheduleStatus;
  /** The connected account Mindra posts it to automatically at its time, or null to only remind. */
  publish_to: ConnectedAccountId | null;
  /** What was chosen for it on its service (YouTube's visibility, TikTok's settings); {} for the others. */
  publish_options: PublishOptions;
  /** That account's name ("" without one). */
  publish_to_name: string;
  /** When Mindra posted it. */
  published_at: string | null;
  /** The post on Facebook or Instagram, once it's out. */
  published_url: string | null;
  /** Why automatic posting failed, in words for the person. */
  publish_error: string;
  /** How it did (src/lib/results.ts), or null when Mindra follows neither its numbers nor clicks on its links. */
  results: PostNumbers | null;
  /** Why it can't have photos or a video of its own (they come from its photo project or its clip, it's out, …), or
   * "" when it can (`useSetPostMedia`). */
  media_problem: string;
  /** What its platform takes, for the editor, the Schedule dialog and Post now (src/lib/postingCheck.ts). */
  posting_check: PostingCheck;
  created_at: string;
  updated_at: string;
};

/** A post's numbers on its platform (null: not shared, or not read yet) and the clicks on its Mindra links (null: it
 * has none). `following`: Mindra reads its numbers. */
export type PostNumbers = {
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  clicks: number | null;
  following: boolean;
};

/** GET /api/social/accounts/: a Facebook Page or an Instagram professional account Mindra can post to. */
export type ConnectedAccountKind =
  | "facebook_page"
  | "instagram"
  | "youtube"
  | "linkedin"
  | "linkedin_page"
  | "x"
  | "tiktok"
  | "wordpress";

/** The services accounts are connected on: "meta" (Facebook Pages and Instagram) and the others. */
export type SocialServiceId = "meta" | "youtube" | "linkedin" | "x" | "tiktok" | "wordpress";

/** GET /api/social/services/: what can be connected, and whether it's set up on the server. */
export type SocialService = {
  id: SocialServiceId;
  name: string;
  kinds: ConnectedAccountKind[];
  /** "oauth": the service's sign-in; "form": details typed in (WordPress). */
  connect: "oauth" | "form";
  available: boolean;
};

export type YouTubePrivacy = "public" | "unlisted" | "private";
export type TikTokPrivacy = "PUBLIC_TO_EVERYONE" | "MUTUAL_FOLLOW_FRIENDS" | "FOLLOWER_OF_CREATOR" | "SELF_ONLY";

/** A post's choices for its service (the API checks them). YouTube: `privacy` and optionally `made_for_kids`
 * (left out: the channel's own setting). TikTok: `privacy_level` (chosen by the person, never for them), whether
 * others may comment, duet or stitch, and whether it promotes their own brand or another one. */
export type PublishOptions = {
  privacy?: YouTubePrivacy;
  made_for_kids?: boolean;
  privacy_level?: TikTokPrivacy;
  allow_comment?: boolean;
  allow_duet?: boolean;
  allow_stitch?: boolean;
  your_brand?: boolean;
  branded_content?: boolean;
  /** A TikTok photo post's title (up to 90 characters); the caption's first line when it's left out. */
  title?: string;
  /** TikTok shows its "AI-generated" label on it. */
  ai_generated?: boolean;
};

/** GET /api/social/accounts/<id>/tiktok-creator/: what TikTok says about the account right now. */
export type TikTokCreator = {
  /** False until TikTok's audit of Mindra: only "Only you" is offered, to a private account. */
  audited?: boolean;
  nickname: string;
  username: string;
  avatar_url: string;
  privacy_level_options: TikTokPrivacy[];
  /** Whether the TikTok account itself is public (TikTok offers it "Everyone"). Until the audit, TikTok refuses
   * Mindra's posts to a public account. */
  account_public?: boolean;
  comment_disabled: boolean;
  duet_disabled: boolean;
  stitch_disabled: boolean;
  max_video_post_duration_sec: number | null;
};

export type ConnectedAccountId = number | string;

export type ConnectedAccount = {
  id: ConnectedAccountId;
  kind: ConnectedAccountKind;
  /** "Facebook", "YouTube", "WordPress" … */
  service: string;
  /** The post platforms it publishes. */
  platforms: Platform[];
  name: string;
  /** The handle without "@" (Instagram, X, TikTok, a YouTube channel's), the WordPress username, or "". */
  username: string;
  picture_url: string;
  /** The account's own address (the channel, the profile, the site), or "". */
  profile_url: string;
  /** "needs_reconnect": the service stopped accepting Mindra's access (expired, password changed, permission removed). */
  status: "active" | "needs_reconnect";
  last_error: string;
  /** When Mindra's access ends unless it's connected again (LinkedIn's 60 days, TikTok's year), or null. */
  access_ends_at: string | null;
  /** A LinkedIn profile connected before Mindra could read LinkedIn's numbers: connecting it again shows them. */
  reconnect_for_numbers?: boolean;
  connected_at: string;
};

/**
 * GET /api/social/pending/<id>/: what a service's sign-in shared, waiting for the signed-in person to confirm it (the
 * callback doesn't save accounts, so nobody can connect their accounts to someone else's workspace with a link).
 */
export type PendingConnection = {
  service: SocialServiceId;
  /** "Facebook and Instagram", "YouTube" … */
  service_name: string;
  accounts: Pick<ConnectedAccount, "kind" | "name" | "username" | "picture_url">[];
  /** Something to know, such as a Page that was left out; or "". */
  notice: string;
  expires_at: string;
};

/** POST /api/social/pending/<id>/confirm/: the accounts it saved. */
export type ConfirmedConnection = { accounts: ConnectedAccount[]; notice: string };

/** GET /api/notifications/: how reminders reach the signed-in person. */
export type NotificationSettings = {
  /** The server's VAPID public key for Web Push, or null when push isn't set up on the server. */
  push_public_key: string | null;
  email_reminders: boolean;
  /** Tips and follow-up emails when they haven't used Mindra for a while. */
  follow_ups: boolean;
  /** True when the server can really send email. */
  email_available: boolean;
};

/** POST /api/notifications/test/: what a test reminder reached. */
export type TestReminderResult = { push_sent: number; email_sent: boolean };

/** A post checked against its platform's limits: why it can't go out automatically (photos, video or text over them),
 * or ""; what the platform does with its media (shows fewer photos, crops); and for YouTube, exactly what it gets. */
export type PostingCheck = {
  problem: string;
  notes: string[];
  preview: { title: string; description: string; tags: string[] } | null;
};

/** Countdown posts to a flyer's event: the days before it (7, 3, 1, 0) kept and `skipped` because they'd passed. */
export type Countdown = {
  event_date: string;
  days: number[];
  skipped: number[];
  time: string;
  time_zone: string;
};

export type Generation = {
  id: string;
  project: string;
  clip: string | null;
  platforms: Platform[];
  tone: string;
  language: string;
  variations: number;
  /** Set for countdown posts (FlyerCountdown); empty otherwise. */
  countdown: Countdown | Record<string, never>;
  status: "queued" | "running" | "completed" | "failed";
  progress: number;
  error: string;
  /** Something to know about a run that worked, such as a platform that couldn't be written, or a retry. */
  notice: string;
  created_at: string;
  updated_at: string;
};

export type BrandVoice = {
  brand_name: string;
  audience: string;
  tone: string;
  style_notes: string;
  words_to_use: string;
  words_to_avoid: string;
  sample_posts: string;
  /** The language posts are written in unless a writing run chooses another. */
  language: string;
  updated_at: string | null;
};

export type AiStatus = {
  provider: AiProvider;
  model: string;
  /** AI images are switched on (Gemini's image model). */
  images?: boolean;
};

/** One way to improve a post, with the whole post rewritten to apply it. */
export type SuggestionIdea = {
  label: string;
  why: string;
  body: string;
};

/** What the editor's Suggestions panel shows for one post. Hashtags come without the "#". */
export type Suggestions = {
  ideas: SuggestionIdea[];
  openers: string[];
  ctas: string[];
  hashtags: string[];
  emoji: { emoji: string; where: string }[];
};

/** What a content plan's post is written from: a recording (a talk, sermon, episode or class), a video clip, a flyer
 * or photo post, or the plan's note alone. */
export type PlanFormat = "recording" | "clip" | "pictures" | "text";

/** "needs": something it needs isn't there (see `problem`); "failed": writing it failed (see `problem`). */
export type PlanEntryStatus = "pending" | "writing" | "written" | "needs" | "failed";

/** One post of a content plan (in GET /api/plans/<id>/). */
export type PlanEntry = {
  id: string;
  position: number;
  /** When it goes out (ISO 8601), or null when the plan didn't say. */
  scheduled_at: string | null;
  /** "" when the plan didn't say where. */
  platform: Platform | "";
  format: PlanFormat;
  /** What the post should be, in the plan's words. */
  brief: string;
  /** The project it's written from (chosen, or once written the one used), or null. */
  source: string | null;
  source_name: string;
  clip: ClipSummary | null;
  /** The draft, once written: a post like any other. */
  piece: ContentPiece | null;
  status: PlanEntryStatus;
  /** Why it couldn't be written, or what it needs. */
  problem: string;
  /** What to sort out before it can be written or approved. */
  problems: string[];
  /** On the calendar to go out at its time. */
  approved: boolean;
  /** Posted (or being posted): it can't change any more. */
  gone_out: boolean;
  /** A campaign post: what its picture should show ("" for a post better as text alone). */
  picture: string;
  /** The AI image made for it: being made, made (and on the post once it's written), or failed with why. */
  picture_asset: PictureAsset | null;
  created_at: string;
  updated_at: string;
};

export type PictureAsset = {
  id: string;
  status: "processing" | "ready" | "failed";
  error: string;
  url: string | null;
  thumbnail_url: string | null;
  width: number | null;
  height: number | null;
};

export type CampaignGoal = "sales" | "awareness" | "event" | "followers" | "traffic";

/** How a campaign is doing, from its own posts (planner/results.py). Views and the rest are null where the platform
 * doesn't share them or Mindra doesn't follow the post. */
export type CampaignResults = {
  totals: {
    posts: number;
    written: number;
    scheduled: number;
    out: number;
    clicks: number;
    /** Posts whose views and likes Mindra reads. */
    followed: number;
    views: number;
    likes: number;
    comments: number;
    shares: number;
  };
  platforms: Partial<Record<Platform, { posts: number; out: number; clicks: number; views: number }>>;
  best: {
    id: string;
    platform: Platform;
    text: string;
    out: boolean;
    url: string;
    clicks: number;
    views: number | null;
    likes: number | null;
    comments: number | null;
    shares: number | null;
  }[];
};

export type ContentPlanStatus = "reading" | "ready" | "failed";

/** GET /api/plans/: a content plan someone gave Mindra. */
export type ContentPlan = {
  id: string;
  name: string;
  /** "campaign": planned by the AI from a brief; "plan": someone's own plan, read. */
  kind: "plan" | "campaign";
  status: ContentPlanStatus;
  error: string;
  starts_on: string | null;
  /** A campaign's last day. */
  ends_on: string | null;
  time_zone: string;
  source_filename: string;
  has_picture: boolean;
  /** A campaign's brief: "" and empty for a plan. */
  goal: CampaignGoal | "";
  promoting: string;
  link: string;
  platforms: Platform[];
  posts_per_week: number;
  /** Its posts get AI images. */
  pictures: boolean;
  /** The workspace's own photos its pictures are made from. */
  photos: string[];
  counts: { total: number; written: number; approved: number; needs: number; writing: number };
  first_at: string | null;
  last_at: string | null;
  created_at: string;
  updated_at: string;
};

/** GET /api/plans/<id>/: a plan with its text and every post. */
export type ContentPlanDetail = ContentPlan & {
  text: string;
  entries: PlanEntry[];
  /** After approving: the posts that couldn't be approved, and why. */
  skipped?: { id: string; problem: string }[];
  /** A campaign's results; null for a plan. */
  results: CampaignResults | null;
};

/** An event in the Activity log (GET /api/activity/; the backend's engagement/activity.py). */
export type ActivityKind =
  | "published"
  | "publish_failed"
  | "marked_posted"
  | "reminder_sent"
  | "scheduled"
  | "moved"
  | "unscheduled"
  | "approved"
  | "calendar_approved"
  | "calendar_rejected"
  | "video_made"
  | "video_failed"
  | "account_connected"
  | "account_disconnected"
  | "account_needs_reconnect";

export type ActivityType = "posting" | "planning" | "videos" | "accounts";

export type ActivityEvent = {
  id: number;
  kind: ActivityKind;
  type: ActivityType | "";
  /** Who did it: their first name or email; "" when Mindra did. */
  actor_name: string;
  by_you: boolean;
  /** The post it's about, while it exists. */
  post: string | null;
  /** The post's first line, or the calendar's, video's or account's name. */
  subject: string;
  /** The connected account it went to. */
  account: string;
  /** Why it failed, a calendar's version, or who was reminded. */
  detail: string;
  /** The post's platform, or the account's service ("LinkedIn"). */
  platform: string;
  /** The time a post was planned for. */
  at: string | null;
  /** The post on its platform (https://…), or a page in Mindra (/studio/…). */
  link: string;
  created_at: string;
};

/** GET /api/activity/summary/: the period's counts. */
export type ActivitySummary = { published: number; marked_posted: number; failed: number; reminders: number };

/** GET /api/content/languages/: the languages posts are written and translated in (`check_first`: worth a read by
 * someone who speaks it before posting), the workspace's own, and how many posts are in each one used. */
export type WritingLanguage = { code: string; name: string; check_first: boolean };
export type WritingLanguages = {
  choices: WritingLanguage[];
  default: string;
  used: { code: string; name: string; count: number }[];
};

/** A comment on one of the workspace's posts, read from its platform (the backend's comments/reading.py). */
export type PostCommentReply = {
  id: number;
  author: { name: string; url: string; image: string };
  /** Written by the account the post is on. */
  by_owner: boolean;
  text: string;
  likes: number | null;
  published_at: string;
  edited: boolean;
  /** Read since the person last looked at the comments. */
  is_new: boolean;
  /** The comment on its platform, to reply there. */
  url: string;
};

export type PostComment = PostCommentReply & {
  /** Its replies on the platform (Mindra may have read only some of them). */
  reply_count: number;
  replies: PostCommentReply[];
  post: { id: string; label: string; video_title: string; platform: Platform; url: string; thumbnail_url: string | null };
  platform: ConnectedAccountKind;
};

/** GET /api/comments/summary/. */
export type CommentsSummary = {
  total: number;
  new: number;
  seen_at: string | null;
  connected: boolean;
  channels: { id: ConnectedAccountId; name: string; status: string; reading: boolean; turned_on_at: string | null }[];
  followed_posts: number;
  paused: boolean;
  posts: { id: string; label: string; platform: Platform; count: number }[];
  platforms: { id: Platform; label: string; count: number }[];
  refreshing: boolean;
  next_refresh_at: string | null;
  last_read_at: string | null;
  refresh_error: string;
};
