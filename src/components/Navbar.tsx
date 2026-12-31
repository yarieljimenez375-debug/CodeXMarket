"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { SessionUser, SiteSettings } from "@/lib/types";

interface NavbarProps {
  cartCount?: number;
  onOpenCart?: () => void;
}

export default function Navbar({ cartCount = 0, onOpenCart }: NavbarProps) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginModal, setLoginModal] = useState(false);
  const [username, setUsername] = useState("");
  const [discordId, setDiscordId] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    const loadSession = () => {
      fetch("/api/auth/session")
        .then((r) => r.json())
        .then((d) => {
          setUser(d.user || null);
          setSettings(d.settings || null);
        })
        .catch(() => {});
    };

    if (code) {
      fetch("/api/auth/discord/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.user) setUser(d.user);
          window.history.replaceState({}, "", window.location.pathname);
          loadSession();
        })
        .catch(() => loadSession());
    } else {
      loadSession();
    }
  }, []);

  async function handleDemoLogin(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/demo-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: username || "CodexOwner",
        discordId: discordId || "100000000000000001",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      setLoginModal(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMenuOpen(false);
    window.location.href = "/";
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-red-900/40 bg-[#080405]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="CodexMarket"
                style={{ width: 40, height: 40, minWidth: 40, minHeight: 40 }}
                className="h-10 w-10 rounded-xl border border-red-500/50 object-cover shadow-[0_0_18px_rgba(225,29,56,0.45)]"
              />
              <span className="text-base font-extrabold tracking-tight text-white">
                Codex<span className="text-[#ff3b57]">Market</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-5 text-sm text-zinc-300 md:flex">
              <Link href="/#tienda" className="hover:text-white">Tienda virtual</Link>
              <Link href="/client?tab=planes" className="hover:text-white">Planes</Link>
              <Link href="/client?tab=evaluar" className="hover:text-white">Evaluaciones</Link>
              <Link href="/terms" className="hover:text-white">Términos</Link>
              <a
                href={settings?.discordInvite || "https://discord.gg/cFWFFSZKM"}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#ff3b57]"
              >
                Discord
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {onOpenCart && (
              <button
                onClick={onOpenCart}
                className="rounded-full border border-red-500/40 bg-red-950/40 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-900/50"
              >
                Carrito ({cartCount})
              </button>
            )}

            {!user ? (
              <button
                onClick={() => setLoginModal(true)}
                className="cm-btn-red rounded-full px-5 py-2 text-sm"
              >
                Login
              </button>
            ) : (
              <div className="relative flex items-center gap-2.5">
                <div className="flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-[#1b1508] px-3 py-1.5 text-xs font-bold text-amber-300">
                  <span>💵</span>
                  <span>${Number(user.balance ?? 0).toFixed(2)}</span>
                </div>

                <button
                  type="button"
                  aria-label="Notificaciones"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#140b0e] text-zinc-200 hover:border-red-500/40"
                >
                  🔔
                </button>

                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-full border border-red-500/40 bg-[#180a0e] p-0.5 pr-3 text-sm text-white"
                >
                  <img
                    src={user.avatar || "/logo.png"}
                    alt={user.username}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <span className="hidden font-semibold sm:inline">{user.username}</span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-12 w-56 rounded-2xl border border-red-500/35 bg-[#12070a] p-2 shadow-2xl">
                    <Link
                      href="/client"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-white hover:bg-red-950/60"
                    >
                      <span>👤</span>
                      <span>Panel de Cliente</span>
                    </Link>

                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="mt-1 flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-900/75 to-red-600/75 px-3 py-2.5 text-sm font-bold text-white hover:brightness-110"
                      >
                        <span>🛡️</span>
                        <span>Panel de Admin</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-300 hover:bg-red-950/40"
                    >
                      <span>↪</span>
                      <span>Desconectar</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {loginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="cm-glass w-full max-w-md rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Iniciar sesión en CodexMarket</h3>
              <button onClick={() => setLoginModal(false)} className="text-zinc-400 hover:text-white">✕</button>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Conecta con Discord OAuth2 o usa acceso rápido local para probar el Panel de Cliente y Admin.
            </p>
            <a
              href="/api/auth/discord"
              className="mt-4 flex w-full items-center justify-center rounded-xl border border-red-500/40 bg-[#1c0c11] py-2.5 text-sm font-semibold text-white hover:bg-[#2b1018]"
            >
              Continuar con Discord
            </a>
            <form onSubmit={handleDemoLogin} className="mt-4 space-y-3 border-t border-white/10 pt-4">
              <input
                className="cm-input w-full text-sm"
                placeholder="Nombre de usuario (ej. CodexOwner)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <input
                className="cm-input w-full text-sm"
                placeholder="Discord ID (ej. 100000000000000001 para admin)"
                value={discordId}
                onChange={(e) => setDiscordId(e.target.value)}
              />
              <button type="submit" className="cm-btn-red w-full rounded-xl py-2.5 text-sm">
                Entrar ahora
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
