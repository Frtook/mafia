import { useState } from "react";
import ScrollArea from "./ScrollArea";

interface PlayerRadioListProps {
  players: string[];
  onSelect: (player: string) => void;
  disabled?: boolean;
}

export default function PlayerRadioList({
  players,
  onSelect,
  disabled = false,
}: PlayerRadioListProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<string>("");

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="flex w-full flex-col gap-2.5">
        {players.map((player, index) => {
          const isSelected = selectedPlayer === player;
          const stateClass = disabled
            ? isSelected
              ? "cursor-not-allowed"
              : "opacity-50 cursor-not-allowed"
            : "cursor-pointer hover:border-main-100/60 hover:bg-surface-elevated";

          return (
            <label
              key={`${player}-${index}`}
              className={`radio-card ${
                isSelected ? "is-selected" : ""
              } flex min-h-[48px] w-full items-center justify-between rounded-xl border border-surface-border bg-surface-elevated/70 px-4 py-2.5 ${stateClass}`}
            >
              <span className="text-base font-medium text-ink-primary sm:text-lg">
                {player}
              </span>
              <span className="flex items-center">
                <input
                  className="radio-input size-5 shrink-0"
                  type="radio"
                  disabled={disabled}
                  onChange={() => {
                    if (disabled) return;
                    setSelectedPlayer(player);
                    onSelect(player);
                  }}
                  name="user"
                />
                <span className="radio-indicator" aria-hidden="true" />
              </span>
            </label>
          );
        })}
      </div>
    </ScrollArea>
  );
}
