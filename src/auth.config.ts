import type { NextAuthConfig } from "next-auth";
import { getAuthSecret } from "@/lib/env";


//Este archivo tiene las reglas para el archivo Middleware.ts
//Corrobora si ya hay sesión en una cookie. Por eso habla tanto de session
//en el código.
//Si no hay sesión hace que middleware redirija a /login.
//Si hay sesión, redirige al usuario hacia el app router.
//Al mismo tiempo, aquí también se corrobora el Rol, desde aquí
//ya se identifica el Rol del usuario para ir a decirle a Middleware
//qué tipo de rol es y con qué privilegios (token) debe enviar al usuario
//hacia el app router.

export const authConfig = () =>
  ({
    //Segunda parte del secret validado por Zod:
    //Aquí abajo, getAuthsecret le entrega el secret a Auth.js
    //Tercera parte en lib/env.ts
    secret: getAuthSecret(),
    pages: {
      signIn: "/login",
    },
    session: { strategy: "jwt" },
    providers: [],
    callbacks: {
      authorized({ auth, request }) {
        const isLoggedIn = !!auth?.user;
        const isLoginPage = request.nextUrl.pathname === "/login";

        if (isLoginPage) {
          return true;
        }

        return isLoggedIn;
      },
      jwt({ token, user }) {
        if (user) { //Aquí corrobora el rol, dependiendo del rol, envía de vuelta el token específico de ese rol
          token.role = user.role;
        }
        return token;
      },
      session({ session, token }) {
        const role = token.role;
        if (session.user && (role === "ADMIN" || role === "OPERATOR")) {
          session.user.role = role;
        }
        return session;
      },
    },
  }) satisfies NextAuthConfig;
