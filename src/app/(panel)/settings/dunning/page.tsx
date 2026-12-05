import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function DunningSettingsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <main>
      <h1 className="text-2xl font-semibold tracking-tight">
        Reglas de dunning
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Configuración de recordatorios de cobro. Aún sin reglas.
      </p>
    </main>
  );
}
