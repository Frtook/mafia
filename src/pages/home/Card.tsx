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
    <div className="flex items-center justify-between gap-10 p-4 border-2 rounded-2xl border-main-100">
      <img src={userImage} alt="" />
      <p>{name}</p>
      <div className="flex gap-5">
        <img src={editImage} onClick={handleEdit} className="size-7" alt="" />
        <img
          src={deleteImage}
          onClick={handleDelete}
          className="size-7"
          alt=""
        />
      </div>
    </div>
  );
}
