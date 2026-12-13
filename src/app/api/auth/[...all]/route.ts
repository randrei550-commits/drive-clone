import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Catch-all: /api/auth/* (sign-in, callback/github, get-session, sign-out...) ajunge la Better Auth.
export const { GET, POST } = toNextJsHandler(auth);
