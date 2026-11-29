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
    <div className="flex flex-col max-w-lg min-h-screen gap-6 px-4 py-6 mx-auto sm:py-10">
      <header className="flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 text-sm font-medium transition-colors border rounded-xl border-surface-border bg-surface-card text-ink-secondary hover:text-ink-primary hover:bg-surface-elevated"
        >
          <img src={homeImage} alt="" className="size-5" />
          <span>الرئيسية</span>
        </Link>

        <span className="px-3 py-1.5 text-xs font-medium border rounded-full border-surface-border bg-surface-card text-ink-secondary">
          لاعب {next + 1} من {users.length}
        </span>
      </header>

      <main className="flex flex-col items-center gap-6 p-6 text-center border rounded-2xl sm:p-8 border-surface-border bg-surface-card animate-reveal">
        <div className="space-y-2">
          <p className="text-sm text-ink-secondary">مرّر الهاتف إلى اللاعب</p>
          <h1 className="text-3xl font-bold sm:text-4xl text-main-100">
            {currentUser.user}
          </h1>
        </div>

        {!show ? (
          <div className="flex flex-col items-center w-full gap-4 p-6 border border-dashed rounded-xl border-surface-border bg-surface-base/40">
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
          <div className="flex flex-col items-center w-full gap-5 animate-reveal">
            <div className="flex items-center justify-center p-4 rounded-full bg-slate-100 size-24 ring-2 ring-white/20">
              <img
                className="size-14"
                src={getRoleImage(currentUser.rule)}
                alt={getRoleLabel(currentUser.rule)}
              />
            </div>

            <div className="space-y-1">
              <p className="text-sm text-ink-secondary">دورك في هذه الجولة</p>
              <p className={`text-3xl font-bold ${roleColorClass}`}>
                {getRoleLabel(currentUser.rule)}
              </p>
            </div>

            {inspectorResult !== null && (
              <div
                role="status"
                className={`flex items-center justify-center w-full gap-3 p-3.5 border rounded-xl ${
                  inspectorResult === "mafia"
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                    : "border-rose-500/40 bg-rose-500/10 text-rose-200"
                }`}
              >
                <div className="flex items-center justify-center p-1.5 rounded-full bg-slate-100 size-10 shrink-0">
                  <img
                    src={inspectorResult === "mafia" ? likeImage : disLikeImage}
                    className="size-6"
                    alt=""
                  />
                </div>
                <span className="text-sm font-semibold sm:text-base">
                  {inspectorResult === "mafia"
                    ? "هذا اللاعب هو المافيا"
                    : "هذا اللاعب ليس المافيا"}
                </span>
              </div>
            )}

            {hasNightAction && (
              <List
                users={users}
                rule={currentUser.rule}
                sendTo={handleSelectTarget}
              />
            )}
          </div>
        )}

        <Button
          className="w-full mt-2"
          disabled={!canProceed}
          handleClick={handleClickSubmit}
          text={next === users.length - 1 ? "عرض النتيجة" : "التالي"}
        />
      </main>
    </div>
  );
}
