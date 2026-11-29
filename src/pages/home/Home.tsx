//images
import infoImage from "../..//assets/icons/info.svg";
import userImage from "../..//assets/icons/add-users.svg";
//components
import Button from "../../components/ui/Button.tsx";
import Conditonal from "../../components/Conditonal.tsx";
//hooks
import { useState, useEffect } from "react";
//home
import Popup from "./Popup.tsx";
import Card from "./Card.tsx";
//helper
import { getRondomArray, getStructGame } from "../../helper/helper.ts";
import { useNavigate } from "react-router-dom";
import { getItem, setItem } from "../../helper/localStorage.js";
import Info from "./Info.tsx";
import { gameRule } from "../../helper/staticVar.ts";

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
  const [isPopup, setIsPopup] = useState({
    info: false,
    addUser: false,
    EditUser: false,
  });

  const [users, setUsers] = useState<string[]>(loadSavedUsers);
  const [user, setUser] = useState("");
  const [error, setError] = useState("");
  const [indexEdit, setIndexEdit] = useState(0);

  useEffect(() => {
    setItem("users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (isPopup.EditUser) {
      setUser(users[indexEdit] || "");
      setError("");
    }
  }, [isPopup.EditUser, indexEdit, users]);

  const handleStartClick = () => {
    const randomUsers = getRondomArray(users);
    const rules = getRondomArray(
      gameRule.concat(Array(users.length - 3).fill("citizen"))
    );
    const game = getStructGame(randomUsers, rules);
    navigate("/start", {
      state: { game, users: randomUsers },
    });
  };

  const openAddPopup = () => {
    setUser("");
    setError("");
    setIsPopup({ ...isPopup, addUser: true });
  };

  const closeUserPopup = (key: "addUser" | "EditUser") => {
    setIsPopup({ ...isPopup, [key]: false });
    setUser("");
    setError("");
  };

  const saveUser = (mode: "add" | "edit") => {
    const trimmed = user.trim();
    if (!trimmed) {
      setError("يرجى إدخال اسم لاعب صحيح");
      return;
    }

    const isDuplicate = users.some(
      (existingUser, index) =>
        existingUser.trim() === trimmed &&
        (mode === "add" || index !== indexEdit)
    );
    if (isDuplicate) {
      setError("هذا الاسم موجود بالفعل");
      return;
    }

    if (mode === "add") {
      setUsers([...users, trimmed]);
      setIsPopup({ ...isPopup, addUser: false });
    } else {
      setUsers(
        users.map((existingUser, index) =>
          index === indexEdit ? trimmed : existingUser
        )
      );
      setIsPopup({ ...isPopup, EditUser: false });
    }
    setUser("");
    setError("");
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    mode: "add" | "edit"
  ) => {
    if (e.key === "Enter") {
      saveUser(mode);
    }
  };
  return (
    <div className="container p-4 mx-auto ">
      <div className="flex items-center gap-5">
        <button onClick={() => setIsPopup({ ...isPopup, info: true })}>
          <img className="size-16" src={infoImage} alt="" />
        </button>
        <h1 className="text-center">
          لعبة "مافيا" هي لعبة جماعية حيث يحاول الفريق كشف المافيا قبل أن يقضي
          عليهم.
        </h1>
      </div>
      <Conditonal condtion={users.length > 0}>
        <div className="grid grid-cols-1 gap-5 mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((e: string, i: number) => (
            <Card
              name={e}
              key={i}
              handleDelete={() => {
                setUsers([...users].filter((_, index) => i !== index));
              }}
              handleEdit={() => {
                setIndexEdit(i);
                setIsPopup({ ...isPopup, EditUser: true });
              }}
            />
          ))}
        </div>
      </Conditonal>
      {/* start button */}
      <div className="flex mt-16">
        <Button
          className="w-full rounded-l-none"
          disabled={users.length < 4}
          text="بدا"
          handleClick={handleStartClick}
        />

        <button onClick={openAddPopup}>
          <img
            src={userImage}
            alt=""
            className=" bg-main-100 hover:bg-main-100/70 rounded-l-2xl h-[40px]"
          />
        </button>
      </div>
      {/* Popup Add */}
      <Conditonal condtion={isPopup.addUser}>
        <Popup
          className="translate-y-[80%]"
          handleClose={() => closeUserPopup("addUser")}
          title="اضافه لاعب"
          handleClick={() => saveUser("add")}
        >
          <input
            className="w-full p-2 bg-transparent border rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-main-100 border-main-100"
            placeholder="ادخل لاعب"
            value={user}
            onChange={(e) => {
              setUser(e.target.value);
              if (error) setError("");
            }}
            onKeyDown={(e) => handleKeyDown(e, "add")}
            type="text"
            autoFocus={true}
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
        </Popup>
      </Conditonal>
      {/* Popup Edit */}
      <Conditonal condtion={isPopup.EditUser}>
        <Popup
          className="translate-y-[80%]"
          handleClose={() => closeUserPopup("EditUser")}
          title={`تعديل ${users[indexEdit]}`}
          handleClick={() => saveUser("edit")}
        >
          <input
            className="w-full p-2 bg-transparent border rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-main-100 border-main-100"
            placeholder="ادخل لاعب"
            value={user}
            onChange={(e) => {
              setUser(e.target.value);
              if (error) setError("");
            }}
            onKeyDown={(e) => handleKeyDown(e, "edit")}
            type="text"
            autoFocus={true}
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
        </Popup>
      </Conditonal>
      {/* Popup Info */}
      <Conditonal condtion={isPopup.info}>
        <Popup
          handleClose={() => setIsPopup({ ...isPopup, info: false })}
          className="translate-y-[30px]"
          title="شرح اللعبة"
          handleClick={() => setIsPopup({ ...isPopup, info: false })}
        >
          <Info />
        </Popup>
      </Conditonal>
    </div>
  );
}
