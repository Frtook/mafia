import mafiaImage from "../assets/icons/mafia.svg";
import citizenImage from "../assets/icons/citizen.svg";
import physicianImage from "../assets/icons/physician.svg";
import inspectorImage from "../assets/icons/inspector.svg";

import { Person } from "./interfase";

const ROLE_LABELS: Record<string, string> = {
  mafia: "مافيا",
  physician: "طبيب",
  inspector: "محقق",
};

const ROLE_IMAGES: Record<string, string> = {
  mafia: mafiaImage,
  physician: physicianImage,
  inspector: inspectorImage,
};

export interface VoteResult {
  isTie: boolean;
  votedUser: string;
}

export function shuffleArray<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function getStructGame(users: string[], rules: string[]): Person[] {
  return users.map((user, index) => ({
    user,
    rule: rules[index],
    target: "",
    vote: "",
  }));
}

export function getRoleLabel(rule: string): string {
  return ROLE_LABELS[rule] ?? "مواطن";
}

export function getRoleImage(rule: string): string {
  return ROLE_IMAGES[rule] ?? citizenImage;
}

export function getMafiaName(game: Person[]): string {
  return game.find((person) => person.rule === "mafia")?.user ?? "";
}

export function whoIsDed(game: Person[]): string {
  const mafiaTarget =
    game.find((person) => person.rule === "mafia")?.target ?? "";
  const physicianTarget =
    game.find((person) => person.rule === "physician")?.target ?? "";

  return mafiaTarget === physicianTarget ? "" : mafiaTarget;
}

export function deleteUser(name: string, game: Person[]): Person[] {
  return game.filter((person) => person.user !== name);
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

export function getUsers(game: Person[]): string[] {
  return game.map((person) => person.user);
}
