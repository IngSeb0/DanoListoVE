# DanoListoVE

Las familias afectadas tienen fotos y datos dispersos de los daños de sus viviendas o negocios, pero no cuentan con un formato organizado para solicitar ayuda, evaluación o reconstrucción.

## Desarrollo local

```bash
corepack enable
pnpm install
pnpm dev
```

La aplicación queda disponible en `http://localhost:3000`.

## Supabase

El proyecto conectado es `binsgfuzkxylonppiohb`.

La app soporta `DATA_MODE=mock` para CI y `DATA_MODE=supabase` para conectar contra Supabase real. No se versionan claves reales.

Variables requeridas en modo Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://binsgfuzkxylonppiohb.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
```

## Validación

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```
