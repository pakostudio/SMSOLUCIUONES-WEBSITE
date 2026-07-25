# SM Soluciones — sitio premium

Sitio público, agenda y Content Studio de SM Soluciones. Construido con Next.js App Router, TypeScript, Tailwind CSS, GSAP + ScrollTrigger, Framer Motion, Lenis, Supabase, Google Calendar/Meet, Resend y Vercel. El proyecto de Vercel se llama exactamente `sm-soluciones`.

La rama de trabajo es `develop`. `main` queda reservada para producción.

## Estado

- Sitio público responsive y accesible.
- Animaciones progresivas con reducción de movimiento.
- Imagen conceptual original y placeholders explícitos para fotografías, referencias, casos e insights no validados.
- Agenda con disponibilidad real, zona `America/Mexico_City`, Google Meet, prevención atómica de dobles reservas, correos, recordatorios y enlaces de reprogramación/cancelación.
- Content Studio protegido con Supabase Auth, roles, publicación, eliminación, almacenamiento y exportación CSV.
- Migración inicial, RLS, Storage, seed y logs de actividad.
- SEO técnico, Open Graph, Schema.org, sitemap y robots.
- Eventos preparados para Mixpanel y Microsoft Clarity; variables preparadas para Sentry.

## Arquitectura

La arquitectura de información, rutas, carpetas, modelo de datos, fases y variables está documentada en [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

## Desarrollo local

Requisitos: Node.js 22+, pnpm 11+ y un proyecto Supabase.

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

Visita `http://localhost:3000`. Sin variables de Supabase, el sitio público carga y la agenda muestra disponibilidad de demostración únicamente en desarrollo; nunca confirma una cita sin backend.

## Supabase

1. Usa exclusivamente el proyecto Supabase `diqbmyqvuyollvlvjniz` y revisa primero que el esquema `sm_soluciones` no exista.
2. Ejecuta `supabase/migrations/202607250001_initial_schema.sql` en SQL Editor o mediante Supabase CLI.
3. Ejecuta `supabase/seed.sql`.
4. Copia URL, anon key y service role key a `.env.local` y Vercel.
5. Agrega `sm_soluciones` a **API Settings → Exposed schemas**, sin retirar ningún esquema existente.
6. Revisa los cuatro buckets aislados: `sm-soluciones-team`, `sm-soluciones-services`, `sm-soluciones-cases`, `sm-soluciones-insights`.

La migración trabaja exclusivamente dentro del esquema `sm_soluciones`, activa RLS en todas sus tablas, limita lecturas públicas a contenido publicado y prohíbe publicar casos placeholder. No modifica tablas preexistentes en `public` ni en otros esquemas.

### Primer administrador

Después de aplicar la migración:

```bash
BOOTSTRAP_ADMIN_EMAIL=admin@sm-soluciones.mx \
BOOTSTRAP_ADMIN_PASSWORD='una-clave-larga-y-unica' \
pnpm bootstrap-admin
```

El script requiere también `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`.

## Google Calendar y Meet

1. Crea credenciales OAuth Web en Google Cloud.
2. Habilita Google Calendar API.
3. Autoriza la URI de callback:
   - local: `http://localhost:3000/api/integrations/google/callback`
   - producción: `https://TU-DOMINIO/api/integrations/google/callback`
4. Define `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `GOOGLE_REDIRECT_URI`.
5. Genera `INTEGRATION_ENCRYPTION_KEY` como 32 bytes en base64.
6. En `/admin/configuracion`, usa **Conectar Google Calendar**.

Los refresh tokens se cifran con AES-256-GCM antes de guardarse. La agenda consulta FreeBusy, vuelve a validar al confirmar y crea el evento con conferencia Google Meet.

## Resend

Verifica el dominio `sm-soluciones.mx`, configura `RESEND_API_KEY`, `RESEND_FROM_EMAIL` y `NOTIFICATION_EMAIL`. En el plan Hobby, Vercel ejecuta `/api/cron/reminders` una vez al día a las 08:00 de Ciudad de México; `CRON_SECRET` protege el endpoint. Para recordatorios exactos de una hora, cambia el cron a ejecución horaria en Vercel Pro o usa un scheduler equivalente.

## Vercel

1. Importa el repositorio GitHub.
2. Selecciona Next.js y la raíz del repositorio.
3. Agrega todas las variables de `.env.example`.
4. Configura `develop` para previews y `main` como Production Branch.
5. Despliega. Cada push o pull request generará un preview y ejecutará el build de Vercel.

No agregues `.env.local`, service role keys, secretos OAuth, tokens Resend ni claves Sentry al repositorio.

## Comandos

```bash
pnpm dev
pnpm typecheck
pnpm test
pnpm build
pnpm start
```

## Eventos analíticos

`page_viewed`, `hero_cta_clicked`, `service_viewed`, `team_member_opened`, `appointment_started`, `appointment_slot_selected`, `appointment_completed`, `appointment_cancelled` y `contact_submitted`.

Nunca se envían nombre, correo, teléfono, empresa ni motivo de reunión a analítica.

## Contenido pendiente

Antes de producción deben cargarse y aprobarse:

- fotografías reales y biografías del equipo;
- marcas/referencias con su presentación fuente y contexto;
- casos, KPIs y resultados documentados;
- artículos finales;
- aviso de privacidad y términos revisados por el área legal;
- enlaces de redes sociales.

El sistema mantiene estos elementos como borradores o placeholders para evitar afirmaciones no documentadas.
