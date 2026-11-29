import PlayerRadioList from "../../components/ui/PlayerRadioList";

const ACTION_LABELS: Record<string, string> = {
  mafia: "اختر لاعباً لقتله",
  physician: "اختر لاعباً لحمايته",
  inspector: "اختر لاعباً لفحصه",
};

interface ListProps {
  users: string[];
  rule: string;
  sendTo: (target: string) => void;
}

export default function List({ users, rule, sendTo }: ListProps) {
  const actionLabel = ACTION_LABELS[rule] ?? "";

  return (
    <div className="flex flex-col w-full gap-3 text-right">
      <h2 className="text-base font-semibold text-center text-ink-secondary">
        {actionLabel}
      </h2>
      <PlayerRadioList players={users} onSelect={sendTo} />
    </div>
  );
}
