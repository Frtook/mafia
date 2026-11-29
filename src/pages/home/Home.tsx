//images
import infoImage from "../../assets/icons/info.svg";
import userImage from "../../assets/icons/add-users.svg";
//components
import Button from "../../components/ui/Button.tsx";
//hooks
import { useState, useEffect } from "react";
//home
import Popup from "./Popup.tsx";
import Card from "./Card.tsx";
import Info from "./Info.tsx";
//helper
import { shuffleArray, getStructGame } from "../../helper/helper.ts";
import { useNavigate } from "react-router-dom";
import { getItem, setItem } from "../../helper/localStorage.ts";
import { gameRule } from "../../helper/staticVar.ts";

type UserModalMode = "add" | "edit" | null;

function loadSavedUsers(): string[] {
  try {
    const parsed: unknown = JSON.parse(getItem("users") || "[]");
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const validUsers: string[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "string") continue;
      const trimmed = entry.trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        validUsers.push(trimmed);
      }
    }
    return validUsers;
  } catch {
    return [];
  }
}

export default function Home() {
  const navigate = useNavigate();
  const [showInfo, setShowInfo] = useState(false);
  const [userModal, setUserModal] = useState<UserModalMode>(null);

  const [users, setUsers] = useState<string[]>(loadSavedUsers);
  const [user, setUser] = useState("");
  const [error, setError] = useState("");
  const [indexEdit, setIndexEdit] = useState(0);

  useEffect(() => {
    setItem("users", JSON.stringify(users));
  }, [users]);

  const handleStartClick = () => {
    const randomUsers = shuffleArray(users);
    const rules = shuffleArray(
      gameRule.concat(Array(users.length - 3).fill("citizen"))
    );
    const game = getStructGame(randomUsers, rules);
    navigate("/start", {
      state: { game, users: randomUsers },
    });
  };

  const openAddModal = () => {
    setUser("");
    setError("");
    setUserModal("add");
  };

  const openEditModal = (index: number) => {
    setIndexEdit(index);
    setUser(users[index] || "");
    setError("");
    setUserModal("edit");
  };

  const closeUserModal = () => {
    setUserModal(null);
    setUser("");
    setError("");
  };

  const handleSaveUser = () => {
    if (!userModal) return;

    const trimmed = user.trim();
    if (!trimmed) {
      setError("يرجى إدخال اسم لاعب صحيح");
      return;
    }

    const isDuplicate = users.some(
      (existingUser, index) =>
        existingUser.trim() === trimmed &&
        (userModal === "add" || index !== indexEdit)
    );
    if (isDuplicate) {
      setError("هذا الاسم موجود بالفعل");
      return;
    }

    if (userModal === "add") {
      setUsers([...users, trimmed]);
    } else {
      setUsers(
        users.map((existingUser, index) =>
          index === indexEdit ? trimmed : existingUser
        )
      );
    }
    closeUserModal();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSaveUser();
    }
  };

  const modalTitle =
    userModal === "add" ? "اضافه لاعب" : `تعديل ${users[indexEdit]}`;

  return (
    <div className="container p-4 mx-auto ">
      <div className="flex items-center gap-5">
        <button onClick={() => setShowInfo(true)}>
          <img className="size-16" src={infoImage} alt="" />
        </button>
        <h1 className="text-center">
          لعبة "مافيا" هي لعبة جماعية حيث يحاول الفريق كشف المافيا قبل أن يقضي
          عليهم.
        </h1>
      </div>
      {users.length > 0 && (
        <div className="grid grid-cols-1 gap-5 mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((name, index) => (
            <Card
              name={name}
              key={`${name}-${index}`}
              handleDelete={() =>
                setUsers(users.filter((_, itemIndex) => itemIndex !== index))
              }
              handleEdit={() => openEditModal(index)}
            />
          ))}
        </div>
      )}
      {/* start button */}
      <div className="flex mt-16">
        <Button
          className="w-full rounded-l-none"
          disabled={users.length < 4}
          text="بدا"
          handleClick={handleStartClick}
        />

        <button onClick={openAddModal}>
          <img
            src={userImage}
            alt=""
            className=" bg-main-100 hover:bg-main-100/70 rounded-l-2xl h-[40px]"
          />
        </button>
      </div>
      {userModal && (
        <Popup
          className="translate-y-[80%]"
          handleClose={closeUserModal}
          title={modalTitle}
          handleClick={handleSaveUser}
        >
          <input
            className="w-full p-2 bg-transparent border rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-main-100 border-main-100"
            placeholder="ادخل لاعب"
            value={user}
            onChange={(e) => {
              setUser(e.target.value);
              if (error) setError("");
            }}
            onKeyDown={handleKeyDown}
            type="text"
            autoFocus={true}
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
        </Popup>
      )}
      {showInfo && (
        <Popup
          handleClose={() => setShowInfo(false)}
          className="translate-y-[30px]"
          title="شرح اللعبة"
          handleClick={() => setShowInfo(false)}
        >
          <Info />
        </Popup>
      )}
    </div>
  );
}
