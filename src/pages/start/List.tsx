import PlayerRadioList from "../../components/ui/PlayerRadioList";

const ACTION_LABELS: Record<string, string> = {
  mafia: "اختر لاعباً لقتله",
  physician: "اختر لاعباً لحمايته",
  inspector: "اختر لاعباً لفحصه",
};

interface ListProps {
  users: string[];
  rule: string;
  currentUser: string;
  disabled?: boolean;
  sendTo: (target: string) => void;
}

export default function List({
  users,
  rule,
  currentUser,
  disabled = false,
  sendTo,
}: ListProps) {
  const actionLabel = ACTION_LABELS[rule] ?? "";
  // Mafia cannot kill themselves and Inspector cannot investigate themselves
  const selectableUsers =
    rule === "mafia" || rule === "inspector"
      ? users.filter((name) => name !== currentUser)
      : users;

  return (
    <div className="flex flex-col flex-1 w-full min-h-0 gap-2 text-right">
      <h2 className="text-sm font-semibold text-center sm:text-base text-ink-secondary shrink-0">
        {actionLabel}
      </h2>
      <PlayerRadioList
        players={selectableUsers}
        onSelect={sendTo}
        disabled={disabled}
      />
    </div>
  );
}
