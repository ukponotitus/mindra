import { Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
import ConfirmDialog from "../ui/ConfirmDialog";
import { buttonStyles } from "../ui/button";
import { useDeleteAutomation, type Automation } from "../../lib/automations";

/** Delete an automation, after asking: the bin on its card, on its setup and at the foot of its page. Nothing it made
 * goes with it. `then` is where to go afterwards (the Automations page when the automation's own page is open). */
export default function DeleteAutomation({ automation, then, label = false }: { automation: Pick<Automation, "id" | "name" | "status">; then?: string; label?: boolean }) {
  const remove = useDeleteAutomation();
  const navigate = useNavigate();
  const draft = automation.status === "draft";
  return (
    <ConfirmDialog
      trigger={
        <button
          type="button"
          disabled={remove.isPending}
          aria-label={label ? undefined : `Delete ${automation.name}`}
          title={label ? undefined : "Delete"}
          className={buttonStyles({
            variant: "ghost",
            size: label ? "sm" : "icon",
            className: label ? "text-red-700 hover:text-red-800" : "size-9 hover:bg-red-50 hover:text-red-600",
          })}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          {label && "Delete"}
        </button>
      }
      title={`Delete ${automation.name}?`}
      description={
        draft
          ? "It hasn't been switched on, so nothing has been made or posted. This can't be undone."
          : "No more videos will be made. Videos it already made stay in Motion Studio and the Content Library, and posts already scheduled still go out. This can't be undone."
      }
      confirmLabel="Delete automation"
      onConfirm={() => remove.mutate(automation.id, { onSuccess: () => then && navigate(then) })}
    />
  );
}
