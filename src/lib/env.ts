import { z } from "zod";

const nonEmptySecretSchema = z.string().refine((value) => value.trim().length > 0);
const databaseUrlSchema = z
  .string()
  .trim()
  .url()
  .regex(/^postgres(?:ql)?:\/\/[^/?#]+/);


//1ERA PARTE validación Zod del secret.
//Esta validación ocurre cuando se comprueba sesión, o cuando se inicia
//, o cuando se cierra sesión.
//Aquí se lee directamente el auth_secret desde .env, y se le pasa a
//Zod para que lo valide:
//(Segunda parte en auth.config.ts)
export function getAuthSecret() {
  const result = nonEmptySecretSchema.safeParse(
    process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  );

  if (!result.success) {
    throw new Error(
      "Configuración inválida: AUTH_SECRET debe contener un secreto no vacío.",
    );
  }

  return result.data;
}

export function getDatabaseUrl() {
  const result = databaseUrlSchema.safeParse(process.env.DATABASE_URL);

  if (!result.success) {
    throw new Error(
      "Configuración inválida: DATABASE_URL debe contener una URL de PostgreSQL válida.",
    );
  }

  return result.data;
}

export function getStripeWebhookSecret() {
  const result = nonEmptySecretSchema.safeParse(process.env.STRIPE_WEBHOOK_SECRET);

  if (!result.success) {
    throw new Error(
      "Configuración inválida: STRIPE_WEBHOOK_SECRET debe contener un secreto no vacío.",
    );
  }

  return result.data;
}
