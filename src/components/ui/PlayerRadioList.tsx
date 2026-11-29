import { useState } from "react";
import ScrollArea from "./ScrollArea";

interface PlayerRadioListProps {
  players: string[];
  onSelect: (player: string) => void;
}

export default function PlayerRadioList({
  players,
  onSelect,
}: PlayerRadioListProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<string>("");

  return (
    <ScrollArea viewportClassName="max-h-64 sm:max-h-72">
      <div className="flex flex-col w-full gap-3">
        {players.map((player, index) => {
          const isSelected = selectedPlayer === player;
          return (
            <label
              key={`${player}-${index}`}
              className={`radio-card ${
                isSelected ? "is-selected" : ""
              } flex items-center justify-between w-full min-h-[54px] px-4 py-3 border rounded-xl cursor-pointer border-surface-border bg-surface-elevated/70 hover:border-main-100/60 hover:bg-surface-elevated`}
            >
              <span className="text-lg font-medium text-ink-primary">
                {player}
              </span>
              <span className="flex items-center">
                <input
                  className="radio-input size-5 shrink-0"
                  type="radio"
                  onChange={() => {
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
