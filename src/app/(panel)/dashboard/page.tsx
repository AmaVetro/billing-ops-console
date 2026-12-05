import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const sections = [
  {
    href: "/events",
    title: "Eventos",
    description: "Historial de eventos recibidos de Stripe.",
    action: "Ver eventos",
  },
  {
    href: "/cases",
    title: "Casos",
    description: "Cola de trabajo de pagos fallidos.",
    action: "Ver casos",
  },
  {
    href: "/subscriptions",
    title: "Suscripciones",
    description: "Estado de las suscripciones registradas por Stripe.",
    action: "Ver suscripciones",
  },
] as const;

export default function DashboardPage() {
  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map(({ href, title, description, action }) => (
          <Card key={href}>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline">
                <Link href={href}>{action}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
