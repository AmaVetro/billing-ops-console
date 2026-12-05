import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";
import { PanelNav } from "@/components/panel-nav";

export default async function PanelLayout({
    children,
    }: Readonly<{
    children: React.ReactNode;
    }>) {
    const session = await auth();

    return (
        <div className="flex min-h-screen flex-col md:flex-row">
            <aside className="flex shrink-0 flex-col border-b border-sidebar-border bg-sidebar p-4 md:w-64 md:border-b-0 md:border-r">
                <p className="mb-4 px-3 text-sm font-semibold text-sidebar-foreground">
                Billing Ops Console
                </p>
                <PanelNav canManageDunning={session?.user?.role === "ADMIN"} />
                <form
                    className="mt-auto px-3 pt-4"
                    action={async () => {
                        "use server";
                        await signOut({ redirectTo: "/login" });
                    }}
                    >
                    <Button type="submit" variant="outline" className="w-full">
                        Cerrar sesión
                    </Button>
                </form>
            </aside>
            <div className="min-w-0 flex-1 p-4 sm:p-6">{children}</div>
        </div>
    );
}

/* 
Explicación de cómo funciona el form que esta ahí arriba,
que hace que al usar al button Cerrar sesión, se ejecute 
la action que está arriba suyo:

"Dentro de un <form>, un botón type="submit" envía ese formulario, y React ejecuta la función 
que pusiste en action (ahí en action comúnmente está algun handler como signOut, 
usado con "await" ya que se requiere que dicho handler funcione asíncronamente, esperando
la "promesa" desde el servidor. Recordar que muchos de estos handlers como signOut
Son exportados directamente desde src/auth.ts, de ahí nacen, ya que auth.ts
tiene conexión directa con prisma, y por ende con la db).
Es HTML estándar más una capa de React 19 y Next.js:
Al hacer clic en Cerrar sesión, el navegador envía el <form> que lo contiene, 
porque el botón es type="submit".
En React 19, action puede recibir una función en vez de una URL. Al enviarse el formulario, 
React llama esa función.
"use server" convierte esa función en una server action de Next.js. Corre en el servidor, 
no en el navegador. Ahí puede llamar a signOut, que necesita leer y escribir cookies.
El vínculo lo da que el botón esté dentro de ese <form>. Si el botón fuera type="button", 
no enviaría el formulario y signOut no se ejecutaría. 
El formulario del login funciona igual: su action llama a signIn con el correo y la contraseña."
*/
