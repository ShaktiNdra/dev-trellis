import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import { DrizzleAdapter } from "@auth/drizzle-adapter";

import { db } from "@/drizzle";
import { users, accounts } from "@/drizzle/schema";

export const { handlers, signIn, signOut, auth } = NextAuth({

    adapter: DrizzleAdapter(db, {
        usersTable: users,
        accountsTable: accounts,
    }),

    providers: [Google, GitHub],

    session: {
        strategy: "jwt",
    },

    callbacks: {
        async session({ session, token }) {

            if (session.user && token.sub) {
                session.user.id = token.sub;
            }

            return session;
        },
    },

    pages: {
        signIn: "/login",
        error: "/login",
    },
});