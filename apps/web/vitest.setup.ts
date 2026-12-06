import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Без globals в vitest Testing Library не очищает DOM сама: иначе разметка
// предыдущего теста остаётся и запросы находят по два элемента.
afterEach(() => cleanup());
