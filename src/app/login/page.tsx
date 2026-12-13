"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
    const payload = isRegister ? { name, email, password } : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Falha na autenticação.");
        setLoading(false);
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Erro de conexão com o servidor.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 text-ivory-900">
      <div className="w-full max-w-md rounded-2xl border border-ivory-200 bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <Link href="/" aria-label="Página inicial" className="inline-block">
            <BrandLogo size="lg" />
          </Link>
          <h1 className="mt-3 text-xl font-bold">
            {isRegister ? "Criar nova conta" : "Acessar área do criador"}
          </h1>
          <p className="mt-1 text-sm text-ivory-600">
            {isRegister
              ? "Cadastre-se para gerenciar quizzes privados e públicos"
              : "Entre para acessar seus quizzes privados e salas"}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-sm font-medium text-ivory-700">Nome</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                className="mt-1 w-full rounded-lg border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-ivory-900 focus:border-gold-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-ivory-700">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@quiz.com"
              className="mt-1 w-full rounded-lg border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-ivory-900 focus:border-gold-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ivory-700">Senha</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="mt-1 w-full rounded-lg border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-ivory-900 focus:border-gold-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gold-shine py-2.5 font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {loading
              ? "Aguarde..."
              : isRegister
              ? "Criar Conta e Entrar"
              : "Entrar com Token"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-ivory-600">
          {isRegister ? "Já possui conta?" : "Ainda não tem conta?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
            className="font-semibold text-gold-700 hover:underline"
          >
            {isRegister ? "Fazer login" : "Cadastre-se"}
          </button>
        </div>
      </div>
    </div>
  );
}