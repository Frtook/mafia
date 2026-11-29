import mafaImage from "../assets/icons/mafia.svg";
import citizenImage from "../assets/icons/citizen.svg";
import physicianImage from "../assets/icons/physician.svg";
import inspectorImage from "../assets/icons/inspector.svg";

import { Person } from "./interfase";
export function getRondomArray(arr: string[]) {
  const arrRandom = Array(arr.length).fill(null);

  const randomValue: number[] = [];
  let i = 0;

  while (i < arr.length) {
    const randomNumber = Math.floor(Math.random() * arr.length);
    if (!randomValue.includes(randomNumber)) {
      arrRandom[randomNumber] = arr[i];
      randomValue.push(randomNumber);
      i++;
    }
  }

  return arrRandom;
}
export function getStructGame(users: string[], rules: string[]) {
  const myStruct: Person[] = [];
  for (let i = 0; i < users.length; i++) {
    myStruct.push({
      user: users[i],
      rule: rules[i],
      target: "",
      vote: "",
    });
  }
  return myStruct;
}

export function getRuleAR(rule: string) {
  if (rule === "mafia") return "مافيا";

  if (rule === "physician") return "طبيب";

  if (rule === "inspector") return "محقق";

  return "مواطن";
}

export function getMafi(game: Person[]) {
  let mafia = "";
  game.map((e) => {
    if (e.rule === "mafia") {
      mafia = e.user;
    }
  });
  return mafia;
}

export function whoIsDed(game: Person[]) {
  let mafiaValue = "";
  let physicianValue = "";

  game.map((e) => {
    if (e.rule === "mafia") {
      mafiaValue = e.target;
    }
    if (e.rule === "physician") {
      physicianValue = e.target;
    }
  });

  return mafiaValue === physicianValue ? "" : mafiaValue;
}

export function deleteUser(ded: string, game: Person[]): Person[] {
  const newGame = game.filter((e) => e.user != ded);
  return newGame;
}

export interface VoteResult {
  isTie: boolean;
  votedUser: string;
}

export function getVoteResult(game: Person[]): VoteResult {
  const voteCounts = new Map<string, number>();
  for (const person of game) {
    voteCounts.set(person.user, 0);
  }
  for (const voter of game) {
    if (voteCounts.has(voter.vote)) {
      voteCounts.set(voter.vote, (voteCounts.get(voter.vote) ?? 0) + 1);
    }
  }

  const sorted = Array.from(voteCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  if (sorted.length >= 2 && sorted[0].count === sorted[1].count) {
    return { isTie: true, votedUser: "" };
  }

  return { isTie: false, votedUser: sorted[0]?.name ?? "" };
}

export function resetRoundActions(game: Person[]): Person[] {
  return game.map((person) => ({ ...person, target: "", vote: "" }));
}

export function getUsers(game: Person[]) {
  return game.map((e) => e.user);
}

export function getImages(user: string) {
  if (user === "physician") {
    return physicianImage;
  }
  if (user === "mafia") {
    return mafaImage;
  }
  if (user === "inspector") {
    return inspectorImage;
  }
  return citizenImage;
}
