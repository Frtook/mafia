import PlayerRadioList from "../../components/ui/PlayerRadioList";

const ACTION_LABELS: Record<string, string> = {
  mafia: "اختر من تريد القضاء عليه الليلة",
  physician: "اختر لاعباً لحمايته الليلة",
  inspector: "اختر لاعباً للتحقق من هويته",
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
    <div className="flex min-h-0 w-full flex-1 flex-col gap-2 text-right">
      <h2 className="shrink-0 text-center text-sm font-semibold text-ink-secondary sm:text-base">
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
