import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { OnboardingAnswers } from "@santaswipe/contracts";
import type { Me } from "@/lib/api/contract";
import { apiFetch } from "@/lib/api/client";
import { OnboardingDialog } from "./OnboardingDialog";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/features/auth/api", () => ({ meKey: ["me"], useLogout: () => ({ isPending: false, mutate: vi.fn() }) }));
vi.mock("@/lib/api/client", () => ({ apiFetch: vi.fn() }));
const oldAnswers: OnboardingAnswers = { displayName: "Алия", age: "23–27", city: "Караганда", activity: "Работаю", day: "За компьютером", workField: "IT и технологии", workFormat: "Удалённо", workHobbies: ["Чтение"], workComfort: ["Гаджеты"] };
const me: Me = { id: "test-onboarding", email: "test@example.invalid", emailVerified: false, profile: { name: "Алия", avatarPreset: "star" }, onboarding: { answers: oldAnswers, completed: false } };
beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.setAttribute("open", ""); } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.removeAttribute("open"); } });
  vi.mocked(apiFetch).mockImplementation(async (_path, options) => ({ ...me, onboarding: options!.body }));
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it("продолжает старую анкету с подарков, проверяет открытый ответ и позволяет пропустить хобби", async () => {
  render(<QueryClientProvider client={new QueryClient()}><OnboardingDialog me={me} returnTo="/demo" /></QueryClientProvider>);
  expect(await screen.findByRole("heading", { name: "Что тебе нравится?" })).toBeInTheDocument();
  fireEvent.click(screen.getByText("Книги", { exact: true }));
  fireEvent.click(screen.getByText("Технологии и гаджеты", { exact: true }));
  fireEvent.click(screen.getByRole("button", { name: "Далее" }));
  await screen.findByRole("heading", { name: "Какой подарок тебе ближе?" });
  fireEvent.click(screen.getByText("Практичный", { exact: true }));
  fireEvent.click(screen.getByRole("button", { name: "Далее" }));
  await screen.findByRole("heading", { name: "Что ты точно не хотел бы получить?" });
  fireEvent.click(screen.getByRole("button", { name: "Далее" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Напишите ответ");
  fireEvent.change(screen.getByRole("textbox", { name: "Что ты точно не хотел бы получить?" }), { target: { value: "Косметику" } });
  fireEvent.click(screen.getByRole("button", { name: "Далее" }));
  await screen.findByRole("heading", { name: "Есть ли у тебя хобби или особые интересы, о которых стоит знать Санте?" });
  fireEvent.click(screen.getByRole("button", { name: "Пропустить" }));
  await screen.findByRole("heading", { name: "Как относишься к подаркам ручной работы?" });
  fireEvent.click(screen.getByText("Очень люблю", { exact: true }));
  fireEvent.click(screen.getByRole("button", { name: "Далее" }));
  await screen.findByRole("heading", { name: "Есть ли ограничения или пожелания?" });
  fireEvent.click(screen.getByText("Аллергии или пищевые ограничения", { exact: true }));
  fireEvent.change(screen.getByRole("textbox", { name: "Уточни ограничения или пожелания (необязательно)" }), { target: { value: "Тестовое ограничение" } });
  fireEvent.click(screen.getByText("Нет ограничений", { exact: true }));
  expect(screen.queryByRole("textbox", { name: "Уточни ограничения или пожелания (необязательно)" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Готово, это я!" }));
  await waitFor(() => expect(replace).toHaveBeenCalledWith("/demo"));
  const final = vi.mocked(apiFetch).mock.calls.at(-1)![1]!.body as { answers: OnboardingAnswers; completed: boolean };
  expect(final.completed).toBe(true);
  expect(final.answers).toMatchObject({ ...oldAnswers, giftCategories: ["Книги", "Технологии и гаджеты"], giftHobbies: "", giftRestrictions: ["Нет ограничений"] });
  expect(final.answers.restrictionDetails).toBeUndefined();
});

