import type { Prisma } from "@prisma/client";
import { getPrisma } from "@/infrastructure/db/prisma";

export async function saveStripeEvent(
  id: string,
  type: string,
  rawBody: string,
) {
  const payload = JSON.parse(rawBody) as Prisma.InputJsonObject;

  await getPrisma().stripeEvent.createMany({
    data: { id, type, payload },
    skipDuplicates: true,
  });
}
