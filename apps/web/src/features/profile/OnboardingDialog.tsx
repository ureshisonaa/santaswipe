"use client";

import { cleanOnboardingAnswers, onboardingQuestionAnswered, onboardingQuestions, type OnboardingAnswers, type OnboardingKey } from "@santaswipe/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { InlineError } from "@/components/States";
import { meKey, useLogout } from "@/features/auth/api";
import { apiFetch } from "@/lib/api/client";
import type { Me } from "@/lib/api/contract";
import { Brand } from "@/components/Brand";

export function OnboardingDialog({ me, returnTo }: { me: Me; returnTo: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useLogout();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [answers, setAnswers] = useState<OnboardingAnswers>(() => ({ displayName: me.profile.name, ...me.onboarding?.answers }));
  const [step, setStep] = useState(() => {
    if (me.onboarding?.completed || !me.onboarding?.answers.displayName) return 0;
    const saved = { displayName: me.profile.name, ...me.onboarding?.answers };
    const first = onboardingQuestions(saved).findIndex((q) => !onboardingQuestionAnswered(q, saved));
    return first < 0 ? onboardingQuestions(saved).length - 1 : first;
  });
  const [validation, setValidation] = useState("");
  const questions = onboardingQuestions(answers);
  const question = questions[Math.min(step, questions.length - 1)]!;
  const last = step === questions.length - 1;
  const value = answers[question.id];
  const save = useMutation({
    mutationFn: (completed: boolean) => apiFetch<Me>("/me/onboarding", { method: "PUT", body: { answers: cleanOnboardingAnswers(answers), completed } }),
    onSuccess: (updated, completed) => {
      if (completed) {
        queryClient.setQueryData(meKey, updated);
        dialog.current?.close();
        router.replace(returnTo === "/welcome" ? "/groups" : returnTo);
      } else setStep((current) => current + 1);
    },
  });
  useEffect(() => { if (dialog.current && !dialog.current.open) dialog.current.showModal(); }, []);
  useEffect(() => { heading.current?.focus(); }, [question.id]);

  function choose(key: OnboardingKey, choice: string) {
    setValidation("");
    save.reset();
    if (question.type !== "multiple") {
      setAnswers((previous) => cleanOnboardingAnswers({ ...previous, [key]: choice }));
      return;
    }
    const selected = Array.isArray(answers[key]) ? answers[key] as string[] : [];
    let next = selected.includes(choice) ? selected.filter((item) => item !== choice) : [...selected, choice];
    if (key === "exams") {
      if (choice === "Сейчас не готовлюсь") next = selected.includes(choice) ? [] : [choice];
      else next = next.filter((item) => item !== "Сейчас не готовлюсь");
    }
    setAnswers((previous) => ({ ...previous, [key]: next }));
  }
  function next() {
    if (!onboardingQuestionAnswered(question, answers)) {
      setValidation(question.type === "text" ? "Введите имя: от 2 до 40 символов." : "Выберите хотя бы один вариант.");
      return;
    }
    setValidation("");
    save.mutate(last);
  }
  return (
    <div className="onboarding-stage">
      <dialog ref={dialog} className="onboarding-dialog" aria-labelledby="onboarding-title" onCancel={(event) => event.preventDefault()}>
        <div className="onboarding-top"><Brand compact /><span>Твоя история подарков</span></div>
        <div className="onboarding-progress" role="progressbar" aria-label="Заполнение анкеты" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={step + 1}><span style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
        <div className="onboarding-body" key={question.id}>
          <div className="onboarding-eyebrow"><span>{question.section}</span><span>{step + 1} / {questions.length}</span></div>
          <div className="onboarding-gift" aria-hidden="true">✧</div>
          <h1 id="onboarding-title" ref={heading} tabIndex={-1}>{question.title}</h1>
          <p id="onboarding-hint">{question.hint ?? (question.type === "multiple" ? "Можно выбрать несколько вариантов." : "Выбери один вариант — тот, что ближе тебе.")}</p>
          <form onSubmit={(event) => { event.preventDefault(); next(); }}>
            {question.type === "text" ? <input aria-label="Имя или предпочитаемое обращение" aria-describedby="onboarding-hint" className="onboarding-name" autoComplete="given-name" maxLength={40} value={typeof value === "string" ? value : ""} placeholder="Например, Алия" onChange={(event) => choose("displayName", event.target.value)} /> : (
              <fieldset className="onboarding-options" disabled={save.isPending}>
                <legend className="sr-only">{question.title}</legend>
                {question.options?.map((option) => {
                  const selected = Array.isArray(value) ? (value as readonly string[]).includes(option) : value === option;
                  return <label className={`onboarding-option ${selected ? "is-selected" : ""}`} key={option}>
                    <input type={question.type === "multiple" ? "checkbox" : "radio"} name={question.id} value={option} checked={selected} onChange={() => choose(question.id, option)} />
                    <span>{option}</span><span className="option-check" aria-hidden="true">{selected ? "✓" : ""}</span>
                  </label>;
                })}
              </fieldset>
            )}
            {validation && <p className="onboarding-error" role="alert">{validation}</p>}
            <InlineError error={save.error} />
            <div className="onboarding-actions">
              <Button variant="ghost" disabled={step === 0 || save.isPending} onClick={() => { setStep(step - 1); setValidation(""); save.reset(); }}>Назад</Button>
              <Button type="submit" loading={save.isPending}>{last ? "Готово, это я!" : "Далее"}</Button>
            </div>
          </form>
        </div>
        <footer className="onboarding-footer"><span>Сохраняем после «Далее». Имя видно в группах, остальные ответы — только тебе.</span><button type="button" disabled={logout.isPending || save.isPending} onClick={() => logout.mutate(undefined, { onSettled: () => router.replace("/login") })}>Выйти</button></footer>
      </dialog>
    </div>
  );
}
