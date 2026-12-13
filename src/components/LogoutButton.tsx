"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="flex items-center gap-2 rounded-lg border border-ivory-300 bg-ivory-100 px-3.5 py-2 text-sm font-medium text-ivory-800 transition hover:bg-red-50 hover:border-red-300 hover:text-red-700"
    >
      <LogOut className="h-4 w-4" />
      Sair
    </button>
  );
}