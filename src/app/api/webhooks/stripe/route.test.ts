import Stripe from "stripe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const { createMany } = vi.hoisted(() => ({ createMany: vi.fn() }));

vi.mock("@/infrastructure/db/prisma", () => ({
  getPrisma: () => ({ stripeEvent: { createMany } }),
}));

const webhookSecret = "whsec_route_test";
const stripeEvent = {
  id: "evt_route_test",
  object: "event",
  type: "invoice.payment_failed",
  livemode: false,
  data: { object: { id: "in_route_test", description: "Factura de prueba" } },
};
const rawBody = JSON.stringify(stripeEvent, null, 2);

function createRequest(body: string = rawBody, signedBody: string = body) {
  const signature = Stripe.webhooks.generateTestHeaderString({
    payload: signedBody,
    secret: webhookSecret,
  });

  return new Request("http://localhost/api/webhooks/stripe", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "stripe-signature": signature,
    },
    body,
  });
}

beforeEach(() => {
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", webhookSecret);
  createMany.mockReset();
  createMany.mockResolvedValue({ count: 1 });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/webhooks/stripe", () => {
  it("verifica el cuerpo original y persiste el payload completo", async () => {
    const response = await POST(createRequest());

    expect(response.status).toBe(200);
    expect(createMany).toHaveBeenCalledExactlyOnceWith({
      data: {
        id: stripeEvent.id,
        type: stripeEvent.type,
        payload: stripeEvent,
      },
      skipDuplicates: true,
    });
  });

  it("rechaza el cuerpo alterado antes de guardar el evento", async () => {
    const response = await POST(
      createRequest(JSON.stringify(stripeEvent), rawBody),
    );

    expect(response.status).toBe(400);
    expect(createMany).not.toHaveBeenCalled();
  });

  it("responde con un error si falla el guardado", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    createMany.mockRejectedValueOnce(
      new Error("Error de persistencia simulado"),
    );

    const response = await POST(createRequest());

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: "No se pudo recibir el webhook de Stripe.",
    });
  });
});
