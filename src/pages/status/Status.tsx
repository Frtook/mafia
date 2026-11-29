// images
import homeImage from "../../assets/icons/home.svg";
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
    (isTie || (voteName !== "" && voteName !== mafiaName && gameStruct.length >= 3));

  return (
    <div className="flex flex-col items-center justify-center gap-10 my-10 text-center">
      <Link to="/" className="self-start">
        <img
          src={homeImage}
          alt="home page"
          className="bg-main-200 p-2 size-[50px] rounded-2xl mr-5 mt-7 cursor-pointer"
        />
      </Link>

      {showNightSummary && (
        <>
          <p className="text-3xl lg:text-5xl text-main-100">
            {nightVictim === "" ? "مفيش احد مات" : `اللاعب ${nightVictim} مات`}
          </p>
          {!end && <Button text="تصويت" handleClick={() => setVote(true)} />}
        </>
      )}

      {vote && (
        <>
          <p className="text-3xl text-main-200 lg:text-5xl">
            {currentUser?.user}
          </p>
          {!show ? (
            <Button text="اظهار" handleClick={() => setShow(true)} />
          ) : (
            <>
              <Vote game={gameStruct} sendTo={handleSelectVote} />
              <Button
                text="التالي"
                disabled={!isActive}
                handleClick={handleClickSubmit}
              />
            </>
          )}
        </>
      )}

      {end && isTie && <span className="text-4xl">تعادل</span>}

      {showVoteOutcome && (
        <span className="text-4xl">
          <span className="text-main-100">{voteName}</span>{" "}
          {voteName === mafiaName ? "هو المافيا" : "مش هو المافيا"}
        </span>
      )}

      {canStartNextRound && (
        <Link
          to="/start"
          className="block p-2 mt-5 font-bold text-center text-white rounded-lg bg-main-200"
          state={nextRoundState}
        >
          رجوع
        </Link>
      )}

      {end && winner !== null && (
        <>
          <span className="block mt-4 text-4xl font-bold text-center text-main-100">
            {winnerMessage}
          </span>
          <Link
            to="/"
            className="block px-5 py-2 mt-2 font-bold text-center text-white rounded-lg bg-main-200"
          >
            لعبة جديدة
          </Link>
        </>
      )}
    </div>
  );
}
