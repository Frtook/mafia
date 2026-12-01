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
import { createNewGameState } from "../../helper/helper.ts";
import { getItem, setItem } from "../../helper/localStorage.ts";

type UserModalMode = "add" | "edit" | null;

function formatRemainingPlayers(count: number): string {
  if (count === 1) return "أضف لاعباً واحداً على الأقل";
  if (count === 2) return "أضف لاعبين اثنين على الأقل";
  return `أضف ${count} لاعبين على الأقل`;
}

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
    navigate("/start", {
      state: createNewGameState(users),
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
      setError("اكتب اسم اللاعب أولاً");
      return;
    }

    const isDuplicate = users.some(
      (existingUser, index) =>
        existingUser.trim() === trimmed &&
        (userModal === "add" || index !== indexEdit)
    );
    if (isDuplicate) {
      setError("هذا الاسم مضاف مسبقاً، اختر اسماً آخر");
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
    userModal === "add" ? "إضافة لاعب" : `تعديل اسم ${users[indexEdit]}`;
  const remainingCount = Math.max(0, 4 - users.length);
  const isReady = users.length >= 4;

  return (
    <main className="mx-auto flex h-dvh w-full max-w-3xl flex-col gap-4 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:gap-6 sm:py-6">
      <header className="flex shrink-0 items-start justify-between gap-3 border-b border-surface-border pb-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 ring-1 ring-white/20 sm:size-14">
            <img src={mafiaImage} alt="" className="size-8 sm:size-9" />
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl font-bold text-ink-primary sm:text-3xl">
              لعبة مافيا
            </h1>
            <p className="text-xs leading-relaxed text-ink-secondary sm:text-base">
              لعبة الخداع والاستنتاج الجماعي — اكشفوا المافيا قبل أن يقضي عليكم.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowInfo(true)}
          aria-label="قواعد اللعبة"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-surface-border bg-surface-card px-3 py-2 text-sm font-medium text-ink-primary transition-colors hover:bg-surface-elevated"
        >
          <img className="size-5" src={infoImage} alt="" />
          <span className="hidden sm:inline">قواعد اللعبة</span>
        </button>
      </header>

      <section
        aria-labelledby="players-heading"
        className="flex min-h-0 flex-1 flex-col gap-4 rounded-2xl border border-surface-border bg-surface-card/75 p-4 sm:p-6"
      >
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
          <h2
            id="players-heading"
            className="text-base font-bold text-ink-primary sm:text-lg"
          >
            اللاعبون ({users.length})
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              isReady
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-surface-border bg-surface-elevated text-ink-secondary"
            }`}
          >
            <span aria-hidden="true">{isReady ? "✓" : "•"}</span>
            <span>
              {isReady ? "جاهز للبدء" : formatRemainingPlayers(remainingCount)}
            </span>
          </span>
        </div>

        {users.length === 0 ? (
          <output className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-surface-border bg-surface-base/40 p-6 text-center">
            <span className="text-base font-semibold text-ink-primary">
              لا يوجد لاعبون بعد
            </span>
            <span className="max-w-xs text-sm text-ink-secondary">
              أضف 4 لاعبين على الأقل لتوزيع الأدوار وبدء اللعب.
            </span>
            <Button
              variant="outline"
              handleClick={openAddModal}
              className="mt-1"
            >
              إضافة أول لاعب
            </Button>
          </output>
        ) : (
          <ScrollArea className="min-h-0 flex-1">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {users.map((name, index) => (
                <Card
                  name={name}
                  key={name}
                  handleDelete={() =>
                    setUsers(
                      users.filter((_, itemIndex) => itemIndex !== index)
                    )
                  }
                  handleEdit={() => openEditModal(index)}
                />
              ))}
            </div>
          </ScrollArea>
        )}
      </section>

      <div className="flex shrink-0 flex-row gap-3">
        <Button
          className="flex-1"
          disabled={!isReady}
          handleClick={handleStartClick}
        >
          ابدأ اللعبة
        </Button>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl border border-main-100/50 bg-main-100/10 px-4 py-2.5 text-sm font-semibold text-main-100 transition-colors hover:bg-main-100/20 sm:px-5 sm:text-base"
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
            className="mb-2 block text-sm font-medium text-ink-secondary"
          >
            اسم اللاعب
          </label>
          <input
            ref={inputRef}
            id={inputId}
            className="w-full rounded-xl border border-surface-border bg-surface-elevated px-4 py-3 text-base text-ink-primary transition-colors placeholder:text-ink-secondary/60 focus:border-main-100"
            placeholder="اكتب اسم اللاعب..."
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
              className="mt-2 flex items-center gap-2 text-sm text-rose-300"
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
