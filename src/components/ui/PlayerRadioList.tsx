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
    <ScrollArea className="flex-1 min-h-0">
      <div className="flex flex-col w-full gap-2.5">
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
              } flex items-center justify-between w-full min-h-[48px] px-4 py-2.5 border rounded-xl border-surface-border bg-surface-elevated/70 ${stateClass}`}
            >
              <span className="text-base font-medium sm:text-lg text-ink-primary">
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
