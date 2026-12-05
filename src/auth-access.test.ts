import type { Session } from "next-auth";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import DunningSettingsPage from "./app/(panel)/settings/dunning/page";
import { authConfig } from "./auth.config";

const { readSession } = vi.hoisted(() => ({
  readSession: vi.fn<() => Promise<Session | null>>(),
}));

vi.mock("@/auth", () => ({ auth: readSession }));
vi.mock("@/lib/env", () => ({ getAuthSecret: () => "unit-test-secret" }));
vi.mock("next/navigation", () => ({
  redirect(path: string): never {
    throw new Error(`Redirección a ${path}`);
  },
}));

const expires = "2099-01-01T00:00:00.000Z";

describe("Acceso al panel", () => {
  const { authorized } = authConfig().callbacks;

  it("permite abrir el login sin sesión", () => {
    const request = new NextRequest("http://localhost:3000/login");

    expect(authorized({ request, auth: null })).toBe(true);
  });

  it("bloquea el dashboard sin sesión", () => {
    const request = new NextRequest("http://localhost:3000/dashboard");

    expect(authorized({ request, auth: null })).toBe(false);
  });

  it("permite entrar al dashboard a un operador con sesión", () => {
    const request = new NextRequest("http://localhost:3000/dashboard");
    const auth: Session = { expires, user: { role: "OPERATOR" } };

    expect(authorized({ request, auth })).toBe(true);
  });
});

describe("Acceso a /settings/dunning", () => {
  it("redirige al login cuando no hay sesión", async () => {
    readSession.mockResolvedValueOnce(null);

    await expect(DunningSettingsPage()).rejects.toThrow("Redirección a /login");
  });

  it("redirige al dashboard cuando la sesión es de operador", async () => {
    readSession.mockResolvedValueOnce({ expires, user: { role: "OPERATOR" } });

    await expect(DunningSettingsPage()).rejects.toThrow(
      "Redirección a /dashboard",
    );
  });

  it("redirige al dashboard cuando la sesión no tiene rol", async () => {
    readSession.mockResolvedValueOnce({ expires, user: {} });

    await expect(DunningSettingsPage()).rejects.toThrow(
      "Redirección a /dashboard",
    );
  });

  it("permite el acceso a un administrador", async () => {
    readSession.mockResolvedValueOnce({ expires, user: { role: "ADMIN" } });

    await expect(DunningSettingsPage()).resolves.toBeDefined();
  });
});
