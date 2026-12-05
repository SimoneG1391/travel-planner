import { BedDouble, Car, Plane, Ticket, TrainFront } from "lucide-react";
import { cn } from "@/lib/cn";

const ICONS = { volo: Plane, hotel: BedDouble, treno: TrainFront, auto: Car, altro: Ticket };

export function BookingIcon({ type, className }: { type: string; className?: string }) {
  const Icon = ICONS[type as keyof typeof ICONS] ?? Ticket;
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700",
        className,
      )}
    >
      <Icon className="size-4" />
    </span>
  );
}
