"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import type { Plan, Product, SessionUser } from "@/lib/types";

export default function AdminPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [msg, setMsg] = useState("");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("MTA:SA");
  const [price, setPrice] = useState("0");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("/logo.png");
  const [fileUrl, setFileUrl] = useState("");

  const [planName, setPlanName] = useState("");
  const [planPrice, setPlanPrice] = useState("0");
  const [planInterval, setPlanInterval] = useState("mensual");
  const [planDesc, setPlanDesc] = useState("");

  async function loadAll() {
    const [sessionRes, storeRes] = await Promise.all([
      fetch("/api/auth/session").then((r) => r.json()),
      fetch("/api/store").then((r) => r.json()),
    ]);
    setUser(sessionRes.user || null);
    setProducts(Array.isArray(storeRes.products) ? storeRes.products : []);
    setPlans(Array.isArray(storeRes.plans) ? storeRes.plans : []);
    setChecked(true);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        category,
        price: Number(price || 0),
        description,
        image,
        fileUrl,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Error al crear producto");
      return;
    }
    setTitle("");
    setDescription("");
    setFileUrl("");
    setMsg("Producto publicado en la tienda.");
    loadAll();
  }

  async function handleDeleteProduct(id: string) {
    setMsg("");
    const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMsg("Producto eliminado.");
      loadAll();
    }
  }

  async function handleCreatePlan(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: planName,
        price: Number(planPrice || 0),
        interval: planInterval,
        description: planDesc,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Error al crear plan");
      return;
    }
    setPlanName("");
    setPlanDesc("");
    setMsg("Plan creado.");
    loadAll();
  }

  async function handleDeletePlan(id: string) {
    setMsg("");
    const res = await fetch(`/api/admin/plans?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMsg("Plan eliminado.");
      loadAll();
    }
  }

  return (
    <div className="min-h-screen bg-[#070507] text-white">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-black">Panel de Admin</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Sube o elimina productos de la tienda y gestiona los planes.
        </p>

        {checked && user?.role !== "admin" ? (
          <div className="cm-glass mt-8 rounded-2xl p-8 text-center">
            <p className="text-lg font-bold text-red-300">Acceso restringido</p>
            <p className="mt-2 text-sm text-zinc-400">
              Debes iniciar sesión con la cuenta de administrador (`OWNER_DISCORD_ID`) para ver este panel.
            </p>
          </div>
        ) : (
          <>
            {msg && (
              <div className="mt-6 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-100">
                {msg}
              </div>
            )}

            <div className="mt-8 grid gap-8 lg:grid-cols-2">
              <form onSubmit={handleCreateProduct} className="cm-glass space-y-4 rounded-2xl p-6">
                <h2 className="text-xl font-bold">Subir producto</h2>
                <input
                  required
                  className="cm-input w-full text-sm"
                  placeholder="Título del script o sistema"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    className="cm-input w-full text-sm"
                    placeholder="Categoría (ej. MTA:SA, HUD, Inventario)"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />
                  <input
                    type="number"
                    step="0.01"
                    className="cm-input w-full text-sm"
                    placeholder="Precio (USD)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
                <input
                  className="cm-input w-full text-sm"
                  placeholder="URL de imagen (por defecto /logo.png)"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
                <input
                  className="cm-input w-full text-sm"
                  placeholder="URL de descarga / ZIP (opcional)"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                />
                <textarea
                  rows={3}
                  className="cm-input w-full text-sm"
                  placeholder="Descripción del producto"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <button type="submit" className="cm-btn-red w-full rounded-xl py-3 text-sm">
                  Publicar producto
                </button>
              </form>

              <form onSubmit={handleCreatePlan} className="cm-glass space-y-4 rounded-2xl p-6">
                <h2 className="text-xl font-bold">Crear plan</h2>
                <input
                  required
                  className="cm-input w-full text-sm"
                  placeholder="Nombre del plan"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="number"
                    step="0.01"
                    className="cm-input w-full text-sm"
                    placeholder="Precio"
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                  />
                  <input
                    className="cm-input w-full text-sm"
                    placeholder="Intervalo (mensual, anual)"
                    value={planInterval}
                    onChange={(e) => setPlanInterval(e.target.value)}
                  />
                </div>
                <textarea
                  rows={3}
                  className="cm-input w-full text-sm"
                  placeholder="Descripción del plan"
                  value={planDesc}
                  onChange={(e) => setPlanDesc(e.target.value)}
                />
                <button type="submit" className="cm-btn-red w-full rounded-xl py-3 text-sm">
                  Guardar plan
                </button>
              </form>
            </div>

            <section className="mt-12">
              <h2 className="text-xl font-bold">Productos publicados ({products.length})</h2>
              <div className="mt-4 space-y-3">
                {products.length === 0 ? (
                  <p className="text-sm text-zinc-400">Sin productos todavía.</p>
                ) : (
                  products.map((p) => (
                    <div
                      key={p.id}
                      className="cm-glass flex items-center justify-between rounded-xl px-5 py-4"
                    >
                      <div>
                        <p className="font-bold text-white">{p.title}</p>
                        <p className="text-xs text-zinc-400">
                          {p.category} • ${Number(p.price || 0).toFixed(2)}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="rounded-xl border border-red-500/40 bg-red-950/50 px-3.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/60"
                      >
                        Eliminar
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="mt-12">
              <h2 className="text-xl font-bold">Planes activos ({plans.length})</h2>
              <div className="mt-4 space-y-3">
                {plans.length === 0 ? (
                  <p className="text-sm text-zinc-400">Sin planes todavía.</p>
                ) : (
                  plans.map((pl) => (
                    <div
                      key={pl.id}
                      className="cm-glass flex items-center justify-between rounded-xl px-5 py-4"
                    >
                      <div>
                        <p className="font-bold text-white">{pl.name}</p>
                        <p className="text-xs text-zinc-400">
                          ${Number(pl.price || 0).toFixed(2)} / {pl.interval}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeletePlan(pl.id)}
                        className="rounded-xl border border-red-500/40 bg-red-950/50 px-3.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/60"
                      >
                        Borrar plan
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
