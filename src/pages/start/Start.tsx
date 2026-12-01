// images
import likeImage from "../../assets/icons/like.svg";
import disLikeImage from "../../assets/icons/dislike.svg";
// hooks
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// helper
import { gameRule } from "../../helper/staticVar";
import { Person } from "../../helper/interfase";
import { getRoleImage, getMafiaName, getRoleLabel } from "../../helper/helper";
// components
import Button from "../../components/ui/Button";
import GameHeader from "../../components/ui/GameHeader";
import List from "./List";

type InspectorResult = "mafia" | "not_mafia" | null;

const ROLE_TEXT_COLORS: Record<string, string> = {
  mafia: "text-rose-300",
  physician: "text-main-100",
  inspector: "text-emerald-300",
};

export default function Start() {
  const location = useLocation();
  const navigate = useNavigate();
  const [gameStruct, setGameStruct] = useState<Person[]>(location.state.game);
  const users = location.state.users as string[];
  const allUsers = (location.state.allUsers as string[] | undefined) ?? users;
  const round = (location.state.round as number | undefined) ?? 1;
  const [next, setNext] = useState(0);
  const [show, setShow] = useState(false);
  const [inspectorResult, setInspectorResult] = useState<InspectorResult>(null);
  const [hasSelectedTarget, setHasSelectedTarget] = useState(false);
  const [readyCitizenTurn, setReadyCitizenTurn] = useState<number | null>(null);

  const currentUser = gameStruct[next];
  const mafiaName = useMemo(() => getMafiaName(gameStruct), [gameStruct]);
  const hasNightAction = gameRule.includes(currentUser.rule);
  const citizenReady = readyCitizenTurn === next;
  const canProceed =
    show && (hasNightAction ? hasSelectedTarget : citizenReady);
  const roleColorClass =
    ROLE_TEXT_COLORS[currentUser.rule] ?? "text-ink-primary";

  useEffect(() => {
    if (!show || currentUser.rule !== "citizen") {
      return;
    }

    // Delay Next button for 3 seconds after revealing a citizen role so onlookers cannot infer it
    const timerId = window.setTimeout(() => {
      setReadyCitizenTurn(next);
    }, 3000);

    return () => window.clearTimeout(timerId);
  }, [show, currentUser.rule, next]);

  function handleSelectTarget(target: string) {
    setGameStruct((prev) =>
      prev.map((person, index) =>
        index === next ? { ...person, target } : person
      )
    );
    setHasSelectedTarget(true);

    // Inspector can only inspect one target per round
    if (currentUser.rule === "inspector" && inspectorResult === null) {
      setInspectorResult(target === mafiaName ? "mafia" : "not_mafia");
    }
  }

  function handleClickSubmit() {
    if (next === users.length - 1) {
      navigate("/status", {
        state: { gameStruct, allUsers, round },
      });
      return;
    }

    setNext((prev) => prev + 1);
    setShow(false);
    setInspectorResult(null);
    setHasSelectedTarget(false);
    setReadyCitizenTurn(null);
  }

  return (
    <div className="mx-auto flex h-dvh w-full max-w-lg flex-col gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:gap-5 sm:py-6">
      <GameHeader
        round={round}
        statusLabel={`اللاعب ${next + 1} من ${users.length}`}
        confirmOnLeave
      />

      <main className="animate-reveal flex min-h-0 flex-1 flex-col gap-4 rounded-2xl border border-surface-border bg-surface-card p-4 text-center sm:p-6">
        <div className="shrink-0 space-y-1">
          <p className="text-xs text-ink-secondary sm:text-sm">
            مرّر الهاتف إلى اللاعب
          </p>
          <h1 className="text-2xl font-bold text-main-100 sm:text-3xl">
            {currentUser.user}
          </h1>
        </div>

        {!show ? (
          <div className="flex w-full flex-1 flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-surface-border bg-surface-base/40 p-6">
            <p className="text-sm leading-relaxed text-ink-secondary">
              تأكد أن أحداً لا ينظر إلى الشاشة قبل كشف دورك.
            </p>
            <Button
              className="w-full sm:w-auto"
              variant="outline"
              handleClick={() => setShow(true)}
            >
              إظهار الدور
            </Button>
          </div>
        ) : (
          <div className="animate-reveal flex min-h-0 w-full flex-1 flex-col items-center gap-3">
            <div className="flex w-full shrink-0 items-center justify-center gap-3 rounded-xl border border-surface-border bg-surface-base/50 px-4 py-2.5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-slate-100 p-2 ring-2 ring-white/20">
                <img
                  className="size-7"
                  src={getRoleImage(currentUser.rule)}
                  alt={getRoleLabel(currentUser.rule)}
                />
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-secondary">دورك السري</p>
                <p
                  className={`text-xl font-bold sm:text-2xl ${roleColorClass}`}
                >
                  {getRoleLabel(currentUser.rule)}
                </p>
              </div>
            </div>

            {inspectorResult !== null && (
              <output
                className={`flex w-full shrink-0 items-center justify-center gap-2.5 rounded-xl border px-3 py-2 ${
                  inspectorResult === "mafia"
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                    : "border-rose-500/40 bg-rose-500/10 text-rose-200"
                }`}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 p-1">
                  <img
                    src={inspectorResult === "mafia" ? likeImage : disLikeImage}
                    className="size-5"
                    alt=""
                  />
                </span>
                <span className="text-sm font-semibold">
                  {inspectorResult === "mafia"
                    ? "تم الكشف: هذا اللاعب هو المافيا!"
                    : "بريء: هذا اللاعب ليس المافيا"}
                </span>
              </output>
            )}

            {hasNightAction ? (
              <List
                key={`${round}-${next}`}
                users={users}
                rule={currentUser.rule}
                currentUser={currentUser.user}
                disabled={
                  currentUser.rule === "inspector" && inspectorResult !== null
                }
                sendTo={handleSelectTarget}
              />
            ) : (
              <div className="flex flex-1 items-center justify-center px-4">
                <p className="text-sm leading-relaxed text-ink-secondary">
                  راقب نقاش اللاعبين بتركيز وساعد فريقك في كشف المافيا عند
                  التصويت.
                </p>
              </div>
            )}
          </div>
        )}

        <Button
          className="w-full shrink-0"
          disabled={!canProceed}
          handleClick={handleClickSubmit}
        >
          {next === users.length - 1 ? "عرض نتيجة الليل" : "التالي"}
        </Button>
      </main>
    </div>
  );
}
