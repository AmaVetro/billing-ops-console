import type { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";


// Este es el archivo que hace posible que la sesión contenga a un Rol
// Para lograrlo, arriba importó a modo de tipos de TS, a Role (desde la librería del cliente prisma)
// y a DefaultSession, desde la librería next-auth


//Finalmente con estos dos tipos nuevos esenciales, declara un modulo que contiene tanto al rol
//de los usuarios, y a la sesión para poder ser recordada ante refrescos y cosas de ese estilo,
//conservando el Rol.



declare module "next-auth" {
  interface User {
    role?: Role;
  }

  interface Session {
    user: DefaultSession["user"] & { role?: Role };
  }
}
