"use client";

import React, { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import type { License, Order, Plan, Review, SessionUser, Subscription } from "@/lib/types";

type Tab = "panel" | "productos" | "pedidos" | "ip" | "planes" | "evaluar" | "actualizaciones";

export default function ClientPanelPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [tab, setTab] = useState<Tab>("productos");
  const [engine, setEngine] = useState<"MTA" | "MTAX">("MTA");
  const [licenses, setLicenses] = useState<License[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [search, setSearch] = useState("");
  const [selectedLicenseId, setSelectedLicenseId] = useState("");
  const [serverIp, setServerIp] = useState("");
  const [serverPort, setServerPort] = useState("22003");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [msg, setMsg] = useState("");

  async function loadData() {
    const res = await fetch("/api/client/data");
    if (!res.ok) return;
    const d = await res.json();
    setUser(d.user);
    setLicenses(d.licenses || []);
    setOrders(d.orders || []);
    setSubscriptions(d.subscriptions || []);
    setPlans(d.plans || []);
    setReviews(d.reviews || []);
    if (d.licenses?.[0]) setSelectedLicenseId(d.licenses[0].id);
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredLicenses = useMemo(() => {
    return licenses.filter(
      (l) => l.category === engine && l.productName.toLowerCase().includes(search.trim().toLowerCase())
    );
  }, [licenses, engine, search]);

  const totalInvested = orders.reduce((acc, o) => acc + o.total, 0);

  async function handleSaveIp(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/client/license-ip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ licenseId: selectedLicenseId, serverIp, serverPort }),
    });
    const d = await res.json();
    setMsg(d.ok ? "IP actualizada correctamente." : d.error || "Error");
    loadData();
  }

  async function handleReview(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/client/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment }),
    });
    if (res.ok) {
      setComment("");
      setMsg("Evaluación enviada.");
      loadData();
    }
  }

  return (
    <div className="min-h-screen text-white">
      <Navbar />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[260px_1fr]">
        {/* SIDEBAR */}
        <aside className="cm-glass h-fit rounded-2xl p-4">
          <div className="border-b border-white/10 pb-4">
            <p className="text-sm font-bold">{user ? user.username : "Invitado"}</p>
            <p className="text-xs text-zinc-400">{user ? `ID: ${user.discordId}` : "Inicia sesión en el header"}</p>
          </div>

          <div className="mt-4 flex rounded-xl bg-black/50 p-1 text-xs font-bold">
            {(["MTA", "MTAX"] as const).map((eng) => (
              <button
                key={eng}
                onClick={() => setEngine(eng)}
                className={`flex-1 rounded-lg py-1.5 ${engine === eng ? "cm-btn-red" : "text-zinc-400"}`}
              >
                {eng}
              </button>
            ))}
          </div>

          <nav className="mt-4 space-y-1 text-sm">
            {(
              [
                ["panel", "Panel"],
                ["productos", "Mis productos"],
                ["pedidos", "Tus pedidos"],
                ["ip", "Cambiar IP"],
                ["planes", "Planes"],
                ["evaluar", "Evaluar empresa"],
                ["actualizaciones", "Actualizaciones"],
              ] as [Tab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`w-full rounded-xl px-3 py-2 text-left font-medium ${
                  tab === id ? "bg-red-950/70 text-[#ff3b57]" : "text-zinc-300 hover:bg-white/5"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </aside>

        {/* CONTENT */}
        <main className="space-y-6">
          {msg && (
            <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
              {msg}
            </div>
          )}

          {!user ? (
            <div className="cm-glass rounded-2xl p-8 text-center">
              <h1 className="text-2xl font-extrabold">Panel de Cliente — CodexMarket</h1>
              <p className="mt-2 text-sm text-zinc-400">
                Haz clic en <strong>Login</strong> arriba para ver tus productos comprados, licencias, IP y planes.
              </p>
            </div>
          ) : (
            <>
              {(tab === "panel" || tab === "productos") && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-3xl font-extrabold">Mis productos</h1>
                    <p className="text-sm text-zinc-400">
                      Todo lo que adquiriste en CodexMarket, listo para descargar y administrar.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="cm-glass rounded-2xl p-4">
                      <p className="text-xs text-zinc-400">PRODUCTOS</p>
                      <p className="mt-1 text-2xl font-extrabold">{licenses.length}</p>
                    </div>
                    <div className="cm-glass rounded-2xl p-4">
                      <p className="text-xs text-zinc-400">TOTAL INVERTIDO</p>
                      <p className="mt-1 text-2xl font-extrabold text-[#ff3b57]">${totalInvested.toFixed(2)}</p>
                    </div>
                    <div className="cm-glass rounded-2xl p-4">
                      <p className="text-xs text-zinc-400">PLANES ACTIVOS</p>
                      <p className="mt-1 text-2xl font-extrabold">{subscriptions.length}</p>
                    </div>
                  </div>

                  <input
                    className="cm-input w-full text-sm"
                    placeholder="Buscar producto..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredLicenses.map((lic) => (
                      <div key={lic.id} className="cm-glass flex flex-col justify-between rounded-2xl p-5">
                        <div>
                          <span className="text-xs text-[#ff3b57]">{lic.category}</span>
                          <h3 className="mt-1 text-lg font-bold">{lic.productName}</h3>
                          <p className="mt-2 text-xs text-zinc-400">
                            IP: {lic.serverIp ? `${lic.serverIp}:${lic.serverPort}` : "Sin asignar"}
                          </p>
                        </div>
                        <button
                          onClick={() => setMsg(`Descarga iniciada para ${lic.productName} (CodexMarket).`)}
                          className="cm-btn-red mt-4 w-full rounded-xl py-2 text-xs"
                        >
                          ⬇ BAJAR
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "pedidos" && (
                <div className="cm-glass rounded-2xl p-6">
                  <h2 className="text-2xl font-extrabold">Tus pedidos</h2>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-white/10 text-xs text-zinc-400">
                        <tr>
                          <th className="py-2">Pedido</th>
                          <th className="py-2">Total</th>
                          <th className="py-2">Método</th>
                          <th className="py-2">Estado</th>
                          <th className="py-2">Fecha</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((o) => (
                          <tr key={o.id} className="border-b border-white/5">
                            <td className="py-3 font-mono text-xs">{o.id}</td>
                            <td className="py-3 font-bold text-[#ff3b57]">${o.total.toFixed(2)}</td>
                            <td className="py-3">{o.paymentMethod}</td>
                            <td className="py-3 text-emerald-400">{o.status}</td>
                            <td className="py-3 text-xs text-zinc-400">{new Date(o.createdAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === "ip" && (
                <form onSubmit={handleSaveIp} className="cm-glass space-y-4 rounded-2xl p-6">
                  <h2 className="text-2xl font-extrabold">Cambiar IP y Servidor</h2>
                  <div>
                    <label className="text-xs text-zinc-400">1. Elige la licencia</label>
                    <select
                      className="cm-input mt-1 w-full text-sm"
                      value={selectedLicenseId}
                      onChange={(e) => setSelectedLicenseId(e.target.value)}
                    >
                      {licenses.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.productName} ({l.serverIp || "sin IP"})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs text-zinc-400">IP del servidor</label>
                      <input
                        className="cm-input mt-1 w-full text-sm"
                        placeholder="189.45.12.7"
                        value={serverIp}
                        onChange={(e) => setServerIp(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-zinc-400">Puerto</label>
                      <input
                        className="cm-input mt-1 w-full text-sm"
                        placeholder="22003"
                        value={serverPort}
                        onChange={(e) => setServerPort(e.target.value)}
                      />
                    </div>
                  </div>
                  <button type="submit" className="cm-btn-red rounded-xl px-6 py-2.5 text-sm">
                    Guardar cambio
                  </button>
                </form>
              )}

              {tab === "planes" && (
                <div className="space-y-6">
                  <div className="cm-glass rounded-2xl p-6">
                    <h2 className="text-2xl font-extrabold">Tus planes de suscripción (CodexMarket)</h2>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      {subscriptions.map((s) => (
                        <div key={s.id} className="rounded-xl border border-red-500/35 bg-[#18090e] p-4">
                          <span className="rounded bg-emerald-950 px-2 py-0.5 text-xs text-emerald-300">{s.status}</span>
                          <h3 className="mt-2 text-lg font-bold">{s.planName}</h3>
                          <p className="text-sm text-[#ff3b57]">${s.monthlyPrice.toFixed(2)} / mes</p>
                          <p className="mt-1 text-xs text-zinc-400">Renueva: {new Date(s.renewsAt).toLocaleDateString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    {plans.map((p) => (
                      <div key={p.id} className="cm-glass rounded-2xl p-5">
                        <h4 className="font-bold">{p.name}</h4>
                        <p className="mt-1 text-xs text-zinc-400">{p.description}</p>
                        <p className="mt-3 text-xl font-extrabold text-[#ff3b57]">${p.monthlyPrice.toFixed(2)}/mes</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "evaluar" && (
                <form onSubmit={handleReview} className="cm-glass space-y-4 rounded-2xl p-6">
                  <h2 className="text-2xl font-extrabold">Evaluar a CodexMarket</h2>
                  <textarea
                    className="cm-input h-28 w-full text-sm"
                    placeholder="Escribe tu evaluación..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        onClick={() => setRating(n)}
                        className={`rounded-lg px-3 py-1.5 text-sm font-bold ${
                          rating >= n ? "bg-[#e11d38] text-white" : "bg-white/10 text-zinc-400"
                        }`}
                      >
                        ★ {n}
                      </button>
                    ))}
                  </div>
                  <button type="submit" className="cm-btn-red rounded-xl px-6 py-2.5 text-sm">
                    Enviar evaluación
                  </button>
                  <div className="space-y-2 pt-4">
                    {reviews.map((r) => (
                      <div key={r.id} className="rounded-xl border border-white/10 bg-black/30 p-3 text-sm">
                        <strong>{r.username}</strong> • {"★".repeat(r.rating)}
                        <p className="text-zinc-300">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                </form>
              )}

              {tab === "actualizaciones" && (
                <div className="cm-glass rounded-2xl p-6">
                  <h2 className="text-2xl font-extrabold">Actualizaciones</h2>
                  <p className="mt-2 text-sm text-zinc-300">
                    v2.0 — Marca CodexMarket, pagos PayPal a contacto.rdmanuel@gmail.com, compilador LUAC, encriptador de modelos y planes mensuales.
                  </p>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
