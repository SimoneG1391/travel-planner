import type { SelectHTMLAttributes } from "react";
import { formatDay, parseDay, type DayOption } from "@/lib/dates";
import { Select } from "../ui";

/**
 * Select dei giorni dell'itinerario al posto di un campo data libero.
 * `current` è il valore già salvato: se cade fuori dalle date del viaggio
 * (es. viaggio accorciato) resta selezionabile, marcato come tale.
 */
export function DaySelect({
  days,
  current,
  placeholder,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  days: DayOption[];
  current?: string;
  placeholder?: string;
}) {
  const outside = current && !days.some((d) => d.value === current) ? current : null;
  return (
    <Select {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {outside && (
        <option value={outside}>{formatDay(parseDay(outside))} (fuori itinerario)</option>
      )}
      {days.map((d) => (
        <option key={d.value} value={d.value}>
          {d.label}
        </option>
      ))}
    </Select>
  );
}
