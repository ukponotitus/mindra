import { cn } from "../../lib/cn";

/** How a faceless channel is run, and how the setup page is laid out (AUTOMATIONS.md, "The nine steps"): each step is a
 * section of the setup, `id` its anchor. Mindra does steps 2 to 8 for every video; the person picks the niche, approves,
 * and looks at the results. */
export const NINE_STEPS = [
  { id: "niche", label: "Niche" },
  { id: "topics", label: "Topics" },
  { id: "script", label: "Script" },
  { id: "voice", label: "Voiceover" },
  { id: "visuals", label: "Visuals" },
  { id: "editing", label: "Editing" },
  { id: "details", label: "Title and thumbnail" },
  { id: "schedule", label: "Upload schedule" },
  { id: "results", label: "Results" },
] as const;

export type StepId = (typeof NINE_STEPS)[number]["id"];

/** The nine steps as a numbered strip: links to the setup's sections, or (on the New automation page, `current`) where
 * the person is. */
export default function NineSteps({ current, links = false }: { current?: StepId; links?: boolean }) {
  return (
    <nav aria-label="The nine steps">
      <ol className="flex flex-wrap gap-1.5">
        {NINE_STEPS.map((step, index) => {
          const active = step.id === current;
          const body = (
            <>
              <span className="tabular-nums">{index + 1}</span> {step.label}
            </>
          );
          const className = cn(
            "inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
            active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
            links && "transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          );
          return (
            <li key={step.id}>
              {links ? (
                <a href={`#${step.id}`} className={className}>
                  {body}
                </a>
              ) : (
                <span className={className} aria-current={active ? "step" : undefined}>
                  {body}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
