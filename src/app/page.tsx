"use client";

import React, { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import type { Plan, Product, Review, SiteSettings } from "@/lib/types";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [category, setCategory] = useState("Todos");
  const [cart, setCart] = useState<Product[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/store")
      .then((r) => r.json())
      .then((d) => {
        setProducts(Array.isArray(d.products) ? d.products : []);
        setPlans(Array.isArray(d.plans) ? d.plans : []);
        setReviews(Array.isArray(d.reviews) ? d.reviews : []);
        setSettings(d.settings || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(["Todos"]);
    for (const p of products) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (category === "Todos") return products;
    return products.filter((p) => p.category === category);
  }, [products, category]);

  const cartTotal = cart.reduce((acc, item) => acc + Number(item.price || 0), 0);

  function addToCart(product: Product) {
    setCart((prev) => [...prev, product]);
    setCartOpen(true);
  }

  function removeFromCart(index: number) {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="min-h-screen bg-[#070507] text-white">
      <Navbar cartCount={cart.length} onOpenCart={() => setCartOpen(true)} />

      <section className="relative overflow-hidden border-b border-red-950/60 py-16 md:py-24">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 text-center">
          <img
            src="/logo.png"
            alt="CodexMarket"
            className="mb-6 h-28 w-28 rounded-3xl border border-red-500/40 object-cover shadow-[0_0_50px_rgba(225,29,56,0.45)]"
          />
          <span className="rounded-full border border-red-500/35 bg-red-950/40 px-4 py-1 text-xs font-semibold tracking-wide text-red-200">
            CodexMarket • Sistemas MTA:SA
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">
            Basta de scripts amateurs.{" "}
            <span className="bg-gradient-to-r from-[#ff4d67] to-[#e11d38] bg-clip-text text-transparent">
              Sistemas hechos para MTA:SA
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm text-zinc-400 sm:text-base">
            Catálogo gestionado en tiempo real desde el Panel de Admin, licencias, compilador LUAC y entregas directas.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="#tienda" className="cm-btn-red rounded-full px-7 py-3 text-sm">
              Explorar tienda
            </a>
            <a
              href={settings?.discordInvite || "https://discord.gg/cFWFFSZKM"}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-zinc-200 hover:bg-white/10"
            >
              Servidor de Discord
            </a>
          </div>
        </div>
      </section>

      <section id="tienda" className="mx-auto max-w-7xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Tienda virtual</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Los productos se publican y administran directamente desde el Panel de Admin.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? "bg-[#e11d38] text-white"
                    : "border border-white/10 bg-[#120b0e] text-zinc-300 hover:border-red-500/40"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl border border-white/10 bg-[#110a0d]" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="cm-glass mt-10 rounded-2xl p-12 text-center">
            <p className="text-lg font-bold text-white">No hay productos publicados todavía</p>
            <p className="mt-2 text-sm text-zinc-400">
              Inicia sesión con tu cuenta de administrador y sube tus scripts desde el{" "}
              <a href="/admin" className="font-semibold text-[#ff4d67] underline">
                Panel de Admin
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="cm-glass flex flex-col justify-between overflow-hidden rounded-2xl"
              >
                <div>
                  <img
                    src={product.image || "/logo.png"}
                    alt={product.title}
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-5">
                    <span className="rounded-full bg-red-950/70 px-2.5 py-1 text-[11px] font-semibold text-red-200">
                      {product.category || "MTA:SA"}
                    </span>
                    <h3 className="mt-3 text-lg font-bold text-white">{product.title}</h3>
                    <p className="mt-1.5 text-sm text-zinc-400">{product.description}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
                  <span className="text-lg font-black text-[#ff4d67]">
                    ${Number(product.price || 0).toFixed(2)}
                  </span>
                  <button
                    onClick={() => addToCart(product)}
                    className="cm-btn-red rounded-xl px-4 py-2 text-xs"
                  >
                    Agregar al carrito
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="planes" className="border-t border-white/10 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Planes</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Planes configurados desde el Panel de Admin.
          </p>

          {plans.length === 0 ? (
            <div className="cm-glass mt-8 rounded-2xl p-10 text-center text-sm text-zinc-400">
              No hay planes activos en este momento.
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {plans.map((plan) => (
                <div key={plan.id} className="cm-glass rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                  <p className="mt-2 text-3xl font-black text-[#ff4d67]">
                    ${Number(plan.price || 0).toFixed(2)}{" "}
                    <span className="text-xs font-normal text-zinc-400">/ {plan.interval}</span>
                  </p>
                  <p className="mt-3 text-sm text-zinc-400">{plan.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="evaluaciones" className="border-t border-white/10 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Evaluaciones</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Opiniones de clientes de CodexMarket.
          </p>

          {reviews.length === 0 ? (
            <div className="cm-glass mt-8 rounded-2xl p-10 text-center text-sm text-zinc-400">
              Aún no hay evaluaciones publicadas.
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="cm-glass rounded-2xl p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{rev.author}</span>
                    <span className="text-xs font-semibold text-amber-300">★ {rev.rating}/5</span>
                  </div>
                  <p className="mt-3 text-sm text-zinc-300">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-red-500/30 bg-[#0d0709] p-6">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-lg font-bold">Carrito ({cart.length})</h3>
                <button onClick={() => setCartOpen(false)} className="text-zinc-400 hover:text-white">
                  ✕
                </button>
              </div>
              {cart.length === 0 ? (
                <p className="mt-8 text-sm text-zinc-400">Tu carrito está vacío.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {cart.map((item, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#150c0f] p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <p className="text-xs text-[#ff4d67]">${Number(item.price || 0).toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(idx)}
                        className="text-xs text-red-300 hover:text-white"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="border-t border-white/10 pt-4">
              <div className="flex items-center justify-between text-sm font-bold">
                <span>Total</span>
                <span className="text-[#ff4d67]">${cartTotal.toFixed(2)}</span>
              </div>
              <a
                href="/client"
                className="cm-btn-red mt-4 block w-full rounded-xl py-3 text-center text-sm"
              >
                Continuar al panel de compra
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
