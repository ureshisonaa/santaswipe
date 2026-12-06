"use client";

import { useState, type ChangeEvent } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Field, Textarea } from "@/components/Field";
import { InlineError } from "@/components/States";
import { plural } from "@/lib/format";
import { useImported, useImportMembers } from "./api";
import { parseEmails } from "./importList";

const IMPORT_MAX = 300;

/** Корпоративный режим: список сотрудников из текста или CSV-файла, каждому — личная ссылка письмом. */
export function ImportPanel({ groupId }: { groupId: string }) {
  const [text, setText] = useState("");
  const importMembers = useImportMembers(groupId);
  const imported = useImported(groupId);
  const emails = parseEmails(text);
  const items = imported.data?.items ?? [];
  const joined = items.filter((i) => i.joined).length;

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) setText(await file.text());
    event.target.value = "";
  }

  return (
    <Card title="Импорт сотрудников">
      <div className="flex flex-col gap-3">
        <p className="text-stone-700">
          Вставьте адреса через запятую или с новой строки либо загрузите CSV из HR-системы. Каждый получит письмо с
          личной ссылкой; повторный импорт того же списка никого не пригласит дважды.
        </p>
        <Field label="Адреса почты" hint={emails.length ? `Найдено адресов: ${emails.length}` : undefined}>
          {(a11y) => (
            <Textarea
              {...a11y}
              rows={4}
              placeholder={"aigerim@company.kz\ndaniyar@company.kz"}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          )}
        </Field>
        <label className="text-sm font-semibold text-pine-800 underline">
          Загрузить CSV
          <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={readFile} />
        </label>
        {emails.length > IMPORT_MAX && (
          <p className="text-sm text-berry-700">За один раз — не больше {IMPORT_MAX} адресов.</p>
        )}
        <InlineError error={importMembers.error} />
        {importMembers.data && (
          <p role="status" className="rounded-xl bg-pine-50 p-3 text-sm text-pine-900">
            Отправили приглашений: {importMembers.data.invited}. Пропущено (уже в группе или уже приглашены):{" "}
            {importMembers.data.skipped}.
          </p>
        )}
        <Button
          disabled={emails.length === 0 || emails.length > IMPORT_MAX}
          loading={importMembers.isPending}
          onClick={() => importMembers.mutate(emails, { onSuccess: () => setText("") })}
        >
          Пригласить{" "}
          {emails.length > 0 ? `${emails.length} ${plural(emails.length, ["человека", "человека", "человек"])}` : ""}
        </Button>
        {items.length > 0 && (
          <details className="text-sm">
            <summary className="cursor-pointer text-stone-700">
              Приглашено по списку: {items.length}, вступили: {joined}
            </summary>
            <ul className="mt-2 flex max-h-60 flex-col gap-1 overflow-y-auto">
              {items.map((item) => (
                <li key={item.email} className="flex justify-between gap-3">
                  <span className="truncate">{item.email}</span>
                  <span className={item.joined ? "text-pine-800" : "text-stone-500"}>
                    {item.joined ? "в группе" : "ждём"}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </Card>
  );
}
