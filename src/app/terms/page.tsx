import Navbar from "@/components/Navbar";

export default function TermsPage() {
  return (
    <div className="min-h-screen text-white">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="cm-glass space-y-4 rounded-2xl p-8">
          <h1 className="text-3xl font-extrabold">Términos de Servicio — CodexMarket</h1>
          <p className="text-sm text-zinc-300">
            Al comprar o suscribirte en <strong>CodexMarket</strong> aceptas que los pagos se procesan exclusivamente mediante{" "}
            <strong>PayPal</strong> a <code>contacto.rdmanuel@gmail.com</code>.
          </p>
          <p className="text-sm text-zinc-300">
            Las licencias y planes mensuales están sujetos a la IP configurada en tu Panel de Cliente. Soporte oficial en{" "}
            <a href="https://discord.gg/cFWFFSZKM" className="text-[#ff3b57] underline">
              Discord CodexMarket
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
