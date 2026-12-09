import Stripe from "stripe";
import {
  InvalidStripeWebhookSignatureError,
  type StripeWebhookVerifier,
} from "@/application/ports/stripe-webhook-verifier";

export function createStripeWebhookVerifier(
  webhookSecret: string,
): StripeWebhookVerifier {
  if (!webhookSecret.trim()) {
    throw new Error("STRIPE_WEBHOOK_SECRET debe contener un secreto no vacío.");
  }

  return {
    verify(rawBody, signature) {
      try {
        return Stripe.webhooks.constructEvent(
          rawBody,
          signature,
          webhookSecret,
        );
      } catch (error) {
        if (error instanceof Stripe.errors.StripeSignatureVerificationError) {
          throw new InvalidStripeWebhookSignatureError();
        }

        throw error;
      }
    },
  };
}
