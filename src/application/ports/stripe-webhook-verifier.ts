export interface VerifiedStripeEvent {
  id: string;
  type: string;
  data: { object: unknown };
}

export interface StripeWebhookVerifier {
  verify(rawBody: string, signature: string): VerifiedStripeEvent;
}

export class InvalidStripeWebhookSignatureError extends Error {
  constructor() {
    super("La firma del webhook de Stripe no es válida.");
    this.name = "InvalidStripeWebhookSignatureError";
  }
}
