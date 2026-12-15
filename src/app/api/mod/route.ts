import { timingSafeEqual } from "crypto";

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const password =
    typeof body === "object" && body !== null && "password" in body
      ? (body as { password?: unknown }).password
      : undefined;

  if (typeof password !== "string") {
    return Response.json({ error: "Password required" }, { status: 400 });
  }

  if (process.env.NODE_ENV === "production" && !process.env.MOD_PASSWORD) {
    console.warn("⚠️ MOD_PASSWORD env var is not set in production.");
  }

  const correctPassword = process.env.MOD_PASSWORD || "mod";

  if (safeCompare(password, correctPassword)) {
    return Response.json({ success: true });
  }

  return Response.json({ error: "Unauthorized" }, { status: 401 });
}
