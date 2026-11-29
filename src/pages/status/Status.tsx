// images
import mafiaImage from "../../assets/icons/mafia.svg";
// hooks
import { useCallback, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

// components
import Button from "../../components/ui/Button";
import GameHeader from "../../components/ui/GameHeader";
import ScrollArea from "../../components/ui/ScrollArea";
import Vote from "./Vote";

// helper
import {
  createNewGameState,
  deleteUser,
  GameNavigationState,
  getMafiaName,
  getUsers,
  getVoteResult,
  resetRoundActions,
  VoteCount,
  whoIsDed,
} from "../../helper/helper";
import { Person } from "../../helper/interfase";

type Winner = "mafia" | "citizens" | null;

function formatVoteCount(count: number): string {
  if (count === 1) return "صوت واحد";
  if (count === 2) return "صوتان";
  if (count >= 3 && count <= 10) return `${count} أصوات`;
  return `${count} صوت`;
}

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
  const navigate = useNavigate();
  const initialPlayers = location.state.gameStruct as Person[];
  const allUsers =
    (location.state.allUsers as string[] | undefined) ??
    getUsers(initialPlayers);
  const round = (location.state.round as number | undefined) ?? 1;

  const initialNight = useMemo(
    () => resolveNightPhase(initialPlayers),
    [initialPlayers]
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
  const [voteTally, setVoteTally] = useState<VoteCount[]>([]);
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
    setVoteTally(result.tally);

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

  function handleNewGame() {
    navigate("/start", {
      state: createNewGameState(allUsers),
    });
  }

  const nextRoundState: GameNavigationState = {
    game: resetRoundActions(gameStruct),
    users: getUsers(gameStruct),
    allUsers,
    round: round + 1,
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
      <GameHeader
        round={round}
        statusLabel={phaseLabel}
        confirmOnLeave={winner === null}
      />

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
                <Vote
                  key={`${round}-${next}`}
                  game={gameStruct}
                  sendTo={handleSelectVote}
                />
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
          <div className="space-y-1 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold border rounded-full border-amber-400/30 bg-amber-400/10 text-amber-300">
              <span aria-hidden="true">=</span>
              <span>تساوي الأصوات</span>
            </span>
            <h1 className="text-2xl font-bold sm:text-3xl text-ink-primary">
              تعادل
            </h1>
            <p className="text-xs sm:text-sm text-ink-secondary">
              لم يخرج أي لاعب من اللعبة في هذه الجولة.
            </p>
          </div>
        )}

        {showVoteOutcome && (
          <div className="space-y-1 shrink-0">
            <h1 className="text-2xl font-bold sm:text-3xl text-ink-primary">
              <span className="text-main-100">{voteName}</span>{" "}
              {voteName === mafiaName ? "هو المافيا" : "مش هو المافيا"}
            </h1>
          </div>
        )}

        {end && winner !== null && (
          <div
            role="status"
            className={`flex items-center justify-center w-full gap-3 p-3.5 border rounded-xl shrink-0 ${
              winner === "mafia"
                ? "border-rose-500/40 bg-rose-500/10"
                : "border-emerald-500/40 bg-emerald-500/10"
            }`}
          >
            <div className="flex items-center justify-center p-2 rounded-full bg-slate-100 size-11 ring-2 ring-white/20 shrink-0">
              <img src={mafiaImage} alt="" className="size-7" />
            </div>
            <p
              className={`text-base font-bold sm:text-lg ${
                winner === "mafia" ? "text-rose-200" : "text-emerald-200"
              }`}
            >
              {winnerMessage}
            </p>
          </div>
        )}

        {end && voteTally.length > 0 && (
          <section
            aria-label="نتائج التصويت"
            className="flex flex-col flex-1 w-full min-h-0 gap-2 text-right"
          >
            <h2 className="text-xs font-semibold sm:text-sm text-ink-secondary shrink-0">
              ترتيب الأصوات
            </h2>
            <ScrollArea className="flex-1 min-h-0">
              <ol className="flex flex-col w-full gap-2">
                {voteTally.map((item, index) => {
                  const isTopTarget = !isTie && item.name === voteName;
                  return (
                    <li
                      key={`${item.name}-${index}`}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 border rounded-xl ${
                        isTopTarget
                          ? "border-main-100 bg-main-100/15"
                          : "border-surface-border bg-surface-elevated/60"
                      }`}
                    >
                      <div className="flex items-center min-w-0 gap-2.5">
                        <span className="inline-flex items-center justify-center text-xs font-bold border rounded-full size-6 border-surface-border bg-surface-card text-ink-secondary shrink-0">
                          {index + 1}
                        </span>
                        <span className="text-sm font-semibold truncate sm:text-base text-ink-primary">
                          {item.name}
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-1 text-xs font-semibold rounded-full border shrink-0 ${
                          item.count > 0
                            ? "border-main-100/40 bg-main-100/10 text-main-100"
                            : "border-surface-border bg-surface-card text-ink-secondary"
                        }`}
                      >
                        {formatVoteCount(item.count)}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </ScrollArea>
          </section>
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
          <Button
            className="w-full shrink-0"
            text="لعبة جديدة"
            handleClick={handleNewGame}
          />
        )}
      </main>
    </div>
  );
}
