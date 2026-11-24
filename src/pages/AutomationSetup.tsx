import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, ChevronLeft, CircleAlert, LoaderCircle, Plus, Search, Trash2, Upload } from "lucide-react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import DeleteAutomation from "../components/automations/DeleteAutomation";
import NineSteps from "../components/automations/NineSteps";
import PlatformCards from "../components/automations/PlatformCards";
import TopicIdeas from "../components/automations/TopicIdeas";
import VideoResults from "../components/automations/VideoResults";
import VoicePicker from "../components/automations/VoicePicker";
import { ErrorNote } from "../components/automations/parts";
import { CheckRow, ChoiceCard, inputClass, Section, Tag } from "../components/automations/widgets";
import { buttonStyles } from "../components/ui/button";
import { ApiError } from "../lib/api";
import {
  ART_STYLES,
  LANGUAGES,
  REVIEW_MODES,
  TONES,
  scheduleSummary,
  useAddTopics,
  useAutomation,
  useAutomationAction,
  useAutomationsEnabled,
  useAutomationSummary,
  useCharacterAction,
  useDrawCharacter,
  useFindTopics,
  runIsWorking,
  useRemoveTopic,
  useStartRun,
  useUpdateAutomation,
  useVoices,
  WEEKDAYS,
  type AutomationChanges,
  type AutomationDetail,
  type Character,
  type ConfigChanges,
  type Problem,
  type ReviewMode,
  type ScriptSource,
  type Topic,
  type VisualSource,
} from "../lib/automations";
import { cn } from "../lib/cn";
import { useUploadAsset } from "../lib/studio";

const LENGTHS = [1, 2, 3, 4, 5, 6, 8, 9];
const LEADS: [number, string][] = [
  [0, "Mindra's usual: a day before with approval, 3 hours without"],
  [3, "3 hours before"],
  [6, "6 hours before"],
  [12, "12 hours before"],
  [24, "A day before"],
  [48, "Two days before"],
];
const VISUAL_SOURCES: Record<VisualSource, { label: string; detail: string }> = {
  ai_images: { label: "AI pictures for each scene", detail: "Mindra draws a picture for each part of the script, in the art style below, with a slow zoom." },
  stock: { label: "Stock footage", detail: "A real video clip for each part of the script, from a free stock library. The library and the people who filmed the clips are credited in each video's description." },
  library: { label: "My photos and clips", detail: "Chosen from your uploads, in More settings." },
  ai_video: { label: "AI video clips (not available yet)", detail: "Moving AI footage isn't built yet. Choose AI pictures or your own photos and clips." },
};
const STOCK_SITES: Record<string, string> = { Pixabay: "https://pixabay.com", Pexels: "https://www.pexels.com" };
// Where each kind of problem is fixed: the step's section.
const PROBLEM_STEPS: Record<string, string> = { content: "topics", characters: "characters", video: "visuals", platforms: "schedule", schedule: "schedule" };

function problemStep(problem: Problem) {
  // Something Mindra itself must switch on can't be fixed on the page (unless the message says what to choose instead).
  if (/(on|for) Mindra/i.test(problem.message) && !/choose/i.test(problem.message)) return "";
  if (problem.field === "video" && /voice/i.test(problem.message)) return "voice";
  return PROBLEM_STEPS[problem.field] ?? "";
}

function errorText(error: unknown): string {
  if (!error) return "";
  return error instanceof ApiError ? error.message : "Mindra couldn't save this. Check your connection and try again.";
}

function mergeChanges(base: AutomationChanges, changes: AutomationChanges): AutomationChanges {
  const config = { ...(base.config ?? {}) };
  for (const [part, values] of Object.entries(changes.config ?? {})) {
    config[part as keyof typeof config] = { ...(config[part as keyof typeof config] ?? {}), ...(values as object) } as never;
  }
  return { ...base, ...changes, ...(changes.config || base.config ? { config } : {}) };
}

/** Saves changes a moment after they're made, merged, so each field saves as it's changed without a Save button.
 * `pending` holds what's changed and not yet confirmed by the API, so the form shows the change at once. */
function useAutosave(id: string) {
  const update = useUpdateAutomation(id);
  const [pending, setPending] = useState<AutomationChanges>({});
  const queued = useRef<AutomationChanges>({});
  const timer = useRef<number | null>(null);
  const flush = () => {
    const changes = queued.current;
    queued.current = {};
    timer.current = null;
    if (!Object.keys(changes).length) return;
    update.mutate(changes, {
      onSettled: () => setPending((current) => (Object.keys(queued.current).length || timer.current ? current : {})),
    });
  };
  const save = (changes: AutomationChanges) => {
    queued.current = mergeChanges(queued.current, changes);
    setPending((current) => mergeChanges(current, changes));
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 600);
  };
  // Leaving the page (or a reload) sends what's still waiting, rather than losing it.
  const flushRef = useRef(flush);
  flushRef.current = flush;
  useEffect(() => {
    const send = () => {
      if (timer.current) window.clearTimeout(timer.current);
      flushRef.current();
    };
    window.addEventListener("beforeunload", send);
    return () => {
      window.removeEventListener("beforeunload", send);
      send();
    };
  }, []);
  return { save, pending, saving: update.isPending || timer.current !== null, error: errorText(update.error), reset: update.reset };
}

