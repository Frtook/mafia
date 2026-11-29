//images
import homeImage from "../../assets/icons/home.svg";
import likeImage from "../../assets/icons/like.svg";
import disLikeImage from "../../assets/icons/dislike.svg";
//hooks
import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
//helper
import { gameRule } from "../../helper/staticVar";
import { Person } from "../../helper/interfase";
import {
  getRoleImage,
  getMafiaName,
  getRoleLabel,
} from "../../helper/helper";
//component
import Button from "../../components/ui/Button";
import List from "./List";

type InspectorResult = "mafia" | "not_mafia" | null;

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
    <div>
      <Link to="/">
        <img
          src={homeImage}
          alt="home page"
          className="bg-main-200 p-2 size-[50px] rounded-2xl mr-5 mt-7 cursor-pointer"
        />
      </Link>
      <main className="w-[90%] mx-auto shadow-xl text-center mt-8 flex flex-col gap-5">
        <div className="mb-5 text-2xl text-gray-400">
          اعطي الجوال لللاعب
          <p className="mt-8 text-4xl font-bold text-main-200">
            {currentUser.user}
          </p>
        </div>

        {!show && (
          <Button
            className="mx-auto bg-transparent border border-main-100 w-fit"
            text="اظهار"
            handleClick={() => setShow(true)}
          />
        )}

        {show && (
          <>
            <p className="text-3xl">
              انت :
              <span className="text-main-100">
                {getRoleLabel(currentUser.rule)}
              </span>
            </p>
            <img
              className="p-2 mx-auto bg-white rounded-full size-20"
              src={getRoleImage(currentUser.rule)}
              alt={currentUser.rule}
            />

            {inspectorResult === "mafia" && (
              <img
                src={likeImage}
                className="p-2 mx-auto bg-white rounded-full size-1/4"
                alt="like"
              />
            )}

            {inspectorResult === "not_mafia" && (
              <img
                src={disLikeImage}
                className="p-2 mx-auto bg-white rounded-full size-1/4"
                alt="dislike"
              />
            )}

            {hasNightAction && (
              <List
                users={users}
                rule={currentUser.rule}
                sendTo={handleSelectTarget}
              />
            )}
          </>
        )}

        <Button
          className="mt-5"
          disabled={!canProceed}
          handleClick={handleClickSubmit}
          text="التالي"
        />
      </main>
    </div>
  );
}
