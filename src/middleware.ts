import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "chave-secreta-desenvolvimento-trocar-em-prod"
);

const AUTH_COOKIE_NAME = "quiz_auth_token";

// Rotas que exigem usuário autenticado
const PROTECTED_PREFIXES = ["/dashboard", "/meus-quizzes", "/criar-quiz"];

// Rotas de autenticação (redireciona para /dashboard se já estiver logado)
const AUTH_ROUTES = ["/login", "/cadastro"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  let isTokenValid = false;

  if (token) {
    try {
      await jwtVerify(token, JWT_SECRET);
      isTokenValid = true;
    } catch {
      isTokenValid = false;
    }
  }

  // 1. Tentando acessar rota privada sem token válido -> redireciona para /login
  if (isProtectedRoute && !isTokenValid) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);

    const response = NextResponse.redirect(loginUrl);
    if (token) {
      response.cookies.delete(AUTH_COOKIE_NAME);
    }
    return response;
  }

  // 2. Já está logado e acessa /login ou /cadastro -> manda para /dashboard
  if (isAuthRoute && isTokenValid) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/meus-quizzes/:path*",
    "/criar-quiz/:path*",
    "/login",
    "/cadastro",
  ],
};