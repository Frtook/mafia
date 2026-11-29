import PlayerRadioList from "../../components/ui/PlayerRadioList";
import { getUsers } from "../../helper/helper";
import { Person } from "../../helper/interfase";

interface VoteProps {
  game: Person[];
  sendTo: (target: string) => void;
}

export default function Vote({ game, sendTo }: VoteProps) {
  return <PlayerRadioList players={getUsers(game)} onSelect={sendTo} />;
}