/** The automation as the form shows it: what the API has, with the changes not yet confirmed on top. */
function withPending(automation: AutomationDetail, pending: AutomationChanges): AutomationDetail {
  if (!Object.keys(pending).length) return automation;
  const config = { ...automation.config };
  for (const [part, values] of Object.entries(pending.config ?? {})) {
    config[part as keyof typeof config] = { ...config[part as keyof typeof config], ...(values as object) } as never;
  }
  const { config: _config, account, tiktok_account, review_mode, ...rest } = pending;
  return {
    ...automation,
    ...rest,
    config,
    ...(review_mode ? { review_mode } : {}),
    ...(account !== undefined ? { account: account === null ? null : (automation.account?.id === account ? automation.account : { ...(automation.account ?? { kind: "youtube", name: "", username: "", picture_url: "", profile_url: "", status: "active" as const }), id: account }) } : {}),
    ...(tiktok_account !== undefined
      ? { tiktok_account: tiktok_account === null ? null : (automation.tiktok_account?.id === tiktok_account ? automation.tiktok_account : { ...(automation.tiktok_account ?? { kind: "tiktok", name: "", username: "", picture_url: "", profile_url: "", status: "active" as const }), id: tiktok_account }) }
      : {}),
  };
}

function ProblemList({ problems }: { problems: Problem[] }) {
  if (!problems.length) return null;
  return (
    <ul className="space-y-1.5 rounded-lg border border-amber-200 bg-amber-50 p-3">
      {problems.map((problem) => (
        <li key={`${problem.field}-${problem.message}`} className="flex gap-2 text-sm text-amber-900">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            {problem.message}
            {problemStep(problem) && (
              <>
                {" "}
                <a href={`#${problemStep(problem)}`} className="font-medium underline underline-offset-2">
                  {problem.field === "characters" ? "Add one" : "Fix it"}
                </a>
              </>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The queue: topics Mindra writes from, or scripts the person pasted, in order. */
function Queue({ automation, source }: { automation: AutomationDetail; source: ScriptSource }) {
  const add = useAddTopics(automation.id);
  const remove = useRemoveTopic(automation.id);
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [script, setScript] = useState("");
  const ids = useId();
  const items = automation.topics.filter((topic) => !topic.clip && !topic.video);
  const unused = items.filter((topic) => !topic.used_at);
  const scripts = source !== "mindra";
  const label = source === "mine" ? "Scripts" : automation.preset === "kids" ? "Story ideas" : "Topics";
  const addTopic = () => {
    const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!lines.length) return;
    add.mutate({ topics: lines }, { onSuccess: () => setText("") });
  };
  const addScript = () => {
    if (!script.trim()) return;
    add.mutate({ scripts: [{ title: title.trim(), text: script.trim() }] }, { onSuccess: () => (setScript(""), setTitle("")) });
  };
  const line = (topic: Topic) => (
    <li key={topic.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
      <span className="w-4 shrink-0 text-muted-foreground tabular-nums">{unused.indexOf(topic) + 1 || "–"}</span>
      <span className={cn("min-w-0 flex-1 truncate", topic.used_at ? "text-muted-foreground line-through" : "text-foreground")}>{topic.text}</span>
      {topic.has_script && <Tag label="Script" />}
      {topic.source === "ai" && <Tag label="AI idea" />}
      {topic.used_at ? <Tag label="Used" /> : unused[0] === topic ? <Tag label="Next" /> : null}
      <button type="button" onClick={() => remove.mutate(topic.id)} disabled={remove.isPending} aria-label={`Remove “${topic.text}”`} className={buttonStyles({ variant: "ghost", size: "icon", className: "size-8" })}>
        <Trash2 aria-hidden="true" className="size-4" />
      </button>
    </li>
  );
  return (
    <div id="queue" className="mt-4 overflow-hidden rounded-lg border border-border">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-secondary/60 px-4 py-3">
        <p className="text-sm font-medium text-foreground tabular-nums">
          {label} queue · {unused.length} ready{items.length > unused.length ? ` · ${items.length - unused.length} used` : ""}
        </p>
        {add.error && <span className="text-xs text-red-700">{errorText(add.error)}</span>}
      </div>
      {items.length > 0 && <ol className="max-h-80 divide-y divide-border overflow-y-auto">{[...unused, ...items.filter((topic) => topic.used_at)].map(line)}</ol>}
      <div className="space-y-3 p-3">
        {scripts && (
          <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
            <label htmlFor={`${ids}-title`} className="block text-sm font-medium text-foreground">
              Paste a script
            </label>
            <input id={`${ids}-title`} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={300} placeholder="Its title (optional)" className={inputClass} />
            <textarea
              aria-label="The script"
              value={script}
              onChange={(event) => setScript(event.target.value)}
              rows={5}
              maxLength={20000}
              placeholder="The words the narrator says, in paragraphs. Mindra reads it as it is and writes only the title and caption."
              className={cn(inputClass, "leading-relaxed")}
            />
            <button type="button" onClick={addScript} disabled={add.isPending || !script.trim()} className={buttonStyles({ variant: "secondary", size: "sm" })}>
              {add.isPending ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Plus aria-hidden="true" className="size-4" />}
              Add script
            </button>
          </div>
        )}
        {source !== "mine" && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              addTopic();
            }}
          >
            <label htmlFor={`${ids}-topic`} className="sr-only">
              Add to the queue
            </label>
            <textarea
              id={`${ids}-topic`}
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={1}
              placeholder={`Add a ${automation.preset === "kids" ? "story idea" : "topic"} and press Enter (one per line for several)`}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  addTopic();
                }
              }}
              className={cn(inputClass, "resize-none border-dashed")}
            />
          </form>
        )}
      </div>
    </div>
  );
}

// The pictures a character can be uploaded as (camera photos are made smaller first; PNGs keep their transparency).
const PICTURE_TYPES = "image/png,image/jpeg,image/webp,image/heic,image/heif";

/** Upload a picture into the workspace's media, then hand its id on: a character's own picture. */
function usePictureUpload() {
  const upload = useUploadAsset();
  const input = useRef<HTMLInputElement>(null);
  const field = (onPicked: (file: File) => void) => (
    <input
      ref={input}
      type="file"
      accept={PICTURE_TYPES}
      hidden
      onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) onPicked(file);
      }}
    />
  );
  return { upload, open: () => input.current?.click(), field };
}

