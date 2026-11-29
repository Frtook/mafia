interface PlayerRadioListProps {
  players: string[];
  onSelect: (player: string) => void;
}

export default function PlayerRadioList({
  players,
  onSelect,
}: PlayerRadioListProps) {
  return (
    <>
      {players.map((player, index) => (
        <div
          key={`${player}-${index}`}
          className="flex flex-col gap-5 w-[30%] mx-auto"
        >
          <label className="flex items-center justify-center p-2 border border-main-100 rounded-xl">
            <input
              className="size-5"
              type="radio"
              onChange={() => onSelect(player)}
              name="user"
            />
            <span className="mr-2 text-xl">{player}</span>
          </label>
        </div>
      ))}
    </>
  );
}
