import { publicCodeSchema } from "@/lib/schemas";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ codigo: string }>;
};

export default async function VerifyCasePage({ params }: PageProps) {
  const { codigo } = await params;
  const parsedCode = publicCodeSchema.safeParse(codigo);
  let result = null;

  if (parsedCode.success) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase.rpc("get_public_case_verification", {
      p_public_code: parsedCode.data,
    });
    result = data?.[0] ?? null;
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-10">
      <section className="rounded-lg border border-[var(--border)] bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--accent-dark)]">
          Verificación pública
        </p>
        <h1 className="mt-3 text-3xl font-semibold">Expediente {codigo}</h1>

        {!parsedCode.success ? (
          <p className="mt-5 text-[var(--muted)]">El código no tiene un formato válido.</p>
        ) : result ? (
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-[var(--muted)]">Código público</dt>
              <dd className="font-medium">{result.public_code}</dd>
            </div>
            <div>
              <dt className="text-sm text-[var(--muted)]">Estado del expediente</dt>
              <dd className="font-medium">{result.status}</dd>
            </div>
            <div>
              <dt className="text-sm text-[var(--muted)]">Tipo de inmueble</dt>
              <dd className="font-medium">{result.property_type}</dd>
            </div>
            <div>
              <dt className="text-sm text-[var(--muted)]">Ubicación</dt>
              <dd className="font-medium">
                {result.state}, {result.municipality}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-[var(--muted)]">Evidencias</dt>
              <dd className="font-medium">{result.evidence_count}</dd>
            </div>
            <div>
              <dt className="text-sm text-[var(--muted)]">Integridad</dt>
              <dd className="font-medium">
                {result.integrity_available ? "Disponible" : "No disponible"}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-5 text-[var(--muted)]">
            No hay un expediente público finalizado para este código.
          </p>
        )}
      </section>
    </main>
  );
}
