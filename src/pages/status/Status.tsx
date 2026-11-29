// images
import homeImage from "../../assets/icons/home.svg";
// hooks
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";

//componets
import Button from "../..//components/ui/Button";
import Vote from "./Vote";
import Conditonal from "../../components/Conditonal";

//helper
import {
  getVoteResult,
  deleteUser,
  whoIsDed,
  getMafi,
  getUsers,
  resetRoundActions,
} from "../../helper/helper";
import { Person } from "../../helper/interfase";

type Winner = "mafia" | "citizens" | null;

export default function Status() {
  const location = useLocation();
  const initialGameStruct = location.state.gameStruct as Person[];
  const [gameStruct, setGameStruct] = useState<Person[]>(initialGameStruct);
  const nightVictim = useMemo(
    () => whoIsDed(initialGameStruct),
    [initialGameStruct]
  );
  const mafiaName = useMemo(
    () => getMafi(initialGameStruct),
    [initialGameStruct]
  );

  const [vote, setVote] = useState(false);
  const [next, setNext] = useState(0);
  const [show, setShow] = useState(false);
  const [end, setEnd] = useState(false);
  const [isTie, setIsTie] = useState(false);
  const [voteName, setVoteName] = useState("");
  const [winner, setWinner] = useState<Winner>(null);
  const [isActive, setIsActive] = useState(false);

  const currentUser = gameStruct[next] || {};

  const getChildData = useCallback(
    (data: string) => {
      setGameStruct((prev) =>
        prev.map((person, index) =>
          index === next ? { ...person, vote: data } : person
        )
      );
      setIsActive(true);
    },
    [next]
  );

  useEffect(() => {
    if (!nightVictim) {
      return;
    }

    const updatedGameStruct = deleteUser(nightVictim, initialGameStruct);
    setGameStruct(updatedGameStruct);

    if (nightVictim === mafiaName) {
      setEnd(true);
      setWinner("citizens");
      return;
    }

    if (updatedGameStruct.length === 2) {
      setEnd(true);
      setWinner("mafia");
    }
  }, [initialGameStruct, mafiaName, nightVictim]);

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

  return (
    <div className="flex flex-col items-center justify-center gap-10 my-10 text-center">
      <Link to="/" className="self-start">
        <img
          src={homeImage}
          alt="home page"
          className="bg-main-200 p-2 size-[50px] rounded-2xl mr-5 mt-7 cursor-pointer"
        />
      </Link>

      <Conditonal condtion={!vote && !isTie && voteName === ""}>
        <p className="text-3xl lg:text-5xl text-main-100">
          {nightVictim === "" ? "مفيش احد مات" : `اللاعب ${nightVictim} مات`}
        </p>
        <Conditonal condtion={!end}>
          <Button className="" text="تصويت" handleClick={() => setVote(true)} />
        </Conditonal>
      </Conditonal>

      <Conditonal condtion={vote}>
        <p className="text-3xl text-main-200 lg:text-5xl">{currentUser.user}</p>
        <Conditonal condtion={!show}>
          <Button text="اظهار" handleClick={() => setShow(true)} />
        </Conditonal>
        <Conditonal condtion={show}>
          <Vote
            game={gameStruct}
            sendTo={(e) => {
              getChildData(e);
            }}
          />
          <Button
            text="التالي"
            disabled={!isActive}
            handleClick={handleClickSubmit}
          />
        </Conditonal>
      </Conditonal>

      <Conditonal condtion={end && isTie}>
        <span className="text-4xl">تعادل</span>
        <Link
          to="/start"
          className="block p-2 mt-5 font-bold text-center text-white rounded-lg bg-main-200"
          state={nextRoundState}
        >
          رجوع
        </Link>
      </Conditonal>

      <Conditonal condtion={end && !isTie && voteName !== ""}>
        <Conditonal condtion={voteName === mafiaName}>
          <span className="text-4xl">
            <span className="text-main-100">{voteName}</span> هو المافيا
          </span>
        </Conditonal>
        <Conditonal condtion={voteName !== mafiaName}>
          <span className="text-4xl">
            <span className="text-main-100">{voteName}</span> مش هو المافيا
          </span>
          <Conditonal condtion={winner === null && gameStruct.length >= 3}>
            <Link
              to="/start"
              className="block p-2 mt-5 font-bold text-center text-white rounded-lg bg-main-200"
              state={nextRoundState}
            >
              رجوع
            </Link>
          </Conditonal>
        </Conditonal>
      </Conditonal>

      <Conditonal condtion={end && winner !== null}>
        <Conditonal condtion={winner === "mafia"}>
          <span className="block mt-4 text-4xl font-bold text-center text-main-100">
            فاز المافيا ({mafiaName}) — خسر المواطنون
          </span>
        </Conditonal>
        <Conditonal condtion={winner === "citizens"}>
          <span className="block mt-4 text-4xl font-bold text-center text-main-100">
            فاز المواطنون — خسر المافيا ({mafiaName})
          </span>
        </Conditonal>
        <Link
          to="/"
          className="block px-5 py-2 mt-2 font-bold text-center text-white rounded-lg bg-main-200"
        >
          لعبة جديدة
        </Link>
      </Conditonal>
    </div>
  );
}
