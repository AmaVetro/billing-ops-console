import { z } from "zod";
import { InvalidStripeWebhookSignatureError } from "@/application/ports/stripe-webhook-verifier";
import { saveStripeEvent } from "@/infrastructure/db/stripe-events";
import { createStripeWebhookVerifier } from "@/infrastructure/stripe/stripe-webhook-verifier";
import { getStripeWebhookSecret } from "@/lib/env";

const stripeTestEventSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  livemode: z.literal(false),
});

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return Response.json(
      { error: "Falta la firma del webhook de Stripe." },
      { status: 400 },
    );
  }

  try {
    const rawBody = await request.text();
    const verifier = createStripeWebhookVerifier(getStripeWebhookSecret());
    const event = stripeTestEventSchema.safeParse(
      verifier.verify(rawBody, signature),
    );

    if (!event.success) {
      return Response.json(
        { error: "Se esperaba un evento válido de Stripe en modo de prueba." },
        { status: 400 },
      );
    }

    await saveStripeEvent(event.data.id, event.data.type, rawBody);

    return Response.json({ received: true });
  } catch (error) {
    if (
      error instanceof InvalidStripeWebhookSignatureError ||
      error instanceof SyntaxError
    ) {
      return Response.json(
        { error: "El webhook de Stripe no es válido." },
        { status: 400 },
      );
    }

    console.error("No se pudo recibir el webhook de Stripe.");
    return Response.json(
      { error: "No se pudo recibir el webhook de Stripe." },
      { status: 500 },
    );
  }
}
