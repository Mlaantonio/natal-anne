import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import crypto from "crypto";
import { prisma } from "./prisma";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "chave-secreta-desenvolvimento-trocar-em-prod"
);

export const AUTH_COOKIE_NAME = "quiz_auth_token";
const SESSION_DURATION_DAYS = 7;

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Cria um registro em AccessSession, assina o JWT e grava o cookie HttpOnly.
 */
export async function createSession(userId: string) {
  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000
  );

  const reqHeaders = await headers();
  const ipAddress =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    reqHeaders.get("x-real-ip") ||
    "unknown";
  const userAgent = reqHeaders.get("user-agent") || "unknown";

  // 1. Cria a sessão no banco para obter o session.id (jti)
  const session = await prisma.accessSession.create({
    data: {
      userId,
      tokenHash: crypto.randomUUID(), // placeholder temporário antes de assinar o JWT
      ipAddress,
      userAgent,
      expiresAt,
    },
  });

  // 2. Assina o JWT com userId e sessionId
  const token = await new SignJWT({ userId, sessionId: session.id })
    .setProtectedHeader({ alg: "HS256" })
    .setJti(session.id)
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(JWT_SECRET);

  // 3. Atualiza o registro com o hash SHA-256 do token emitido
  await prisma.accessSession.update({
    where: { id: session.id },
    data: { tokenHash: hashToken(token) },
  });

  // 4. Define o cookie seguro HttpOnly
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });

  return { token, session };
}

/**
 * Valida o cookie JWT + status da sessão no banco (expiração e revogação).
 * Retorna o usuário autenticado ou null.
 */
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, JWT_SECRET);
    const sessionId = payload.sessionId as string | undefined;
    const userId = payload.userId as string | undefined;

    if (!sessionId || !userId) return null;

    const session = await prisma.accessSession.findUnique({
      where: { id: sessionId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!session) return null;
    if (session.isRevoked || session.expiresAt < new Date()) {
      return null;
    }

    // Atualiza lastActiveAt sem bloquear a resposta
    prisma.accessSession
      .update({
        where: { id: session.id },
        data: { lastActiveAt: new Date() },
      })
      .catch(() => {});

    return {
      user: session.user,
      sessionId: session.id,
    };
  } catch {
    return null;
  }
}

/**
 * Revoga a sessão atual no banco e remove o cookie (Logout).
 */
export async function revokeCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      if (payload.sessionId) {
        await prisma.accessSession.update({
          where: { id: payload.sessionId as string },
          data: { isRevoked: true },
        });
      }
    } catch {
      // Token já inválido ou expirado; apenas limpa o cookie
    }
  }

  cookieStore.delete(AUTH_COOKIE_NAME);
}