import PlayerRadioList from "../../components/ui/PlayerRadioList";

const ACTION_LABELS: Record<string, string> = {
  mafia: "اقتل",
  physician: "احمي",
  inspector: "اكشف القاتل",
};

interface ListProps {
  users: string[];
  rule: string;
  sendTo: (target: string) => void;
}

export default function List({ users, rule, sendTo }: ListProps) {
  const actionLabel = ACTION_LABELS[rule] ?? "";

  return (
    <>
      <span className="text-2xl font-bold">{actionLabel}</span>
      <PlayerRadioList players={users} onSelect={sendTo} />
    </>
  );
}
