import editImage from "../../assets/icons/edit.svg";
import userImage from "../../assets/icons/User.svg";
import deleteImage from "../../assets/icons/delete.svg";

interface CardProps {
  name: string;
  handleDelete: () => void;
  handleEdit: () => void;
}

export default function Card({ name, handleDelete, handleEdit }: CardProps) {
  return (
    <div className="flex items-center justify-between gap-3 p-3.5 transition-colors border rounded-xl border-surface-border bg-surface-card hover:border-main-100/50">
      <div className="flex items-center min-w-0 gap-3">
        <img src={userImage} alt="" className="size-9 shrink-0" />
        <p className="text-base font-medium truncate text-ink-primary">
          {name}
        </p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={handleEdit}
          aria-label={`تعديل ${name}`}
          className="inline-flex items-center justify-center transition-colors rounded-lg size-10 hover:bg-main-100/15"
        >
          <img src={editImage} className="size-5" alt="" />
        </button>
        <button
          type="button"
          onClick={handleDelete}
          aria-label={`حذف ${name}`}
          className="inline-flex items-center justify-center transition-colors rounded-lg size-10 hover:bg-rose-500/15"
        >
          <img src={deleteImage} className="size-5" alt="" />
        </button>
      </div>
    </div>
  );
}
