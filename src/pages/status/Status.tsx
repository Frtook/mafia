// images
import homeImage from "../../assets/icons/home.svg";
import mafiaImage from "../../assets/icons/mafia.svg";
// hooks
import { useCallback, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";

// components
import Button from "../../components/ui/Button";
import Vote from "./Vote";

// helper
import {
  getVoteResult,
  deleteUser,
  whoIsDed,
  getMafiaName,
  getUsers,
  resetRoundActions,
} from "../../helper/helper";
import { Person } from "../../helper/interfase";

type Winner = "mafia" | "citizens" | null;

function resolveNightPhase(initialPlayers: Person[]) {
  const nightVictim = whoIsDed(initialPlayers);
  const mafiaName = getMafiaName(initialPlayers);

  if (!nightVictim) {
    return {
      nightVictim,
      mafiaName,
      players: initialPlayers,
      winner: null as Winner,
    };
  }

  const remainingPlayers = deleteUser(nightVictim, initialPlayers);
  let winner: Winner = null;
  if (nightVictim === mafiaName) {
    winner = "citizens";
  } else if (remainingPlayers.length === 2) {
    winner = "mafia";
  }

  return {
    nightVictim,
    mafiaName,
    players: remainingPlayers,
    winner,
  };
}

export default function Status() {
  const location = useLocation();
  const initialNight = useMemo(
    () => resolveNightPhase(location.state.gameStruct as Person[]),
    [location.state.gameStruct]
  );
  const { nightVictim, mafiaName } = initialNight;

  const [gameStruct, setGameStruct] = useState<Person[]>(initialNight.players);
  const [winner, setWinner] = useState<Winner>(initialNight.winner);
  const [end, setEnd] = useState(initialNight.winner !== null);
  const [vote, setVote] = useState(false);
  const [next, setNext] = useState(0);
  const [show, setShow] = useState(false);
  const [isTie, setIsTie] = useState(false);
  const [voteName, setVoteName] = useState("");
  const [isActive, setIsActive] = useState(false);

  const currentUser = gameStruct[next];

  const handleSelectVote = useCallback(
    (target: string) => {
      setGameStruct((prev) =>
        prev.map((person, index) =>
          index === next ? { ...person, vote: target } : person
        )
      );
      setIsActive(true);
    },
    [next]
  );

  function handleClickSubmit() {
    if (next < gameStruct.length - 1) {
      setNext((prev) => prev + 1);
      setIsActive(false);
      setShow(false);
      return;
    }

    const result = getVoteResult(gameStruct);
    if (result.isTie) {
      setIsTie(true);
    } else if (result.votedUser === mafiaName) {
      setVoteName(result.votedUser);
      setWinner("citizens");
    } else {
      const updatedGameStruct = deleteUser(result.votedUser, gameStruct);
      setGameStruct(updatedGameStruct);
      setVoteName(result.votedUser);
      if (updatedGameStruct.length === 2) {
        setWinner("mafia");
      }
    }

    setEnd(true);
    setVote(false);
    setIsActive(false);
    setShow(false);
  }

  const nextRoundState = {
    game: resetRoundActions(gameStruct),
    users: getUsers(gameStruct),
  };

  const winnerMessage =
    winner === "mafia"
      ? `فاز المافيا (${mafiaName}) — خسر المواطنون`
      : `فاز المواطنون — خسر المافيا (${mafiaName})`;

  const showNightSummary = !vote && !isTie && voteName === "";
  const showVoteOutcome = end && !isTie && voteName !== "";
  const canStartNextRound =
    end &&
    winner === null &&
    (isTie ||
      (voteName !== "" && voteName !== mafiaName && gameStruct.length >= 3));

  const phaseLabel = vote
    ? `التصويت (${next + 1} من ${gameStruct.length})`
    : winner !== null
    ? "نهاية اللعبة"
    : end
    ? "نتيجة التصويت"
    : "نتيجة الليل";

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
          {phaseLabel}
        </span>
      </header>

      <main className="flex flex-col flex-1 min-h-0 gap-4 p-4 text-center border rounded-2xl sm:p-6 border-surface-border bg-surface-card animate-reveal">
        {showNightSummary && (
          <>
            <div className="flex flex-col items-center justify-center flex-1 w-full gap-4">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold rounded-full border ${
                  nightVictim === ""
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                }`}
              >
                <span aria-hidden="true">
                  {nightVictim === "" ? "✓" : "!"}
                </span>
                <span>
                  {nightVictim === "" ? "ليلة آمنة" : "ضحية الليل"}
                </span>
              </span>

              <h1 className="text-2xl font-bold leading-snug sm:text-3xl text-ink-primary">
                {nightVictim === ""
                  ? "مفيش احد مات"
                  : `اللاعب ${nightVictim} مات`}
              </h1>
            </div>

            {!end && (
              <Button
                className="w-full shrink-0"
                text="بدء التصويت"
                handleClick={() => setVote(true)}
              />
            )}
          </>
        )}

        {vote && (
          <>
            <div className="space-y-1 shrink-0">
              <p className="text-xs sm:text-sm text-ink-secondary">
                دور التصويت للاعب
              </p>
              <h1 className="text-2xl font-bold sm:text-3xl text-main-100">
                {currentUser?.user}
              </h1>
            </div>

            {!show ? (
              <div className="flex flex-col items-center justify-center flex-1 w-full gap-4 p-6 border border-dashed rounded-xl border-surface-border bg-surface-base/40">
                <p className="text-sm leading-relaxed text-ink-secondary">
                  اضغط لإظهار قائمة التصويت واختيار المشتبه به سراً.
                </p>
                <Button
                  variant="outline"
                  text="إظهار"
                  handleClick={() => setShow(true)}
                  className="w-full sm:w-auto"
                />
              </div>
            ) : (
              <div className="flex flex-col flex-1 w-full min-h-0 gap-3 animate-reveal">
                <p className="text-sm font-medium text-ink-secondary shrink-0">
                  اختر الشخص الذي تشتبه أنه المافيا
                </p>
                <Vote game={gameStruct} sendTo={handleSelectVote} />
              </div>
            )}

            <Button
              className="w-full shrink-0"
              text={next === gameStruct.length - 1 ? "عرض النتيجة" : "التالي"}
              disabled={!show || !isActive}
              handleClick={handleClickSubmit}
            />
          </>
        )}

        {end && isTie && (
          <div className="flex flex-col items-center justify-center flex-1 space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold border rounded-full border-amber-400/30 bg-amber-400/10 text-amber-300">
              <span aria-hidden="true">=</span>
              <span>تساوي الأصوات</span>
            </span>
            <h1 className="text-3xl font-bold text-ink-primary">تعادل</h1>
            <p className="text-sm text-ink-secondary">
              لم يخرج أي لاعب من اللعبة في هذه الجولة.
            </p>
          </div>
        )}

        {showVoteOutcome && (
          <div className="flex flex-col items-center justify-center flex-1 space-y-2">
            <h1 className="text-2xl font-bold sm:text-3xl text-ink-primary">
              <span className="text-main-100">{voteName}</span>{" "}
              {voteName === mafiaName ? "هو المافيا" : "مش هو المافيا"}
            </h1>
          </div>
        )}

        {end && winner !== null && (
          <div className="flex flex-col items-center justify-center flex-1 w-full">
            <div
              role="status"
              className={`flex flex-col items-center w-full gap-4 p-5 border rounded-xl ${
                winner === "mafia"
                  ? "border-rose-500/40 bg-rose-500/10"
                  : "border-emerald-500/40 bg-emerald-500/10"
              }`}
            >
              <div className="flex items-center justify-center p-3 rounded-full bg-slate-100 size-16 ring-2 ring-white/20">
                <img src={mafiaImage} alt="" className="size-10" />
              </div>
              <p
                className={`text-xl font-bold sm:text-2xl ${
                  winner === "mafia" ? "text-rose-200" : "text-emerald-200"
                }`}
              >
                {winnerMessage}
              </p>
            </div>
          </div>
        )}

        {canStartNextRound && (
          <Link
            to="/start"
            className="inline-flex items-center justify-center w-full min-h-[46px] px-6 py-2.5 font-semibold text-white transition-colors rounded-xl bg-main-200 hover:bg-[#a33756] shrink-0"
            state={nextRoundState}
          >
            بدء الجولة التالية
          </Link>
        )}

        {end && winner !== null && (
          <Link
            to="/"
            className="inline-flex items-center justify-center w-full min-h-[46px] px-6 py-2.5 font-semibold text-white transition-colors rounded-xl bg-main-200 hover:bg-[#a33756] shrink-0"
          >
            لعبة جديدة
          </Link>
        )}
      </main>
    </div>
  );
}
