"use client";

import React, { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import type { Product, Plan, SiteSettings } from "@/lib/types";

interface CartItem {
  product: Product;
  qty: number;
}

const CATEGORIES = ["Tudo", "Produtos", "Eventos", "Policia", "Hud", "Roubo", "Combos", "Login"];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({
    discordWebhookUrl: "",
    paypalEmail: "contacto.rdmanuel@gmail.com",
    discordInvite: "https://discord.gg/cFWFFSZKM",
  });

  const [engine, setEngine] = useState<"MTA" | "MTAX">("MTA");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tudo");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [discountPct, setDiscountPct] = useState(0);
  const [toast, setToast] = useState("");
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    fetch("/api/store")
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products || []);
        setPlans(d.plans || []);
        if (d.settings) setSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }

  function addToCart(product: Product) {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { product, qty: 1 }];
    });
    showToast("Fue agregado al carrito con éxito");
  }

  const offers = useMemo(() => products.filter((p) => p.isOffer || (p.discountPct || 0) > 0), [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchEngine = p.category === engine;
      const matchCat = activeCategory === "Tudo" || p.tag.toLowerCase() === activeCategory.toLowerCase();
      const q = search.trim().toLowerCase();
      const matchSearch = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
      return matchEngine && matchCat && matchSearch;
    });
  }, [products, engine, activeCategory, search]);

  const subtotal = cart.reduce((acc, i) => acc + i.product.price * i.qty, 0);
  const discountAmount = Number(((subtotal * discountPct) / 100).toFixed(2));
  const total = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

  async function applyCoupon() {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    const res = await fetch("/api/store");
    const data = await res.json();
    const found = (data.coupons || []).find((c: { code: string; discountPct: number }) => c.code === code);
    if (!found) {
      showToast("Cupón inválido o inactivo");
      return;
    }
    setDiscountPct(found.discountPct);
    showToast(`Cupón ${found.code} (-${found.discountPct}%) aplicado`);
  }

  async function handlePayPalCheckout(planId?: string) {
    setPaying(true);
    try {
      const res = await fetch("/api/checkout/paypal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          couponCode: discountPct > 0 ? couponCode.trim().toUpperCase() : "",
          items: cart.map((i) => ({ productId: i.product.id, qty: i.qty })),
          paypalOrderId: `PP-CM-${Date.now()}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Inicia sesión primero para comprar");
        return;
      }
      if (!planId) setCart([]);
      setCartOpen(false);
      showToast(`Pago PayPal registrado (${settings.paypalEmail}). Revisa tu Panel de Cliente.`);
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="min-h-screen text-white">
      <Navbar
        cartCount={cart.reduce((a, b) => a + b.qty, 0)}
        onOpenCart={() => setCartOpen(true)}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-emerald-500/50 bg-[#0d1510] px-4 py-3 text-sm font-semibold text-emerald-300 shadow-2xl">
          ✓ {toast}
        </div>
      )}

      {/* HERO */}
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-950/40 px-4 py-1 text-xs font-medium text-red-200">
          <span className="h-2 w-2 rounded-full bg-[#ff3b57]" />
          CodexMarket • Pagos exclusivos por PayPal
        </div>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl">
          Basta de scripts amateurs.
          <span className="block bg-gradient-to-r from-white via-red-200 to-[#ff3b57] bg-clip-text text-transparent">
            Sistemas hechos para MTA:SA
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-zinc-300 sm:text-base">
          Código optimizado, panel de cliente con licencias e IP, compilador LUAC y planes mensuales en CodexMarket.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a href="#tienda" className="cm-btn-red rounded-xl px-7 py-3 text-sm">
            Ver productos
          </a>
          <a
            href={settings.discordInvite}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-red-500/40 bg-[#18090d] px-6 py-3 text-sm font-semibold text-zinc-200 hover:bg-[#260e15]"
          >
            Entrar al Discord
          </a>
        </div>
      </section>

      {/* CATALOG */}
      <section id="tienda" className="mx-auto max-w-7xl px-4 pb-20">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold">¿Qué le falta a tu servidor?</h2>
          <p className="mt-1 text-sm text-zinc-400">{products.length} sistemas listos para CodexMarket.</p>

          <div className="mt-5 inline-flex rounded-full border border-red-500/35 bg-[#12070a] p-1">
            {(["MTA", "MTAX"] as const).map((eng) => (
              <button
                key={eng}
                onClick={() => setEngine(eng)}
                className={`rounded-full px-5 py-1.5 text-xs font-bold transition ${
                  engine === eng ? "cm-btn-red" : "text-zinc-400 hover:text-white"
                }`}
              >
                {eng}
              </button>
            ))}
          </div>

          <div className="mx-auto mt-5 max-w-xl">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por banco, policía, HUD, inventario..."
              className="cm-input w-full text-sm"
            />
          </div>
        </div>

        {/* OFERTAS */}
        {offers.length > 0 && (
          <div className="mt-12">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#ff3b57]">
              🔥 Ofertas de hoy
            </h3>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {offers.slice(0, 4).map((p) => (
                <div key={p.id} className="cm-glass group relative overflow-hidden rounded-2xl p-4">
                  {p.discountPct ? (
                    <span className="absolute left-3 top-3 rounded-lg bg-[#e11d38] px-2 py-0.5 text-xs font-bold text-white">
                      -{p.discountPct}%
                    </span>
                  ) : null}
                  <div className="flex h-40 items-center justify-center rounded-xl bg-gradient-to-br from-[#23090f] to-[#0a0507] text-center">
                    <span className="text-lg font-extrabold text-red-200">{p.name}</span>
                  </div>
                  <h4 className="mt-3 text-base font-bold">{p.name}</h4>
                  <div className="mt-2 flex items-center justify-between">
                    <div>
                      {p.oldPrice && (
                        <span className="mr-2 text-xs text-zinc-500 line-through">${p.oldPrice.toFixed(2)}</span>
                      )}
                      <span className="text-lg font-extrabold text-[#ff3b57]">${p.price.toFixed(2)}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedProduct(p)}
                        className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs hover:border-red-500"
                      >
                        Ver
                      </button>
                      <button
                        onClick={() => addToCart(p)}
                        className="cm-btn-red rounded-lg px-3 py-1.5 text-xs"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FILTERS */}
        <div className="mt-12 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                activeCategory === cat
                  ? "cm-btn-red"
                  : "border border-white/10 bg-[#12070a] text-zinc-300 hover:border-red-500/50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ALL PRODUCTS */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <div key={p.id} className="cm-glass flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>{p.category} • {p.tag}</span>
                  {p.badge && (
                    <span className="rounded bg-red-950 px-2 py-0.5 font-semibold text-red-300">{p.badge}</span>
                  )}
                </div>
                <h3 className="mt-2 text-lg font-bold text-white">{p.name}</h3>
                <p className="mt-1.5 text-sm text-zinc-400">{p.description}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-xl font-extrabold text-[#ff3b57]">${p.price.toFixed(2)} USD</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedProduct(p)}
                    className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold hover:border-red-500"
                  >
                    Detalles
                  </button>
                  <button
                    onClick={() => addToCart(p)}
                    className="cm-btn-red rounded-lg px-4 py-2 text-xs"
                  >
                    Añadir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* MONTHLY PLANS */}
        <div className="mt-16">
          <h3 className="text-2xl font-extrabold">Planes Mensuales de CodexMarket</h3>
          <p className="mt-1 text-sm text-zinc-400">
            Suscripciones mensuales con acceso a scripts de la tienda. Pago exclusivo por PayPal.
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {plans.map((plan) => (
              <div key={plan.id} className="cm-glass flex flex-col justify-between rounded-2xl p-6">
                <div>
                  <span className="rounded-full bg-red-950/80 px-3 py-1 text-xs font-bold text-red-300">
                    MENSUAL
                  </span>
                  <h4 className="mt-3 text-xl font-extrabold">{plan.name}</h4>
                  <p className="mt-2 text-sm text-zinc-400">{plan.description}</p>
                  <p className="mt-4 text-3xl font-black text-[#ff3b57]">
                    ${plan.monthlyPrice.toFixed(2)} <span className="text-xs font-normal text-zinc-400">/ mes</span>
                  </p>
                </div>
                <button
                  disabled={paying}
                  onClick={() => handlePayPalCheckout(plan.id)}
                  className="cm-btn-red mt-6 w-full rounded-xl py-2.5 text-sm"
                >
                  Suscribirme con PayPal
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="cm-glass w-full max-w-2xl rounded-2xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-[#ff3b57]">Tienda / {selectedProduct.name}</p>
                <h3 className="text-2xl font-extrabold">{selectedProduct.name}</h3>
              </div>
              <button onClick={() => setSelectedProduct(null)} className="text-zinc-400 hover:text-white">✕</button>
            </div>
            <p className="mt-4 text-sm text-zinc-300">{selectedProduct.description}</p>
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-2xl font-extrabold text-[#ff3b57]">${selectedProduct.price.toFixed(2)} USD</span>
              <button
                onClick={() => {
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                  setCartOpen(true);
                }}
                className="cm-btn-red rounded-xl px-6 py-2.5 text-sm"
              >
                Comprar ahora (PayPal)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CART DRAWER / MODAL */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-red-500/35 bg-[#100609] p-6">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-lg font-extrabold">Carrito ({cart.reduce((a, b) => a + b.qty, 0)})</h3>
                <button onClick={() => setCartOpen(false)} className="text-zinc-400 hover:text-white">✕</button>
              </div>

              <div className="mt-4 space-y-3 max-h-72 overflow-y-auto">
                {cart.length === 0 ? (
                  <p className="text-sm text-zinc-400">Tu carrito está vacío.</p>
                ) : (
                  cart.map((item) => (
                    <div key={item.product.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#180a0e] p-3">
                      <div>
                        <p className="text-sm font-bold">{item.product.name}</p>
                        <p className="text-xs text-zinc-400">x{item.qty} • ${(item.product.price * item.qty).toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => setCart((prev) => prev.filter((x) => x.product.id !== item.product.id))}
                        className="text-xs text-red-400 hover:text-red-200"
                      >
                        Quitar
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <label className="text-xs text-zinc-400">Cupón de descuento</label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    className="cm-input flex-1 text-sm uppercase"
                    placeholder="CODEX10 / 2027"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <button onClick={applyCoupon} className="cm-btn-red rounded-xl px-4 text-xs">
                    Aplicar
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <div className="flex justify-between text-xs text-zinc-400">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="mt-1 flex justify-between text-xs text-emerald-400">
                <span>Descuento ({discountPct}%)</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
              <div className="mt-2 flex justify-between text-lg font-extrabold">
                <span>Total</span>
                <span className="text-[#ff3b57]">${total.toFixed(2)} USD</span>
              </div>

              <div className="mt-3 rounded-xl border border-red-500/35 bg-[#1a0b10] p-3 text-xs text-zinc-300">
                Pago exclusivo por <strong className="text-white">PayPal</strong> →{" "}
                <span className="text-[#ff3b57]">{settings.paypalEmail}</span>
              </div>

              <button
                disabled={cart.length === 0 || paying}
                onClick={() => handlePayPalCheckout()}
                className="cm-btn-red mt-4 w-full rounded-xl py-3 text-sm"
              >
                {paying ? "Procesando..." : "Pagar con PayPal"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