function CharacterCard({ automation, character }: { automation: AutomationDetail; character: Character }) {
  const act = useCharacterAction(automation.id);
  const draw = useDrawCharacter(automation.id);
  const { upload, open, field } = usePictureUpload();
  const drawing = character.drawing === "making" || draw.isPending;
  const uploading = upload.isPending || (act.isPending && act.variables?.action === "change");
  const canDraw = automation.services.pictures === true && Boolean(character.kind || character.description);
  const problem = upload.error
    ? errorText(upload.error)
    : act.error
      ? errorText(act.error)
      : draw.error
        ? errorText(draw.error)
        : character.drawing === "failed"
          ? `${character.drawing_error} You can upload a picture of them instead.`
          : "";
  const pictureChosen = (file: File) => {
    draw.reset();
    upload.mutate({ file }, { onSuccess: (asset) => act.mutate({ action: "change", character: character.id, body: { picture: asset.id } }) });
  };
  return (
    <li className="rounded-lg border border-border p-3">
      <div className="flex items-center gap-3">
        {character.picture_url ? (
          <img src={character.picture_url} alt={`${character.name}'s picture`} className="size-20 shrink-0 rounded-lg object-cover" />
        ) : (
          <span aria-hidden="true" className="grid size-20 shrink-0 place-items-center rounded-lg bg-primary/10 text-xl font-semibold text-primary">
            {drawing || uploading ? <LoaderCircle className="size-5 animate-spin" /> : character.name.slice(0, 1)}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block font-medium text-foreground">{character.name}</span>
          <span className="block truncate text-sm text-muted-foreground">{[character.kind, character.voice_name ? `${character.voice_name} voice` : "no voice yet"].filter(Boolean).join(" · ")}</span>
          <span role="status" className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
            {drawing ? (
              "Drawing the picture… about half a minute"
            ) : uploading ? (
              "Uploading the picture…"
            ) : (
              <>
                {canDraw && (
                  <button type="button" onClick={() => draw.mutate(character.id)} className="font-medium text-primary hover:underline">
                    {character.picture_url ? "Draw again" : "Draw a picture"}
                  </button>
                )}
                <button type="button" onClick={open} className="font-medium text-primary hover:underline">
                  {character.picture_url ? "Upload another" : "Upload a picture"}
                </button>
              </>
            )}
          </span>
          {field(pictureChosen)}
        </span>
        <button type="button" onClick={() => act.mutate({ action: "remove", character: character.id })} disabled={act.isPending} aria-label={`Remove ${character.name}`} className={buttonStyles({ variant: "ghost", size: "icon", className: "size-8 self-start" })}>
          <Trash2 aria-hidden="true" className="size-4" />
        </button>
      </div>
      {problem && !drawing && !uploading && <p className="mt-2 text-xs text-pretty text-red-700">{problem}</p>}
    </li>
  );
}

function AddCharacter({ automation }: { automation: AutomationDetail }) {
  const act = useCharacterAction(automation.id);
  const voices = useVoices(automation.services.voice);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [kind, setKind] = useState("");
  const [description, setDescription] = useState("");
  const [voice, setVoice] = useState("");
  const [picture, setPicture] = useState<File | null>(null);
  const preview = usePreview(picture);
  const { upload, open: choosePicture, field } = usePictureUpload();
  const ids = useId();
  if (!open) {
    return (
      <li>
        <button type="button" onClick={() => setOpen(true)} className="flex h-full min-h-20 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-primary/50 p-3 text-sm font-medium text-primary hover:bg-primary/5">
          <Plus aria-hidden="true" className="size-4" />
          Add character
        </button>
      </li>
    );
  }
  const chosen = (voices.data ?? []).find((item) => item.id === voice);
  return (
    <li className="space-y-3 rounded-lg border border-primary/40 p-3 sm:col-span-2 xl:col-span-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${ids}-name`} className="mb-1 block text-sm font-medium text-foreground">
            Name
          </label>
          <input id={`${ids}-name`} value={name} onChange={(event) => setName(event.target.value)} maxLength={60} placeholder="e.g. Benny" className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${ids}-kind`} className="mb-1 block text-sm font-medium text-foreground">
            What they are
          </label>
          <input id={`${ids}-kind`} value={kind} onChange={(event) => setKind(event.target.value)} maxLength={60} placeholder="e.g. Bunny, or Narrator" className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor={`${ids}-description`} className="mb-1 block text-sm font-medium text-foreground">
          How they look and act
        </label>
        <textarea id={`${ids}-description`} value={description} onChange={(event) => setDescription(event.target.value)} rows={2} maxLength={2000} placeholder="e.g. A small grey bunny with a red scarf, cheerful and a little bossy." className={inputClass} />
      </div>
      <div>
        <label htmlFor={`${ids}-voice`} className="mb-1 block text-sm font-medium text-foreground">
          Voice
        </label>
        {automation.services.voice ? (
          <select id={`${ids}-voice`} value={voice} onChange={(event) => setVoice(event.target.value)} className={inputClass}>
            <option value="">The automation's own voice</option>
            {(voices.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.description ? ` · ${item.description}` : ""}
              </option>
            ))}
          </select>
        ) : (
          <p className="text-sm text-muted-foreground">Voices aren&apos;t set up on Mindra yet.</p>
        )}
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-foreground">Picture (optional)</p>
        <div className="flex flex-wrap items-center gap-3">
          {preview && <img src={preview} alt="" className="size-14 rounded-lg object-cover" />}
          <button type="button" onClick={choosePicture} className={buttonStyles({ variant: "secondary", size: "sm" })}>
            <Upload aria-hidden="true" className="size-4" />
            {picture ? "Choose another" : "Upload a picture"}
          </button>
          {picture && (
            <button type="button" onClick={() => setPicture(null)} className="text-sm font-medium text-muted-foreground hover:text-foreground hover:underline">
              Remove
            </button>
          )}
          {field(setPicture)}
        </div>
        <p className="mt-1 text-xs text-pretty text-muted-foreground">
          {automation.services.pictures
            ? "Your own picture of them, or leave it and Mindra draws them from the description."
            : "Your own picture of them, made in any drawing app. It's used for every scene, so they look the same in every episode."}
        </p>
      </div>
      {(act.error || upload.error) && <ErrorNote>{errorText(upload.error || act.error)}</ErrorNote>}
      <div className="flex gap-2">
        <button
          type="button"
          disabled={act.isPending || upload.isPending || !name.trim()}
          onClick={() => {
            const add = (pictureId?: string) =>
              act.mutate(
                {
                  action: "add",
                  body: { name: name.trim(), kind: kind.trim(), description: description.trim(), voice_id: voice, voice_name: chosen?.name ?? "", ...(pictureId ? { picture: pictureId } : {}) },
                },
                { onSuccess: () => (setOpen(false), setName(""), setKind(""), setDescription(""), setVoice(""), setPicture(null)) },
              );
            if (picture) upload.mutate({ file: picture }, { onSuccess: (asset) => add(asset.id) });
            else add();
          }}
          className={buttonStyles({ size: "sm" })}
        >
          {(act.isPending || upload.isPending) && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
          Add
        </button>
        <button type="button" onClick={() => setOpen(false)} className={buttonStyles({ variant: "ghost", size: "sm" })}>
          Cancel
        </button>
      </div>
    </li>
  );
}

/** A text setting that saves as it's typed (the form's autosave). */
function TextSetting({
  label,
  value,
  onSave,
  placeholder,
  rows = 1,
  maxLength = 300,
  hint,
}: {
  label: string;
  value: string;
  onSave: (value: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  hint?: string;
}) {
  const id = useId();
  const [text, setText] = useState(value);
  const change = (next: string) => {
    setText(next);
    onSave(next.trim());
  };
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-foreground">
        {label}
      </label>
      {rows > 1 ? (
        <textarea id={id} value={text} rows={rows} maxLength={maxLength} placeholder={placeholder} onChange={(event) => change(event.target.value)} className={cn(inputClass, "leading-relaxed")} />
      ) : (
        <input id={id} value={text} maxLength={maxLength} placeholder={placeholder} onChange={(event) => change(event.target.value)} className={inputClass} />
      )}
      {hint && <p className="mt-1.5 text-xs text-pretty text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Step 2's Find topics: ideas people look for in the niche, to tick and add to the list. */
function FindTopics({ automation }: { automation: AutomationDetail }) {
  const find = useFindTopics(automation.id);
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={find.isPending} onClick={() => find.mutate(undefined, { onSuccess: () => setOpen(true) })} className={buttonStyles({ variant: "secondary" })}>
          {find.isPending ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Search aria-hidden="true" className="size-4" />}
          {find.isPending ? "Finding topics…" : "Find topics"}
        </button>
        <p className="min-w-0 flex-1 text-sm text-pretty text-muted-foreground">
          {automation.services.topic_search
            ? "Mindra looks at the most watched videos in your niche on YouTube this year and suggests new topics like them."
            : "Mindra's AI suggests topics people in your niche usually look for."}
        </p>
      </div>
      {find.error && <ErrorNote>{errorText(find.error)}</ErrorNote>}
      {open && find.data && <TopicIdeas automationId={automation.id} found={find.data} onClose={() => setOpen(false)} />}
    </div>
  );
}

/** A chosen file's picture to show before it's uploaded. */
function usePreview(file: File | null) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!file) {
      setUrl("");
      return;
    }
    const made = URL.createObjectURL(file);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [file]);
  return url;
}

function Labelled({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-foreground">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

/** The setup, on one page that saves as it's changed, laid out as the nine steps of running a faceless channel
 * (NineSteps): the niche, the topics (with Find topics), the script, the voiceover, the visuals (with the characters),
 * editing (what waits for approval, and Motion Studio before it), the title, description and thumbnail, the upload
 * schedule and where it posts, and the results, with the summary beside it. The kinds that post what the workspace
 * already has skip the steps that make a video. The rest is in More settings (the older six-step wizard). */
function SetupForm({ automation: saved }: { automation: AutomationDetail }) {
  const navigate = useNavigate();
  const { save, pending, saving, error } = useAutosave(saved.id);
  const automation = withPending(saved, pending);
  const action = useAutomationAction(automation.id);
  const start = useStartRun(automation.id);
  // A video being made for it (a sample, or one on the schedule): one at a time, so the sample waits for it.
  const working = automation.runs.find(runIsWorking);
  const summary = useAutomationSummary();
  const [name, setName] = useState(automation.name);
  const [showVoice, setShowVoice] = useState(false);
  const config = automation.config;
  const kids = automation.preset === "kids";
  const create = automation.kind === "create";
  const ids = useId();
  const set = (part: keyof ConfigChanges, values: object) => save({ config: { [part]: values } as ConfigChanges });
  const platforms = config.publishing.platforms;
  const perWeek = automation.weekdays.length;
  const queue = automation.queue.count;
  const credits = summary.data?.credits;
  const reviewLabel = automation.review_mode === "drafts" ? "Saved as drafts, not posted" : REVIEW_MODES[automation.review_mode].label;
  const scriptsLabel =
    config.script.source === "mine" ? `You write · ${queue} ready` : config.script.source === "both" ? `Yours first, then Mindra · ${queue} in the queue` : `Mindra writes · ${queue} ${kids ? (queue === 1 ? "idea" : "ideas") : queue === 1 ? "topic" : "topics"}`;
  const weeks = perWeek ? Math.round((queue / perWeek) * 10) / 10 : 0;
  const voicePicked = config.voice.voice_name || (config.voice.voice_id ? "Chosen" : "");

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="max-w-xl flex-1">
            <label htmlFor={`${ids}-name`} className="mb-2 block text-sm font-medium text-foreground">
              Automation name
            </label>
            <input
              id={`${ids}-name`}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (event.target.value.trim()) save({ name: event.target.value.trim() });
              }}
              maxLength={120}
              className={cn(inputClass, "text-lg font-semibold")}
            />
          </div>
          <p className="text-xs text-muted-foreground sm:mt-7" role="status">
            {saving ? "Saving…" : error ? "" : "Saved as you go"}
          </p>
        </div>
        {error && <ErrorNote>{error}</ErrorNote>}
        {automation.modelled_on.url && (
          <p className="text-sm text-pretty text-muted-foreground">
            Modelled on{" "}
            <a href={automation.modelled_on.url} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
              {automation.modelled_on.name}
            </a>{" "}
            on YouTube: the same kind of videos, on new topics of your own. Check the topics, look and voice below before you switch it on.
          </p>
        )}

        {create ? (
          <>
            <Section id="niche" title="1. Niche" hint="What the channel is about and who it's for. Every script, topic and title is written for them.">
              <div className="grid gap-4">
                <TextSetting
                  label="What the channel is about"
                  value={config.content.niche}
                  onSave={(niche) => set("content", { niche })}
                  placeholder="e.g. Bible stories retold simply, or Football tactics explained"
                />
                <TextSetting label="Who it's for" value={config.content.audience} onSave={(audience) => set("content", { audience })} placeholder="e.g. Families with young children" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Labelled label="Tone">
                    {(id) => (
                      <select id={id} value={config.content.tone} onChange={(event) => set("content", { tone: event.target.value })} className={cn(inputClass, "capitalize")}>
                        {TONES.map((tone) => (
                          <option key={tone} value={tone}>
                            {tone}
                          </option>
                        ))}
                      </select>
                    )}
                  </Labelled>
                  <Labelled label="Language">
                    {(id) => (
                      <select id={id} value={config.content.language} onChange={(event) => set("content", { language: event.target.value })} className={inputClass}>
                        {Object.entries(LANGUAGES).map(([code, label]) => (
                          <option key={code} value={code}>
                            {label}
                          </option>
                        ))}
                      </select>
                    )}
                  </Labelled>
                </div>
              </div>
            </Section>

            <Section id="topics" title="2. Topics" hint="Each video takes the next topic from this list. Find topics people look for, or add your own.">
              <FindTopics automation={automation} />
              {config.script.source !== "mine" && (
                <div className="mt-4">
                  <CheckRow label="When the list runs out, let Mindra choose a new topic itself" checked={config.topics.source !== "list"} onChange={(on) => set("topics", { source: on ? "both" : "list" })} />
                </div>
              )}
              <Queue automation={automation} source={config.script.source} />
              {automation.queue.low && config.topics.source === "list" && (
                <p className="mt-3 text-sm text-pretty text-amber-800">Fewer than 3 on the list: add more, or let Mindra choose when it runs out, so it doesn&apos;t stop.</p>
              )}
            </Section>

            <Section id="script" title="3. Script" hint="Mindra writes each script from its topic, in your channel's tone, to the length below.">
              <div className="grid gap-3 sm:grid-cols-3">
                <ChoiceCard name="source" value="mindra" current={config.script.source} onChange={(value) => set("script", { source: value })} title="Mindra writes them" detail={`From the ${kids ? "story ideas" : "topics"} on the list`} />
                <ChoiceCard name="source" value="mine" current={config.script.source} onChange={(value) => set("script", { source: value })} title="I'll write them" detail="Paste finished scripts into the list" />
                <ChoiceCard name="source" value="both" current={config.script.source} onChange={(value) => set("script", { source: value })} title="Both" detail="My scripts first, then Mindra fills gaps" />
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Labelled label="Length">
                  {(id) => (
                    <select id={id} value={config.content.minutes} onChange={(event) => set("content", { minutes: Number(event.target.value) })} className={inputClass}>
                      {LENGTHS.map((minutes) => (
                        <option key={minutes} value={minutes}>
                          About {minutes} minute{minutes === 1 ? "" : "s"}
                        </option>
                      ))}
                    </select>
                  )}
                </Labelled>
              </div>
              <div className="mt-4 grid gap-4">
                <TextSetting label="How each video opens (optional)" value={config.script.opening} onSave={(opening) => set("script", { opening })} placeholder="e.g. Open with the most surprising fact" maxLength={500} />
                <TextSetting label="How it ends (optional)" value={config.script.closing} onSave={(closing) => set("script", { closing })} placeholder="e.g. Sum up the one idea to remember" maxLength={500} />
                <TextSetting label="Call to action (optional)" value={config.script.call_to_action} onSave={(call_to_action) => set("script", { call_to_action })} placeholder="e.g. Invite them to subscribe for the next one" maxLength={500} />
              </div>
              {(config.script.scripture || automation.preset === "prayer" || automation.preset === "bible_stories") && (
                <div className="mt-4">
                  <CheckRow label="Quote the Bible word for word, and check every quote" checked={config.script.scripture} onChange={(scripture) => set("script", { scripture })} />
                </div>
              )}
              <p className="mt-4 text-sm text-muted-foreground">
                The writer&apos;s rules and words to avoid are in{" "}
                <Link to={`/automations/${automation.id}/settings?step=content`} className="font-medium text-primary hover:underline">
                  More settings
                </Link>
                .
              </p>
            </Section>

            <Section id="voice" title="4. Voiceover" hint="An AI voice reads each script. Captions are timed to it word by word.">
              <dl className="text-sm">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="text-muted-foreground">Voice:</dt>
                  <dd className="font-medium text-foreground">{voicePicked || "Not chosen yet"}</dd>
                  {automation.services.voice ? (
                    <button type="button" onClick={() => setShowVoice((value) => !value)} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                      {showVoice ? "Hide voices" : voicePicked ? "Change" : "Choose a voice"}
                      <ChevronDown aria-hidden="true" className={cn("size-3.5 transition-transform", showVoice && "rotate-180")} />
                    </button>
                  ) : (
                    <span className="text-muted-foreground">(voices aren&apos;t set up on Mindra yet)</span>
                  )}
                </div>
              </dl>
              {showVoice && (
                <div className="mt-3">
                  <VoicePicker value={config.voice.voice_id} onChange={(voice) => set("voice", { voice_id: voice.id, voice_name: voice.name })} />
                </div>
              )}
              <p className="mt-3 text-sm text-muted-foreground">
                How names and words are said (pronunciations) is in{" "}
                <Link to={`/automations/${automation.id}/settings?step=video`} className="font-medium text-primary hover:underline">
                  More settings
                </Link>
                .
              </p>
            </Section>

            <Section id="visuals" title="5. Visuals" hint="What's on screen while the voice speaks: pictures with a slow zoom, captions, and music underneath.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Labelled label="Pictures">
                  {(id) => (
                    <select id={id} value={config.visuals.source} onChange={(event) => set("visuals", { source: event.target.value })} className={inputClass}>
                      {(Object.keys(VISUAL_SOURCES) as VisualSource[])
                        .filter((source) => source !== "ai_video" || config.visuals.source === "ai_video")
                        .map((source) => (
                          <option key={source} value={source}>
                            {VISUAL_SOURCES[source].label}
                          </option>
                        ))}
                    </select>
                  )}
                </Labelled>
                {(config.visuals.source === "ai_images" || config.visuals.source === "ai_video") && (
                  <Labelled label="Art style">
                    {(id) => (
                      <select id={id} value={config.content.art_style} onChange={(event) => set("content", { art_style: event.target.value })} className={inputClass}>
                        {Object.entries(ART_STYLES).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    )}
                  </Labelled>
                )}
                <Labelled label="Shape">
                  {(id) => (
                    <select id={id} value={config.content.shape} onChange={(event) => set("content", { shape: event.target.value })} className={inputClass}>
                      <option value="16:9">Landscape 16:9 (YouTube)</option>
                      <option value="9:16">Vertical 9:16 (Shorts, TikTok)</option>
                    </select>
                  )}
                </Labelled>
              </div>
              <p className="mt-1.5 text-xs text-pretty text-muted-foreground">
                {VISUAL_SOURCES[config.visuals.source].detail}
                {config.visuals.source === "stock" && automation.services.stock_from && (
                  <>
                    {" "}
                    <a href={STOCK_SITES[automation.services.stock_from]} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
                      Stock footage provided by {automation.services.stock_from}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </>
                )}
                {config.visuals.source === "library" && (
                  <>
                    {" "}
                    <Link to={`/automations/${automation.id}/settings?step=video`} className="font-medium text-primary hover:underline">
                      Choose them
                    </Link>
                  </>
                )}
              </p>
              {kids && (
                <div id="characters" className="mt-5 scroll-mt-20 border-t border-border pt-4">
                  <h4 className="text-sm font-medium text-foreground">Characters</h4>
                  <p className="mt-0.5 mb-3 text-sm text-pretty text-muted-foreground">
                    {automation.services.pictures
                      ? "Describe each character and Mindra draws them, or upload your own picture. Their picture is used for every scene, so they look the same in every episode."
                      : "Upload a picture of each character. It's used for every scene, so they look the same in every episode."}
                  </p>
                  <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {automation.characters.map((character) => (
                      <CharacterCard key={character.id} automation={automation} character={character} />
                    ))}
                    <AddCharacter automation={automation} />
                  </ul>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                <CheckRow label="Captions on screen" checked={config.captions.on} onChange={(on) => set("captions", { on })} />
                <CheckRow label="Vary the opening and visuals each episode" checked={config.content.vary} onChange={(vary) => set("content", { vary })} />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Background music: <span className="font-medium text-foreground">{config.music.tracks.length ? `${config.music.tracks.length} track${config.music.tracks.length === 1 ? "" : "s"}` : "none yet"}</span>.{" "}
                <Link to={`/automations/${automation.id}/settings?step=video`} className="font-medium text-primary hover:underline">
                  Choose music, the logo and the caption style
                </Link>
              </p>
            </Section>
          </>
        ) : (
          <Section id="topics" title={automation.kind === "repurpose" ? "The clips to post" : "The videos to post"} hint="Choose them in More settings; each day on the schedule takes the next one.">
            <p className="text-sm text-muted-foreground tabular-nums">
              {queue} {automation.queue.what} ready.{" "}
              <Link to={`/automations/${automation.id}/settings?step=content`} className="font-medium text-primary hover:underline">
                Choose {automation.queue.what}
              </Link>
            </p>
          </Section>
        )}

        <Section id="editing" title={create ? "6. Editing" : "Approving"} hint="Nothing goes out until you've seen it, unless you choose otherwise.">
          <p className="mb-2 text-sm font-medium text-foreground">When should Mindra wait for you?</p>
          <div className="space-y-3">
            {(Object.keys(REVIEW_MODES) as Exclude<ReviewMode, "drafts">[]).map((mode, index) => (
              <ChoiceCard
                key={mode}
                name="review"
                value={mode}
                current={automation.review_mode}
                onChange={(value) => save({ review_mode: value as Exclude<ReviewMode, "drafts"> })}
                title={REVIEW_MODES[mode].label}
                detail={REVIEW_MODES[mode].detail || undefined}
                badge={index === 0 ? "Recommended" : undefined}
                disabled={mode === "auto" && !automation.can_post_automatically}
              />
            ))}
          </div>
          {create && (
            <p className="mt-4 text-sm text-pretty text-muted-foreground">
              When a video waits for you, you get a notification and an email. You can change its words or redraw a scene there, or open it in
              Motion Studio to edit pictures, timing, text or music, then make it again with your changes before you approve it.
            </p>
          )}
        </Section>

        <Section id="details" title={create ? "7. Title, description and thumbnail" : "Title and caption"}>
          <p className="text-sm text-pretty text-muted-foreground">
            For every video Mindra writes a title, a description ending with hashtags, search tags and a TikTok caption, from the script. You can change
            them when you approve the video.
          </p>
          {create && (
            <div className="mt-4 space-y-2">
              <CheckRow label="Make a custom thumbnail: a frame of the video, with your logo" checked={config.thumbnail.on} onChange={(on) => set("thumbnail", { on })} />
              <CheckRow label="Put the title on the thumbnail" checked={config.thumbnail.title} disabled={!config.thumbnail.on} onChange={(title) => set("thumbnail", { title })} />
              <p className="text-xs text-pretty text-muted-foreground">
                For landscape videos. YouTube takes custom thumbnails only from verified channels, and none for Shorts: it picks a frame itself.
              </p>
            </div>
          )}
        </Section>

        <Section id="schedule" title={create ? "8. Upload schedule" : "Schedule"} hint="The days and time videos go out, and where.">
          <p className="mb-2 text-sm font-medium text-foreground">Days</p>
          <div role="group" aria-label="Days" className="flex flex-wrap gap-2">
            {WEEKDAYS.map((label, day) => {
              const active = automation.weekdays.includes(day);
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => save({ weekdays: active ? automation.weekdays.filter((item) => item !== day) : [...automation.weekdays, day].sort() })}
                  className={cn(
                    "h-10 w-14 rounded-lg text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                    active ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground hover:bg-secondary",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Labelled label="Post at">
              {(id) => <input id={id} type="time" value={(automation.post_time ?? "").slice(0, 5)} onChange={(event) => save({ post_time: event.target.value ? `${event.target.value}:00` : null })} className={cn(inputClass, "tabular-nums")} />}
            </Labelled>
            <Labelled label="Start making each video">
              {(id) => (
                <select id={id} value={automation.lead_hours ?? 0} onChange={(event) => save({ lead_hours: Number(event.target.value) || null })} className={inputClass}>
                  {LEADS.map(([hours, label]) => (
                    <option key={hours} value={hours}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </Labelled>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Times are in {automation.time_zone}.{" "}
            <Link to={`/automations/${automation.id}/settings?step=schedule`} className="font-medium text-primary hover:underline">
              Change the time zone, start or end date
            </Link>
          </p>

          <p className="mt-5 mb-2 text-sm font-medium text-foreground">Post to</p>
          <PlatformCards
            platforms={platforms}
            setPlatforms={(next) => set("publishing", { platforms: next })}
            youtube={automation.account?.id ?? null}
            setYoutube={(account) => save({ account })}
            tiktok={automation.tiktok_account?.id ?? null}
            setTiktok={(tiktok_account) => save({ tiktok_account })}
            publishing={config.publishing}
            setPublishing={(changes) => set("publishing", changes)}
            tiktokConfig={config.tiktok}
            setTiktokConfig={(changes) => set("tiktok", changes)}
            drafts={automation.mode === "draft"}
            tiktokPublic={automation.services.tiktok_public}
            videoSeconds={automation.minutes ? automation.minutes * 60 : null}
          />

          <div className="mt-4 space-y-3 rounded-lg bg-secondary/60 p-4">
            {kids && (
              <div>
                <p className="text-sm font-medium text-foreground">Always on for this niche</p>
                <p className="mt-1.5 flex gap-2 text-sm text-foreground">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                  Marked “Made for kids” on YouTube, as YouTube requires for videos made for children. Comments are turned off by YouTube for these videos.
                </p>
              </div>
            )}
            <div>
              <CheckRow label="Label the videos as AI-generated on every platform" checked={config.publishing.ai_label} onChange={(ai_label) => set("publishing", { ai_label })} />
              <p className="mt-1 text-sm text-pretty text-muted-foreground">
                YouTube and TikTok require this label on realistic AI-made videos (voices or footage that could pass as real). Turn it off only for videos that clearly aren&apos;t.
              </p>
            </div>
          </div>
        </Section>

        <Section id="results" title={create ? "9. Results" : "Results"} hint="How each video does on YouTube and TikTok. Make more of what works: More like this adds topics that follow on from a video.">
          <VideoResults automationId={automation.id} limit={5} />
        </Section>

        <p className="text-sm text-muted-foreground">
          Music, the logo and colours, captions&apos; style, pronunciations and the writer&apos;s rules are in{" "}
          <Link to={`/automations/${automation.id}/settings`} className="font-medium text-primary hover:underline">
            More settings
          </Link>
          .
        </p>
      </div>

      <aside className="min-w-0 xl:sticky xl:top-6 xl:self-start">
        <section className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-semibold text-foreground">Summary</h3>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {[
              ["Scripts", create ? scriptsLabel : `${queue} ${automation.queue.what} ready`],
              ["Video", create ? `${config.content.minutes} min, ${config.content.shape === "16:9" ? "landscape" : "vertical"}` : "As they are"],
              ["When", perWeek ? `${scheduleSummary(automation)}` : "No days chosen"],
              ["Review", reviewLabel],
              ["Posts to", platforms.map((platform) => (platform === "youtube" ? "YouTube" : "TikTok")).join(" and ") || "Nothing chosen"],
            ].map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium text-pretty text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
          {create && (
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">Estimated cost</p>
              <p className="text-xl font-semibold text-foreground tabular-nums">{automation.credits_per_video} credits / video</p>
              <p className="mt-1 text-sm text-pretty text-muted-foreground tabular-nums">
                About {automation.credits_per_month} credits a month
                {credits ? (credits.limit === null ? " · your plan doesn't limit them" : ` · you have ${credits.left} left`) : ""}
              </p>
              {queue > 0 && perWeek > 0 && (
                <p className="mt-2 text-sm text-pretty text-muted-foreground tabular-nums">
                  {queue} {queue === 1 ? automation.queue.what.replace(/s$/, "") : automation.queue.what} {queue === 1 ? "lasts" : "last"} about {weeks < 1 ? "a week" : `${weeks} week${weeks === 1 ? "" : "s"}`}. Mindra reminds you when 3 are left.
                </p>
              )}
            </div>
          )}
          <div className="mt-4 space-y-2">
            {working && (
              <div role="status" className="rounded-lg border border-border bg-background p-3 text-sm text-pretty">
                <p className="flex items-center gap-2 font-medium text-foreground">
                  <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin text-primary" />
                  {working.trigger === "test" ? "A sample is being made" : "A video is being made"}
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {working.step_label ? `Working on: ${working.step_label}. ` : ""}It takes a few minutes.
                </p>
                <Link
                  to={`/automations/runs/${working.id}`}
                  className="mt-1 inline-block rounded font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  See how it's going
                </Link>
              </div>
            )}
            <ProblemList problems={automation.problems} />
            {(action.error || start.error) && <ErrorNote>{errorText(action.error || start.error)}</ErrorNote>}
            {create && (
              <button
                type="button"
                disabled={start.isPending || Boolean(working) || automation.test_problems.length > 0}
                onClick={() => start.mutate({ kind: "test", length: "short" }, { onSuccess: (run) => navigate(`/automations/runs/${run.id}`) })}
                className={buttonStyles({ variant: "secondary", className: "w-full bg-primary/10 text-primary hover:bg-primary/15" })}
              >
                {start.isPending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
                Make a sample first
              </button>
            )}
            {automation.status === "active" ? (
              <button type="button" disabled={action.isPending} onClick={() => action.mutate({ action: "pause" })} className={buttonStyles({ variant: "secondary", className: "w-full" })}>
                Pause
              </button>
            ) : (
              <button
                type="button"
                disabled={action.isPending || automation.problems.length > 0 || saving}
                onClick={() => action.mutate({ action: "activate" }, { onSuccess: () => navigate("/automations") })}
                className={buttonStyles({ className: "w-full" })}
              >
                {action.isPending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
                Switch on
              </button>
            )}
            <p className="text-xs text-pretty text-muted-foreground">
              Switch on starts the schedule: the first video is made before the next day you ticked. A sample is made now and never posted.
            </p>
          </div>
        </section>
      </aside>
    </div>
  );
}

export default function AutomationSetup() {
  const enabled = useAutomationsEnabled();
  const { automationId } = useParams();
  const automation = useAutomation(automationId);
  // A link to a part of the page (More settings' "Add characters in the setup") opens at it once the page is there.
  const loaded = automation.isSuccess;
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (loaded && id) document.getElementById(id)?.scrollIntoView();
  }, [loaded]);
  if (!enabled) return <Navigate to="/dashboard" replace />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/automations" aria-label="Back to Automations" className={buttonStyles({ variant: "secondary", size: "icon" })}>
            <ChevronLeft aria-hidden="true" className="size-4" />
          </Link>
          <h2 className="text-lg font-semibold text-foreground">{automation.data?.status === "draft" ? "New automation" : "Edit automation"}{automation.data ? ` · ${automation.data.name}` : ""}</h2>
        </div>
        {automation.data && <DeleteAutomation automation={automation.data} then="/automations" label />}
      </div>
      {automation.data?.kind === "create" && <NineSteps links />}
      {automation.isPending ? (
        <div aria-busy="true" className="h-96 animate-pulse rounded-xl border border-border bg-card" />
      ) : automation.isError ? (
        <ErrorNote>{automation.error.message}</ErrorNote>
      ) : (
        <SetupForm key={automation.data.id} automation={automation.data} />
      )}
    </div>
  );
}
