import { Button } from "../ui";

export function FormFooter({
  submitting,
  serverError,
  label = "Salva",
}: {
  submitting: boolean;
  serverError: string | null;
  label?: string;
}) {
  return (
    <div className="flex items-center justify-end gap-3 sm:col-span-full">
      {serverError && <p className="mr-auto text-sm text-rose-600">{serverError}</p>}
      <Button type="submit" disabled={submitting}>
        {submitting ? "Salvataggio…" : label}
      </Button>
    </div>
  );
}
