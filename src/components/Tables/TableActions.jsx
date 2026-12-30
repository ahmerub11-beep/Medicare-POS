import { Eye, Pencil, Trash2 } from "lucide-react";

function TableActions({
  onView,
  onEdit,
  onDelete,
  viewLabel = "View",
  editLabel = "Edit",
  deleteLabel = "Delete",
}) {
  const actions = [
    { handler: onView, label: viewLabel, Icon: Eye, variant: "secondary" },
    { handler: onEdit, label: editLabel, Icon: Pencil, variant: "secondary" },
    { handler: onDelete, label: deleteLabel, Icon: Trash2, variant: "danger" },
  ].filter((action) => typeof action.handler === "function");

  if (actions.length === 0) return null;

  return (
    <div className="d-flex align-items-center justify-content-end gap-1">
      {actions.map(({ handler, label, Icon, variant }) => (
        <button
          key={label}
          type="button"
          className={`btn btn-outline-${variant} btn-sm`}
          onClick={handler}
          aria-label={label}
          title={label}
        >
          <Icon size={16} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

export default TableActions;
