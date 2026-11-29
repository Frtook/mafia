// images
import infoImage from "../../assets/icons/info.svg";
import userImage from "../../assets/icons/add-users.svg";
import mafiaImage from "../../assets/icons/mafia.svg";
// components
import Button from "../../components/ui/Button.tsx";
import ScrollArea from "../../components/ui/ScrollArea.tsx";
// hooks
import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
// home
import Popup from "./Popup.tsx";
import Card from "./Card.tsx";
import Info from "./Info.tsx";
// helper
import { shuffleArray, getStructGame } from "../../helper/helper.ts";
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
  const inputId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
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
    userModal === "add" ? "إضافة لاعب" : `تعديل ${users[indexEdit]}`;
  const remainingCount = Math.max(0, 4 - users.length);
  const isReady = users.length >= 4;

  return (
    <main className="flex flex-col w-full max-w-3xl gap-4 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] mx-auto h-dvh sm:py-6 sm:gap-6">
      <header className="flex items-start justify-between gap-3 pb-4 border-b shrink-0 border-surface-border">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center justify-center rounded-2xl size-12 sm:size-14 bg-slate-100 ring-1 ring-white/20 shrink-0">
            <img src={mafiaImage} alt="" className="size-8 sm:size-9" />
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl font-bold sm:text-3xl text-ink-primary">
              لعبة مافيا
            </h1>
            <p className="text-xs leading-relaxed sm:text-base text-ink-secondary">
              تحدي الخداع والاستنتاج الجماعي — اكتشفوا المافيا قبل أن يقضي
              عليكم.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowInfo(true)}
          aria-label="قواعد اللعبة"
          className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 text-sm font-medium transition-colors border rounded-xl border-surface-border bg-surface-card text-ink-primary hover:bg-surface-elevated shrink-0"
        >
          <img className="size-5" src={infoImage} alt="" />
          <span className="hidden sm:inline">قواعد اللعبة</span>
        </button>
      </header>

      <section
        aria-labelledby="players-heading"
        className="flex flex-col flex-1 min-h-0 gap-4 p-4 border rounded-2xl sm:p-6 border-surface-border bg-surface-card/75"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <h2 id="players-heading" className="text-base font-bold sm:text-lg text-ink-primary">
            اللاعبون ({users.length})
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full border ${
              isReady
                ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                : "bg-surface-elevated text-ink-secondary border-surface-border"
            }`}
          >
            <span aria-hidden="true">{isReady ? "✓" : "•"}</span>
            <span>
              {isReady
                ? "جاهز للبدء"
                : `أضف ${remainingCount} ${
                    remainingCount === 1 ? "لاعب" : "لاعبين"
                  } على الأقل`}
            </span>
          </span>
        </div>

        {users.length === 0 ? (
          <div
            role="status"
            className="flex flex-col items-center justify-center flex-1 gap-3 p-6 text-center border border-dashed rounded-xl border-surface-border bg-surface-base/40"
          >
            <p className="text-base font-semibold text-ink-primary">
              لا يوجد لاعبون بعد
            </p>
            <p className="max-w-xs text-sm text-ink-secondary">
              أضف 4 لاعبين على الأقل ليتم توزيع الأدوار وبدء الجولة.
            </p>
            <Button
              text="إضافة أول لاعب"
              variant="outline"
              handleClick={openAddModal}
              className="mt-1"
            />
          </div>
        ) : (
          <ScrollArea className="flex-1 min-h-0">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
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
          </ScrollArea>
        )}
      </section>

      <div className="flex flex-row gap-3 shrink-0">
        <Button
          className="flex-1"
          disabled={!isReady}
          text="ابدأ اللعبة"
          handleClick={handleStartClick}
        />
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 sm:px-5 py-2.5 text-sm sm:text-base font-semibold transition-colors border rounded-xl border-main-100/50 bg-main-100/10 text-main-100 hover:bg-main-100/20 shrink-0"
        >
          <img src={userImage} alt="" className="size-5" />
          <span>إضافة لاعب</span>
        </button>
      </div>

      <Popup
        open={userModal !== null}
        handleClose={closeUserModal}
        title={modalTitle}
        handleClick={handleSaveUser}
        confirmText={userModal === "edit" ? "حفظ التعديل" : "إضافة"}
        initialFocusRef={inputRef}
      >
        <div>
          <label
            htmlFor={inputId}
            className="block mb-2 text-sm font-medium text-ink-secondary"
          >
            اسم اللاعب
          </label>
          <input
            ref={inputRef}
            id={inputId}
            className="w-full px-4 py-3 text-base transition-colors border rounded-xl bg-surface-elevated text-ink-primary placeholder:text-ink-secondary/60 border-surface-border focus:border-main-100"
            placeholder="مثال: أحمد"
            value={user}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            onChange={(e) => {
              setUser(e.target.value);
              if (error) setError("");
            }}
            onKeyDown={handleKeyDown}
            type="text"
          />
          {error && (
            <p
              id={errorId}
              role="alert"
              className="flex items-center gap-2 mt-2 text-sm text-rose-300"
            >
              <span aria-hidden="true">⚠</span>
              <span>{error}</span>
            </p>
          )}
        </div>
      </Popup>

      <Popup
        open={showInfo}
        handleClose={() => setShowInfo(false)}
        title="قواعد اللعبة"
        handleClick={() => setShowInfo(false)}
        confirmText="فهمت"
      >
        <Info />
      </Popup>
    </main>
  );
}
