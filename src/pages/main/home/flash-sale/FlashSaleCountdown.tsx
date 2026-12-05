import { Card } from "@/components/ui/card";

interface FlashSaleCountdownProps {
  endTime: string;
  now: number;
}

const FlashSaleCountdown = ({
  endTime,
  now,
}: FlashSaleCountdownProps) => {
  const remaining = Math.max(0, new Date(endTime).getTime() - now);

  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor((remaining / 3_600_000) % 24);
  const minutes = Math.floor((remaining / 60_000) % 60);
  const seconds = Math.floor((remaining / 1000) % 60);

  const format = (value: number) => String(value).padStart(2, "0");
  const timeUnits = [
    { value: days, unit: "D" },
    { value: hours, unit: "H" },
    { value: minutes, unit: "M" },
    { value: seconds, unit: "S" },
  ];

  return (
    <Card className="flex w-[15.5rem] shrink-0 flex-row items-center gap-3 rounded-2xl border border-white/50 bg-white/85 px-4 py-3 shadow-[0_8px_20px_rgba(54,25,12,0.14)] backdrop-blur-md sm:w-[17rem]">
      <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 sm:size-14">
        <div
          className="relative grid size-8 place-items-center text-primary sm:size-9"
          role="img"
          aria-label="Animated stopwatch"
        >
          <span className="absolute -top-0.5 h-1 w-2.5 rounded-full bg-current" />
          <span className="absolute inset-1 rounded-full border-[2.5px] border-current" />
          <span className="absolute left-1/2 top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current" />
          <span className="absolute left-1/2 top-1/2 h-2.5 w-0.5 origin-bottom -translate-x-1/2 -translate-y-full animate-[spin_3s_linear_infinite] rounded-full bg-current motion-reduce:animate-none" />
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="whitespace-nowrap text-[10px] font-semibold text-foreground sm:text-xs">
          {remaining > 0 ? "Offer ending in:" : "Offer ended"}
        </p>

        <div
          className="mt-1 grid grid-cols-4 text-[10px] font-bold tabular-nums text-primary sm:text-xs"
          aria-label={`${days} days ${hours} hours ${minutes} minutes ${seconds} seconds remaining`}
        >
          {timeUnits.map(({ value, unit }) => (
            <span key={unit} className="whitespace-nowrap">
              {format(remaining > 0 ? value : 0)}
              {unit}
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default FlashSaleCountdown;