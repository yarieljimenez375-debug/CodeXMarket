"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import type { Coupon, Plan, Product, RegisteredUser, SessionUser } from "@/lib/types";

type AdminTab = "lua" | "models" | "logs" | "coupons" | "roles" | "users" | "plans";

export default function AdminPanelPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [tab, setTab] = useState<AdminTab>("lua");
  const [msg, setMsg] = useState("");

  // Data
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [webhookUrl, setWebhookUrl] = useState("");

  // Lua compiler
  const [luaFilename, setLuaFilename] = useState("script.lua");
  const [luaCode, setLuaCode] = useState('outputChatBox("CodexMarket LUAC Ready!")');

  // Model encryptor
  const [modelFile, setModelFile] = useState<File | null>(null);
  const [modelKey, setModelKey] = useState("CODEX_MTA_KEY_2026");

  // Coupons
  const [couponCode, setCouponCode] = useState("");
  const [couponPct, setCouponPct] = useState(15);

  // Roles
  const [roleDiscordId, setRoleDiscordId] = useState("");
  const [roleUsername, setRoleUsername] = useState("");
  const [roleValue, setRoleValue] = useState<"admin" | "user">("admin");

  // Plans
  const [planName, setPlanName] = useState("");
  const [planPrice, setPlanPrice] = useState(29.99);
  const [planDesc, setPlanDesc] = useState("Plan mensual con scripts de CodexMarket.");
  const [selectedScripts, setSelectedScripts] = useState<string[]>([]);

  async function loadOverview() {
    const sessRes = await fetch("/api/auth/session");
    const sessData = await sessRes.json();
    setUser(sessData.user || null);
    if (!sessData.user || sessData.user.role !== "admin") return;

    const res = await fetch("/api/admin/overview");
    if (!res.ok) return;
    const d = await res.json();
    setUsers(d.users || []);
    setCoupons(d.coupons || []);
    setPlans(d.plans || []);
    setProducts(d.products || []);
    setWebhookUrl(d.settings?.discordWebhookUrl || "");
  }

  useEffect(() => {
    loadOverview();
  }, []);

  async function compileLua(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/compile-lua", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: luaFilename, source: luaCode }),
    });
    if (!res.ok) {
      setMsg("Error al compilar Lua.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${luaFilename.replace(/\.lua$/i, "")}.luac`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg("Archivo .luac compilado y descargado.");
  }

  async function encryptModel(e: React.FormEvent) {
    e.preventDefault();
    if (!modelFile) return;
    const fd = new FormData();
    fd.append("file", modelFile);
    fd.append("key", modelKey);
    const res = await fetch("/api/admin/encrypt-model", { method: "POST", body: fd });
    if (!res.ok) {
      setMsg("Error al encriptar modelo.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${modelFile.name}.cmx`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg("Modelo encriptado (.cmx) descargado.");
  }

  async function saveWebhook(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ discordWebhookUrl: webhookUrl }),
    });
    if (res.ok) setMsg("Logs de Discord guardados.");
  }

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, discountPct: couponPct }),
    });
    if (res.ok) {
      const d = await res.json();
      setCoupons(d.coupons);
      setCouponCode("");
      setMsg("Cupón guardado.");
    }
  }

  async function saveRole(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ discordId: roleDiscordId, username: roleUsername, role: roleValue }),
    });
    if (res.ok) {
      const d = await res.json();
      setUsers(d.users);
      setRoleDiscordId("");
      setRoleUsername("");
      setMsg("Rol actualizado.");
    }
  }

  async function createPlan(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: planName,
        monthlyPrice: planPrice,
        description: planDesc,
        scriptIds: selectedScripts,
      }),
    });
    if (res.ok) {
      const d = await res.json();
      setPlans(d.plans);
      setPlanName("");
      setMsg("Plan mensual creado.");
    }
  }

  return (
    <div className="min-h-screen text-white">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8">
        {!user || user.role !== "admin" ? (
          <div className="cm-glass rounded-2xl p-8 text-center">
            <h1 className="text-2xl font-extrabold">Panel de Admin — CodexMarket</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Requiere rol <strong>admin</strong>. Inicia sesión con una cuenta admin en el botón Login.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-extrabold">Panel de Admin — CodexMarket</h1>
              <p className="text-sm text-zinc-400">
                Compilador LUAC, Encriptador de Modelos, Logs Discord, Cupones, Roles, Usuarios Registrados y Planes Mensuales.
              </p>
            </div>

            {msg && (
              <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                {msg}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["lua", "Compilador Lua -> LUAC"],
                  ["models", "Encriptar Modelos"],
                  ["logs", "Logs Discord"],
                  ["coupons", "Cupones"],
                  ["roles", "Roles Admin"],
                  ["users", `Usuarios (${users.length})`],
                  ["plans", "Planes Mensuales"],
                ] as [AdminTab, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    tab === id ? "cm-btn-red" : "border border-white/10 bg-[#12070a] text-zinc-300"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "lua" && (
              <form onSubmit={compileLua} className="cm-glass space-y-4 rounded-2xl p-6">
                <h2 className="text-xl font-bold">Compilador Lua MTA:SA a .luac</h2>
                <input
                  className="cm-input w-full text-sm"
                  value={luaFilename}
                  onChange={(e) => setLuaFilename(e.target.value)}
                  placeholder="script.lua"
                />
                <textarea
                  className="cm-input h-56 w-full font-mono text-xs"
                  value={luaCode}
                  onChange={(e) => setLuaCode(e.target.value)}
                />
                <button type="submit" className="cm-btn-red rounded-xl px-6 py-2.5 text-sm">
                  Compilar y descargar .luac
                </button>
              </form>
            )}

            {tab === "models" && (
              <form onSubmit={encryptModel} className="cm-glass space-y-4 rounded-2xl p-6">
                <h2 className="text-xl font-bold">Encriptador de Modelos MTA (.dff / .txd)</h2>
                <input
                  type="file"
                  accept=".dff,.txd,.col,.ifp"
                  onChange={(e) => setModelFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-zinc-300"
                />
                <input
                  className="cm-input w-full text-sm"
                  value={modelKey}
                  onChange={(e) => setModelKey(e.target.value)}
                  placeholder="Clave de encriptación"
                />
                <button type="submit" className="cm-btn-red rounded-xl px-6 py-2.5 text-sm">
                  Encriptar y descargar .cmx
                </button>
              </form>
            )}

            {tab === "logs" && (
              <form onSubmit={saveWebhook} className="cm-glass space-y-4 rounded-2xl p-6">
                <h2 className="text-xl font-bold">Configurar Logs de Discord (Webhook)</h2>
                <input
                  className="cm-input w-full text-sm"
                  placeholder="https://discord.com/api/webhooks/..."
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                />
                <button type="submit" className="cm-btn-red rounded-xl px-6 py-2.5 text-sm">
                  Guardar Webhook
                </button>
              </form>
            )}

            {tab === "coupons" && (
              <div className="cm-glass space-y-5 rounded-2xl p-6">
                <h2 className="text-xl font-bold">Cupones de Descuento</h2>
                <form onSubmit={createCoupon} className="flex flex-wrap gap-3">
                  <input
                    className="cm-input flex-1 text-sm uppercase"
                    placeholder="Código (ej. CODEX20)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <input
                    type="number"
                    min={1}
                    max={90}
                    className="cm-input w-28 text-sm"
                    value={couponPct}
                    onChange={(e) => setCouponPct(Number(e.target.value))}
                  />
                  <button type="submit" className="cm-btn-red rounded-xl px-5 text-sm">
                    Crear cupón
                  </button>
                </form>
                <div className="grid gap-3 sm:grid-cols-3">
                  {coupons.map((c) => (
                    <div key={c.code} className="rounded-xl border border-white/10 bg-black/30 p-3 text-sm">
                      <p className="font-bold text-[#ff3b57]">{c.code}</p>
                      <p className="text-xs text-zinc-400">-{c.discountPct}% • Usos: {c.uses}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "roles" && (
              <form onSubmit={saveRole} className="cm-glass space-y-4 rounded-2xl p-6">
                <h2 className="text-xl font-bold">Agregar / Editar Rol Admin</h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    className="cm-input text-sm"
                    placeholder="Discord ID"
                    value={roleDiscordId}
                    onChange={(e) => setRoleDiscordId(e.target.value)}
                  />
                  <input
                    className="cm-input text-sm"
                    placeholder="Nombre (opcional)"
                    value={roleUsername}
                    onChange={(e) => setRoleUsername(e.target.value)}
                  />
                  <select
                    className="cm-input text-sm"
                    value={roleValue}
                    onChange={(e) => setRoleValue(e.target.value as "admin" | "user")}
                  >
                    <option value="admin">admin</option>
                    <option value="user">user</option>
                  </select>
                </div>
                <button type="submit" className="cm-btn-red rounded-xl px-6 py-2.5 text-sm">
                  Guardar rol
                </button>
              </form>
            )}

            {tab === "users" && (
              <div className="cm-glass rounded-2xl p-6">
                <h2 className="text-xl font-bold">Usuarios Registrados</h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/10 text-xs text-zinc-400">
                      <tr>
                        <th className="py-2">Usuario</th>
                        <th className="py-2">Discord ID</th>
                        <th className="py-2">Rol</th>
                        <th className="py-2">Registro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id} className="border-b border-white/5">
                          <td className="py-2.5 font-semibold">{u.username}</td>
                          <td className="py-2.5 font-mono text-xs">{u.discordId}</td>
                          <td className="py-2.5 text-[#ff3b57]">{u.role}</td>
                          <td className="py-2.5 text-xs text-zinc-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "plans" && (
              <div className="cm-glass space-y-5 rounded-2xl p-6">
                <h2 className="text-xl font-bold">Planes Mensuales con Scripts de la Tienda</h2>
                <form onSubmit={createPlan} className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      className="cm-input text-sm"
                      placeholder="Nombre del plan (ej. Plan VIP Mensual)"
                      value={planName}
                      onChange={(e) => setPlanName(e.target.value)}
                    />
                    <input
                      type="number"
                      step="0.01"
                      className="cm-input text-sm"
                      value={planPrice}
                      onChange={(e) => setPlanPrice(Number(e.target.value))}
                    />
                  </div>
                  <input
                    className="cm-input w-full text-sm"
                    value={planDesc}
                    onChange={(e) => setPlanDesc(e.target.value)}
                  />
                  <div className="flex flex-wrap gap-2">
                    {products.map((p) => {
                      const checked = selectedScripts.includes(p.id);
                      return (
                        <button
                          type="button"
                          key={p.id}
                          onClick={() =>
                            setSelectedScripts((prev) =>
                              checked ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                            )
                          }
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            checked ? "cm-btn-red" : "border border-white/15 text-zinc-300"
                          }`}
                        >
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                  <button type="submit" className="cm-btn-red rounded-xl px-6 py-2.5 text-sm">
                    Crear plan mensual
                  </button>
                </form>

                <div className="grid gap-3 md:grid-cols-3">
                  {plans.map((pl) => (
                    <div key={pl.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
                      <p className="font-bold">{pl.name}</p>
                      <p className="text-sm text-[#ff3b57]">${pl.monthlyPrice.toFixed(2)} / mes</p>
                      <p className="mt-1 text-xs text-zinc-400">{pl.scriptIds.length} scripts incluidos</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
