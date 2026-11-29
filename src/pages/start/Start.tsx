// images
import homeImage from "../../assets/icons/home.svg";
import likeImage from "../../assets/icons/like.svg";
import disLikeImage from "../../assets/icons/dislike.svg";
// hooks
import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
// helper
import { gameRule } from "../../helper/staticVar";
import { Person } from "../../helper/interfase";
import {
  getRoleImage,
  getMafiaName,
  getRoleLabel,
} from "../../helper/helper";
// components
import Button from "../../components/ui/Button";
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
  const [next, setNext] = useState(0);
  const [show, setShow] = useState(false);
  const [inspectorResult, setInspectorResult] = useState<InspectorResult>(null);
  const [hasSelectedTarget, setHasSelectedTarget] = useState(false);

  const currentUser = gameStruct[next];
  const mafiaName = useMemo(() => getMafiaName(gameStruct), [gameStruct]);
  const hasNightAction = gameRule.includes(currentUser.rule);
  const canProceed = show && (!hasNightAction || hasSelectedTarget);
  const roleColorClass = ROLE_TEXT_COLORS[currentUser.rule] ?? "text-ink-primary";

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
        state: { gameStruct },
      });
      return;
    }

    setNext((prev) => prev + 1);
    setShow(false);
    setInspectorResult(null);
    setHasSelectedTarget(false);
  }

  return (
    <div className="flex flex-col w-full max-w-lg gap-3 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] mx-auto h-dvh sm:py-6 sm:gap-5">
      <header className="flex items-center justify-between gap-4 shrink-0">
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 text-sm font-medium transition-colors border rounded-xl border-surface-border bg-surface-card text-ink-secondary hover:text-ink-primary hover:bg-surface-elevated"
        >
          <img src={homeImage} alt="" className="size-5" />
          <span>الرئيسية</span>
        </Link>

        <span className="px-3 py-1.5 text-xs font-medium border rounded-full border-surface-border bg-surface-card text-ink-secondary">
          لاعب {next + 1} من {users.length}
        </span>
      </header>

      <main className="flex flex-col flex-1 min-h-0 gap-4 p-4 text-center border rounded-2xl sm:p-6 border-surface-border bg-surface-card animate-reveal">
        <div className="space-y-1 shrink-0">
          <p className="text-xs sm:text-sm text-ink-secondary">
            مرّر الهاتف إلى اللاعب
          </p>
          <h1 className="text-2xl font-bold sm:text-3xl text-main-100">
            {currentUser.user}
          </h1>
        </div>

        {!show ? (
          <div className="flex flex-col items-center justify-center flex-1 w-full gap-4 p-6 border border-dashed rounded-xl border-surface-border bg-surface-base/40">
            <p className="text-sm leading-relaxed text-ink-secondary">
              تأكد أن باقي اللاعبين لا ينظرون إلى الشاشة قبل كشف دورك.
            </p>
            <Button
              className="w-full sm:w-auto"
              variant="outline"
              text="إظهار الدور"
              handleClick={() => setShow(true)}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center flex-1 w-full min-h-0 gap-3 animate-reveal">
            <div className="flex items-center justify-center w-full gap-3 px-4 py-2.5 border rounded-xl border-surface-border bg-surface-base/50 shrink-0">
              <div className="flex items-center justify-center p-2 rounded-full bg-slate-100 size-12 ring-2 ring-white/20 shrink-0">
                <img
                  className="size-7"
                  src={getRoleImage(currentUser.rule)}
                  alt={getRoleLabel(currentUser.rule)}
                />
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-secondary">دورك في هذه الجولة</p>
                <p className={`text-xl font-bold sm:text-2xl ${roleColorClass}`}>
                  {getRoleLabel(currentUser.rule)}
                </p>
              </div>
            </div>

            {inspectorResult !== null && (
              <div
                role="status"
                className={`flex items-center justify-center w-full gap-2.5 px-3 py-2 border rounded-xl shrink-0 ${
                  inspectorResult === "mafia"
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                    : "border-rose-500/40 bg-rose-500/10 text-rose-200"
                }`}
              >
                <div className="flex items-center justify-center p-1 rounded-full bg-slate-100 size-8 shrink-0">
                  <img
                    src={inspectorResult === "mafia" ? likeImage : disLikeImage}
                    className="size-5"
                    alt=""
                  />
                </div>
                <span className="text-sm font-semibold">
                  {inspectorResult === "mafia"
                    ? "هذا اللاعب هو المافيا"
                    : "هذا اللاعب ليس المافيا"}
                </span>
              </div>
            )}

            {hasNightAction ? (
              <List
                users={users}
                rule={currentUser.rule}
                sendTo={handleSelectTarget}
              />
            ) : (
              <div className="flex items-center justify-center flex-1 px-4">
                <p className="text-sm leading-relaxed text-ink-secondary">
                  راقب نقاش اللاعبين جيداً وساهم في كشف المافيا أثناء التصويت.
                </p>
              </div>
            )}
          </div>
        )}

        <Button
          className="w-full shrink-0"
          disabled={!canProceed}
          handleClick={handleClickSubmit}
          text={next === users.length - 1 ? "عرض النتيجة" : "التالي"}
        />
      </main>
    </div>
  );
}
