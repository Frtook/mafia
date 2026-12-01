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
      ? `انتصر المافيا (${mafiaName}) وخسر المواطنون`
      : `انتصر المواطنون! تم كشف المافيا (${mafiaName})`;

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
    <div className="mx-auto flex h-dvh w-full max-w-lg flex-col gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:gap-5 sm:py-6">
      <GameHeader
        round={round}
        statusLabel={phaseLabel}
        confirmOnLeave={winner === null}
      />

      <main className="animate-reveal flex min-h-0 flex-1 flex-col gap-4 rounded-2xl border border-surface-border bg-surface-card p-4 text-center sm:p-6">
        {showNightSummary && (
          <>
            <div className="flex w-full flex-1 flex-col items-center justify-center gap-4">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
                  nightVictim === ""
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                }`}
              >
                <span aria-hidden="true">{nightVictim === "" ? "✓" : "!"}</span>
                <span>{nightVictim === "" ? "ليلة آمنة" : "ضحية الليل"}</span>
              </span>

              <h1 className="text-2xl font-bold leading-snug text-ink-primary sm:text-3xl">
                {nightVictim === ""
                  ? "لم يمت أحد هذه الليلة"
                  : `تم القضاء على ${nightVictim} هذه الليلة`}
              </h1>
            </div>

            {!end && (
              <Button
                className="w-full shrink-0"
                handleClick={() => setVote(true)}
              >
                بدء التصويت
              </Button>
            )}
          </>
        )}

        {vote && (
          <>
            <div className="shrink-0 space-y-1">
              <p className="text-xs text-ink-secondary sm:text-sm">
                حان دور التصويت للاعب
              </p>
              <h1 className="text-2xl font-bold text-main-100 sm:text-3xl">
                {currentUser?.user}
              </h1>
            </div>

            {!show ? (
              <div className="flex w-full flex-1 flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-surface-border bg-surface-base/40 p-6">
                <p className="text-sm leading-relaxed text-ink-secondary">
                  تأكد من سرية الشاشة، ثم اضغط لإظهار قائمة التصويت.
                </p>
                <Button
                  variant="outline"
                  handleClick={() => setShow(true)}
                  className="w-full sm:w-auto"
                >
                  إظهار القائمة
                </Button>
              </div>
            ) : (
              <div className="animate-reveal flex min-h-0 w-full flex-1 flex-col gap-3">
                <p className="shrink-0 text-sm font-medium text-ink-secondary">
                  اختر اللاعب الذي تشك أنه المافيا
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
              disabled={!show || !isActive}
              handleClick={handleClickSubmit}
            >
              {next === gameStruct.length - 1 ? "عرض نتيجة التصويت" : "التالي"}
            </Button>
          </>
        )}

        {end && isTie && (
          <div className="shrink-0 space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <span aria-hidden="true">=</span>
              <span>تساوي الأصوات</span>
            </span>
            <h1 className="text-2xl font-bold text-ink-primary sm:text-3xl">
              تعادل في الأصوات
            </h1>
            <p className="text-xs text-ink-secondary sm:text-sm">
              لم يخرج أي لاعب من اللعبة في هذه الجولة.
            </p>
          </div>
        )}

        {showVoteOutcome && (
          <div className="shrink-0 space-y-1">
            <h1 className="text-2xl font-bold text-ink-primary sm:text-3xl">
              {voteName === mafiaName ? (
                <>
                  تم كشفه! <span className="text-main-100">{voteName}</span> هو
                  المافيا
                </>
              ) : (
                <>
                  خيار خاطئ! <span className="text-main-100">{voteName}</span>{" "}
                  ليس المافيا
                </>
              )}
            </h1>
          </div>
        )}

        {end && winner !== null && (
          <output
            className={`flex w-full shrink-0 items-center justify-center gap-3 rounded-xl border p-3.5 ${
              winner === "mafia"
                ? "border-rose-500/40 bg-rose-500/10"
                : "border-emerald-500/40 bg-emerald-500/10"
            }`}
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-slate-100 p-2 ring-2 ring-white/20">
              <img src={mafiaImage} alt="" className="size-7" />
            </span>
            <span
              className={`text-base font-bold sm:text-lg ${
                winner === "mafia" ? "text-rose-200" : "text-emerald-200"
              }`}
            >
              {winnerMessage}
            </span>
          </output>
        )}

        {end && voteTally.length > 0 && (
          <section
            aria-label="نتائج التصويت"
            className="flex min-h-0 w-full flex-1 flex-col gap-2 text-right"
          >
            <h2 className="shrink-0 text-xs font-semibold text-ink-secondary sm:text-sm">
              ترتيب الأصوات
            </h2>
            <ScrollArea className="min-h-0 flex-1">
              <ol className="flex w-full flex-col gap-2">
                {voteTally.map((item, index) => {
                  const isTopTarget = !isTie && item.name === voteName;
                  return (
                    <li
                      key={item.name}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                        isTopTarget
                          ? "border-main-100 bg-main-100/15"
                          : "border-surface-border bg-surface-elevated/60"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-surface-border bg-surface-card text-xs font-bold text-ink-secondary">
                          {index + 1}
                        </span>
                        <span className="truncate text-sm font-semibold text-ink-primary sm:text-base">
                          {item.name}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${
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
            className="inline-flex min-h-[46px] w-full shrink-0 items-center justify-center rounded-xl bg-main-200 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-[#a33756]"
            state={nextRoundState}
          >
            بدء الجولة التالية
          </Link>
        )}

        {end && winner !== null && (
          <Button className="w-full shrink-0" handleClick={handleNewGame}>
            لعبة جديدة
          </Button>
        )}
      </main>
    </div>
  );
}
