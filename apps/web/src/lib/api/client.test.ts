import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch } from "./client";
import { errorMessage } from "./errors";

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiFetch", () => {
  it("разбирает ошибку в формате API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse(422, {
          error: { code: "DRAW_IMPOSSIBLE", message: "No assignment", requestId: "req-1" },
        }),
      ),
    );

    const error = await apiFetch("/groups/1/draw", { method: "POST" }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe("DRAW_IMPOSSIBLE");
    expect((error as ApiError).status).toBe(422);
    expect((error as ApiError).requestId).toBe("req-1");
  });

  it("ответ без JSON превращает в HTTP-ошибку", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("Bad gateway", { status: 502 })));
    const error = (await apiFetch("/me").catch((e: unknown) => e)) as ApiError;
    expect(error.code).toBe("HTTP_502");
  });

  it("обрыв сети помечает как NETWORK_ERROR", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    const error = (await apiFetch("/me").catch((e: unknown) => e)) as ApiError;
    expect(error.isNetwork).toBe(true);
    expect(errorMessage(error)).toMatch(/Нет связи/);
  });

  it("204 возвращает undefined", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 204 })));
    expect(await apiFetch("/auth/logout", { method: "POST" })).toBeUndefined();
  });

  it("шлёт тело как JSON с префиксом /api/v1", async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => jsonResponse(200, { ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    await apiFetch("/groups", { method: "POST", body: { name: "Офис" } });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/api/v1/groups");
    expect(init?.body).toBe('{"name":"Офис"}');
    expect((init?.headers as Record<string, string>)["content-type"]).toBe("application/json");
  });
});

describe("errorMessage", () => {
  it("код важнее статуса", () => {
    const error = new ApiError({ status: 422, code: "CONSTRAINTS_REVEAL_PAIR", message: "x" });
    expect(errorMessage(error)).toMatch(/вычислить/);
  });

  it("неизвестный код — текст по статусу", () => {
    const error = new ApiError({ status: 403, code: "SOMETHING_NEW", message: "x" });
    expect(errorMessage(error)).toMatch(/нет доступа/);
  });

  it("не показывает человеку технический текст сервера", () => {
    const error = new ApiError({ status: 500, code: "INTERNAL", message: "TypeError at line 42" });
    expect(errorMessage(error)).not.toMatch(/TypeError/);
  });
});
