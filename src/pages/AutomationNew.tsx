import { useId, useState } from "react";
import { Check, ChevronLeft, LoaderCircle } from "lucide-react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import NineSteps from "../components/automations/NineSteps";
import StartFromChannel from "../components/automations/StartFromChannel";
import { ErrorNote } from "../components/automations/parts";
import { inputClass, Tag } from "../components/automations/widgets";
import { buttonStyles } from "../components/ui/button";
import { ApiError } from "../lib/api";
import { useAutomationsEnabled, useChannelStart, useCreateAutomation, usePresets, type Preset } from "../lib/automations";
import { cn } from "../lib/cn";

// "Something else": any niche, typed here.
const OWN_NICHE = "images_voice";

function NicheCard({ preset, active, onChoose }: { preset: Preset; active: boolean; onChoose: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onChoose}
      className={cn(
        "relative flex h-full w-full flex-col rounded-xl border bg-card p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        active ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-primary/40",
      )}
    >
      {active && (
        <span className="absolute top-3 right-3 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check aria-hidden="true" className="size-3.5" />
        </span>
      )}
      <span className="pr-8 font-semibold text-foreground">{preset.name}</span>
      <span className="mt-1 flex-1 text-sm text-pretty text-muted-foreground">{preset.description}</span>
      {preset.examples.length > 0 && <span className="mt-2 text-xs text-pretty text-muted-foreground">For example: {preset.examples.join(" · ")}</span>}
      {preset.tags.length > 0 && (
        <span className="mt-3 flex flex-wrap gap-1.5">
          {preset.tags.map((tag) => (
            <Tag key={tag} label={tag} />
          ))}
        </span>
      )}
    </button>
  );
}

/** New automation, step 1 of the nine: pick a niche. Each niche is a template that starts the rest (its tone, length,
 * look, schedule and first topics), all changeable in the setup; "Something else" takes the niche typed here. Choosing
 * one makes a draft (nothing runs) and opens its setup. Where the API offers it, "Start from a channel" drafts one from
 * a YouTube channel's link instead, and the two that post what the workspace already has sit apart, below. */
export default function AutomationNew() {
  const enabled = useAutomationsEnabled();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const presets = usePresets();
  const create = useCreateAutomation();
  const fromChannel = useChannelStart(enabled);
  const [niche, setNiche] = useState("");
  const [tried, setTried] = useState(false);
  const nicheId = useId();
  const chosen = params.get("template");
  const offered = (presets.data ?? []).filter((preset) => !preset.hidden);
  const niches = offered.filter((preset) => preset.kind === "create");
  const own = offered.filter((preset) => preset.kind !== "create");
  const template = offered.find((preset) => preset.id === chosen) ?? null;
  const typed = niche.split(/\s+/).filter(Boolean).join(" ");
  const needsNiche = template?.id === OWN_NICHE && !typed;

  if (!enabled) return <Navigate to="/dashboard" replace />;

  const start = () => {
    setTried(true);
    if (!template || create.isPending || needsNiche) return;
    create.mutate(
      template.id === OWN_NICHE ? { preset: template.id, name: typed.slice(0, 120), config: { content: { niche: typed.slice(0, 300) } } } : { preset: template.id },
      { onSuccess: (automation) => navigate(`/automations/${automation.id}/setup`) },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/automations" aria-label="Back to Automations" className={buttonStyles({ variant: "secondary", size: "icon" })}>
          <ChevronLeft aria-hidden="true" className="size-4" />
        </Link>
        <h2 className="text-lg font-semibold text-foreground">New automation</h2>
      </div>

      <div className="space-y-3">
        <h3 className="text-2xl font-semibold text-balance text-foreground">Step 1: pick a niche</h3>
        <p className="max-w-3xl text-sm text-pretty text-muted-foreground">
          An automation runs a faceless channel for you. You pick what it&apos;s about; then for each video Mindra finds the
          topic, writes the script, records the voiceover, makes the visuals, writes the title and thumbnail, and posts it
          on your schedule. You approve each one, and see how they do.
        </p>
        <NineSteps current="niche" />
      </div>

      {fromChannel && (
        <>
          <StartFromChannel presets={niches} />
          <p className="text-sm font-medium text-muted-foreground">Or pick a niche</p>
        </>
      )}

      {presets.isError && <ErrorNote>{presets.error.message}</ErrorNote>}
      {create.error && <ErrorNote>{create.error instanceof ApiError ? create.error.message : "Mindra couldn't start the automation. Try again."}</ErrorNote>}

      {presets.isPending ? (
        <div aria-busy="true" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <p role="status" className="sr-only">
            Loading niches
          </p>
          {[0, 1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="h-40 animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </div>
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" role="radiogroup" aria-label="Niches">
            {niches.map((preset) => (
              <li key={preset.id}>
                <NicheCard preset={preset} active={chosen === preset.id} onChoose={() => setParams({ template: preset.id }, { replace: true })} />
              </li>
            ))}
          </ul>
          {template?.id === OWN_NICHE && (
            <div className="max-w-xl">
              <label htmlFor={nicheId} className="mb-2 block text-sm font-medium text-foreground">
                What will the channel be about?
              </label>
              <input
                id={nicheId}
                value={niche}
                onChange={(event) => setNiche(event.target.value)}
                maxLength={300}
                autoFocus
                placeholder="e.g. Football tactics explained, or Easy Nigerian recipes"
                aria-invalid={tried && needsNiche}
                className={inputClass}
              />
              {tried && needsNiche && <p className="mt-1.5 text-sm text-red-600">Say what the channel is about.</p>}
            </div>
          )}

          {own.length > 0 && (
            <section aria-labelledby="own-videos" className="space-y-3 border-t border-border pt-6">
              <div>
                <h3 id="own-videos" className="font-semibold text-foreground">
                  Already have videos?
                </h3>
                <p className="text-sm text-muted-foreground">Post what you have on a schedule, with a title and caption written for each. No credits.</p>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" role="radiogroup" aria-label="Post what you have">
                {own.map((preset) => (
                  <li key={preset.id}>
                    <NicheCard preset={preset} active={chosen === preset.id} onChoose={() => setParams({ template: preset.id }, { replace: true })} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
        <p className="text-sm text-muted-foreground tabular-nums">
          {template ? (
            template.kind === "create" ? (
              <>
                <span className="font-semibold text-foreground">{template.id === OWN_NICHE ? typed || "Your own niche" : template.name}</span> · about{" "}
                {template.credits_per_video} credits per {template.config.content.minutes}-minute video
              </>
            ) : (
              <>
                <span className="font-semibold text-foreground">{template.name}</span> · posts what you already have, no credits
              </>
            )
          ) : (
            "Pick a niche to continue."
          )}
        </p>
        <div className="flex gap-2">
          <Link to="/automations" className={buttonStyles({ variant: "secondary" })}>
            Cancel
          </Link>
          <button type="button" disabled={!template || create.isPending} onClick={start} className={buttonStyles()}>
            {create.isPending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
