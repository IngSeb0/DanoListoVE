const damageTypes = [
  "Vivienda",
  "Negocio",
  "Servicios básicos",
  "Mobiliario",
  "Documentos",
];

const reportSteps = [
  "Datos de contacto",
  "Ubicación del daño",
  "Evidencias",
  "Prioridad de atención",
];

export default function Home() {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-7xl gap-8 px-5 py-6 sm:px-8 lg:grid-cols-[0.95fr_1.35fr] lg:px-10 lg:py-10">
      <section className="flex flex-col justify-between gap-8 rounded-lg border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm sm:p-8">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--accent-dark)]">
            DanoListoVE
          </p>
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
            Reportes claros para pedir ayuda más rápido.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[var(--muted)]">
            Ordena fotos, datos de la familia, ubicación y severidad del daño en
            un formato listo para evaluación, asistencia o reconstrucción.
          </p>
        </div>

        <div className="grid gap-3">
          {reportSteps.map((step, index) => (
            <div
              className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--panel-strong)] px-4 py-3"
              key={step}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-sm font-semibold text-white">
                {index + 1}
              </span>
              <span className="text-sm font-medium">{step}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[var(--border)] bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex flex-col gap-2 border-b border-[var(--border)] pb-5">
          <h2 className="text-2xl font-semibold">Nuevo reporte de daño</h2>
          <p className="text-sm leading-6 text-[var(--muted)]">
            Punto de partida para capturar la información mínima. Luego se puede
            conectar a almacenamiento, autenticación y exportación PDF.
          </p>
        </div>

        <form className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium">
              Nombre de la persona afectada
              <input name="fullName" placeholder="Ej. María Pérez" />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Teléfono de contacto
              <input name="phone" placeholder="+58 000-0000000" />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium">
              Estado / ciudad
              <input name="location" placeholder="Ej. Mérida, Libertador" />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Tipo de afectación
              <select name="damageType" defaultValue="">
                <option disabled value="">
                  Selecciona una opción
                </option>
                {damageTypes.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="grid gap-2 text-sm font-medium">
            Descripción del daño
            <textarea
              name="description"
              placeholder="Describe qué ocurrió, qué zonas fueron afectadas y qué apoyo se necesita."
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
            <label className="grid gap-2 text-sm font-medium">
              Nivel de urgencia
              <select name="priority" defaultValue="media">
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Evidencias disponibles
              <input name="evidence" placeholder="Fotos, videos, documentos" />
            </label>
          </div>

          <button
            className="mt-2 rounded-lg bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-dark)]"
            type="button"
          >
            Guardar borrador
          </button>
        </form>
      </section>
    </main>
  );
}
