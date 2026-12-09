import Stripe from "stripe";
import { describe, expect, it } from "vitest";
import { InvalidStripeWebhookSignatureError } from "@/application/ports/stripe-webhook-verifier";
import { createStripeWebhookVerifier } from "./stripe-webhook-verifier";

const webhookSecret = "whsec_unit_test";
const event = {
  id: "evt_test_webhook",
  object: "event",
  type: "invoice.payment_failed",
  data: { object: { id: "in_test_invoice" } },
};
const rawBody = JSON.stringify(event, null, 2);

describe("Verificación de webhooks de Stripe", () => {
  it("devuelve el evento cuando la firma y el cuerpo coinciden", () => {
    const verifier = createStripeWebhookVerifier(webhookSecret);
    const signature = Stripe.webhooks.generateTestHeaderString({
      payload: rawBody,
      secret: webhookSecret,
    });

    expect(verifier.verify(rawBody, signature)).toEqual(event);
  });

  it("rechaza una firma que no corresponde al cuerpo recibido", () => {
    const verifier = createStripeWebhookVerifier(webhookSecret);
    const signature = Stripe.webhooks.generateTestHeaderString({
      payload: rawBody,
      secret: webhookSecret,
    });
    const alteredBody = JSON.stringify(event);

    expect(() => verifier.verify(alteredBody, signature)).toThrow(
      InvalidStripeWebhookSignatureError,
    );
  });

  it("rechaza iniciar el verificador con un secreto vacío", () => {
    expect(() => createStripeWebhookVerifier(" ")).toThrow(
      "STRIPE_WEBHOOK_SECRET debe contener un secreto no vacío.",
    );
  });
});
