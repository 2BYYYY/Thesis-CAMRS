// NEXT_PUBLIC_* vars are inlined at build time — see Dockerfile's ARG/ENV for
// NEXT_PUBLIC_API_URL. Falling back to localhost keeps local `pnpm dev` working
// without needing a .env file.
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
