"use client";

import { useState } from "react";
import { useForm, type DefaultValues, type FieldValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import type { ActionResult } from "@/actions/result";
import { useCloseForm } from "../editable";

/**
 * react-hook-form + zod + server action:
 * valida nel browser, invia i valori grezzi alla server action (che rivalida),
 * mostra l'eventuale errore del server e chiude/resetta il form al successo.
 */
export function useActionForm<TIn extends FieldValues, TOut, R>({
  schema,
  defaultValues,
  action,
  onSuccess,
}: {
  schema: z.ZodType<TOut, TIn>;
  defaultValues: DefaultValues<TIn>;
  action: (values: TIn) => Promise<ActionResult<R>>;
  onSuccess?: (data: R) => void;
}) {
  const close = useCloseForm();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<TIn, unknown, TOut>({ resolver: zodResolver(schema), defaultValues });

  const onSubmit = form.handleSubmit(async () => {
    setServerError(null);
    const result = await action(form.getValues());
    if (!result.ok) {
      setServerError(result.error);
      return;
    }
    form.reset(defaultValues);
    onSuccess?.(result.data);
    close?.();
  });

  return { form, onSubmit, serverError };
}
