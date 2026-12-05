import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import { z } from "zod";
import { authConfig } from "@/auth.config";
import { getPrisma } from "@/infrastructure/db/prisma";

const credentialsSchema = z.object({
    //Zod (librería) validando todo en nuestro sistema:
    email: z.string().trim().regex(/^[^\s@]+@[^\s@]+$/),
    password: z.string().min(1),
});

//Auth.ts exporta handlers como auth, signIn, signOut para que
//Sean usados dentro de botones o formularios a lo largo del sistema.
export const { handlers, auth, signIn, signOut } = NextAuth(() => {
    const config = authConfig();
    const prisma = getPrisma();

    return {
        ...config,
        adapter: PrismaAdapter(prisma),
        providers: [
            Credentials({
                credentials: {
                    email: { label: "Email", type: "email" },
                    password: { label: "Password", type: "password" },
                },
                authorize: async (credentials) => {
                    const parsed = credentialsSchema.safeParse(credentials);

                    if (!parsed.success) {
                        return null;
                    }

                    const { email, password } = parsed.data;

                    const user = await prisma.user.findUnique({ where: { email } });

                    if (!user?.passwordHash) {
                        return null;
                    }

                    const passwordOk = await compare(password, user.passwordHash);

                    if (!passwordOk) {
                        return null;
                    }

                    return {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        role: user.role,
                    };
                },
            }),
        ],
    };
});
