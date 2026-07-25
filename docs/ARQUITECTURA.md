# Arquitectura de producto — SM Soluciones

## 1. Arquitectura de información

La experiencia se organiza en tres superficies:

1. **Sitio público editorial**
   - Propuesta de valor, trayectoria, método, soluciones, industrias, casos, equipo e insights.
   - Objetivo primario: iniciar y completar una sesión estratégica.
   - Objetivo secundario: demostrar experiencia sin afirmar relaciones o resultados no validados.
2. **Agenda transaccional**
   - Selección de reunión, consultor, fecha y horario.
   - Captura de datos, confirmación, reprogramación y cancelación.
   - Disponibilidad calculada en servidor, Google Calendar como fuente de conflictos y Supabase como registro auditable.
3. **Administración protegida**
   - Operación editorial, agenda, solicitudes y configuración.
   - Acceso con Supabase Auth y autorización por perfil administrativo.

### Jerarquía de la portada

1. Hero y propuesta de valor.
2. Prueba de trayectoria y posicionamiento.
3. Método de transformación.
4. Catálogo de soluciones.
5. Industrias y experiencia.
6. Casos y resultados validados.
7. Equipo.
8. Insights.
9. Agenda.
10. Contacto y cierre.

## 2. Mapa de rutas

### Públicas

| Ruta | Propósito |
| --- | --- |
| `/` | Portada narrativa completa |
| `/soluciones/[slug]` | Detalle administrable de solución |
| `/industrias/[slug]` | Experiencia por industria |
| `/casos/[slug]` | Caso publicado, con datos validados |
| `/insights` | Archivo de publicaciones |
| `/insights/[slug]` | Artículo individual |
| `/equipo/[slug]` | Perfil accesible y compartible |
| `/agenda` | Flujo de reservación |
| `/agenda/confirmacion` | Resultado de reservación |
| `/citas/[token]` | Reprogramar o cancelar mediante token seguro |
| `/contacto` | Contacto alternativo |
| `/aviso-de-privacidad` | Aviso legal |
| `/terminos` | Términos de uso |

### Administración

| Ruta | Propósito |
| --- | --- |
| `/admin/login` | Inicio de sesión |
| `/admin` | Resumen operativo |
| `/admin/equipo` | CRUD y orden del equipo |
| `/admin/soluciones` | CRUD y publicación de soluciones |
| `/admin/industrias` | CRUD y publicación de industrias |
| `/admin/casos` | CRUD y publicación de casos |
| `/admin/insights` | CRUD y publicación de artículos |
| `/admin/agenda` | Consulta, reprogramación, cancelación y CSV |
| `/admin/solicitudes` | Solicitudes de contacto |
| `/admin/configuracion` | Ajustes del sitio e integraciones |

### API y webhooks

| Ruta | Responsabilidad |
| --- | --- |
| `/api/availability` | Horarios disponibles sin exponer credenciales |
| `/api/appointments` | Crear una reservación de forma atómica |
| `/api/appointments/[token]` | Consultar, reprogramar o cancelar |
| `/api/contact` | Recibir contacto con validación y rate limit |
| `/api/admin/export/appointments` | Exportar CSV con autorización |
| `/api/auth/callback` | Intercambio de sesión de Supabase Auth |
| `/api/webhooks/google-calendar` | Sincronizar cambios externos |
| `/api/cron/reminders` | Enviar recordatorios pendientes |

## 3. Estructura de carpetas

```text
sm-soluciones/
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx
│   │   ├── soluciones/[slug]/page.tsx
│   │   ├── industrias/[slug]/page.tsx
│   │   ├── casos/[slug]/page.tsx
│   │   ├── equipo/[slug]/page.tsx
│   │   └── insights/...
│   ├── admin/...
│   ├── agenda/...
│   ├── citas/[token]/page.tsx
│   ├── api/...
│   ├── globals.css
│   ├── layout.tsx
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── marketing/
│   ├── booking/
│   ├── admin/
│   └── ui/
├── lib/
│   ├── analytics/
│   ├── calendar/
│   ├── email/
│   ├── supabase/
│   ├── validation/
│   ├── rate-limit.ts
│   └── appointments.ts
├── public/
│   ├── brand/
│   └── placeholders/
├── supabase/
│   ├── migrations/
│   ├── seed.sql
│   └── config.toml
├── tests/
├── docs/
│   └── ARQUITECTURA.md
├── middleware.ts
├── next.config.ts
└── .env.example
```

## 4. Modelo de datos

Todas las entidades viven en el esquema aislado `sm_soluciones` y usan `uuid`, marcas de tiempo, índices por estado/orden y RLS. Esta separación permite compartir un proyecto Supabase sin tocar tablas existentes en `public` u otros espacios.

| Tabla | Campos principales | Relaciones y reglas |
| --- | --- | --- |
| `team_members` | nombre, slug, especialidad, bio, sectores, logros, foto, LinkedIn, orden, estado | Lectura pública sólo si está publicado |
| `services` | título, slug, extracto, contenido, icono, SEO, orden, estado | Lectura pública sólo si está publicado |
| `industries` | nombre, slug, descripción, referencias, orden, estado | Referencias con etiqueta de evidencia |
| `case_studies` | cliente, industria, reto, solución, ejecución, resultado, KPIs, imagen, estado, `is_placeholder` | No se publica si los datos no han sido validados |
| `insights` | título, slug, extracto, contenido, imagen, autor, fecha, categoría, SEO, estado | Autor opcionalmente relacionado con equipo |
| `consultants` | miembro, email, zona horaria, calendario cifrado, activo | Datos privados |
| `meeting_types` | nombre, duración, buffer, modalidad, activo | Configuración de agenda |
| `availability_rules` | consultor, día, hora inicial/final, vigencia | Horarios base por zona |
| `appointments` | consultor, tipo, inicio/fin, contacto, estado, evento Google, Meet, tokens hash | Restricción de solapamiento y auditoría |
| `appointment_status_history` | cita, estado anterior/nuevo, actor, motivo | Sólo administración/servicio |
| `contact_requests` | datos de contacto, mensaje, estado, IP hash | Privado |
| `site_settings` | clave, valor JSON, visibilidad | Lectura pública sólo para claves marcadas |
| `admin_profiles` | usuario Auth, rol, activo | Autoriza el panel |
| `activity_logs` | actor, acción, entidad, metadatos | Inmutable para clientes |
| `integration_tokens` | proveedor, propietario, token cifrado, expiración | Sólo service role |
| `rate_limits` | clave hash, acción, ventana, conteo | Sólo funciones de servidor |

### Seguridad de datos

- El navegador usa exclusivamente la llave anónima de Supabase.
- Las escrituras sensibles pasan por Route Handlers con validación Zod.
- La llave `service_role` nunca se expone al cliente.
- RLS está habilitado en todas las tablas.
- El panel exige sesión válida y perfil administrativo activo.
- Los tokens de gestión de citas se almacenan como hash; el valor original sólo viaja en el enlace enviado al cliente.
- La creación y reprogramación usan una transacción y una exclusión temporal para impedir dobles reservas.
- Los tokens OAuth de Google se cifran antes de persistir.
- Los datos de contacto no se incluyen en analítica ni logs.

## 5. Arquitectura de agenda

```text
Visitante
  → solicita disponibilidad
  → servidor combina reglas + citas Supabase + FreeBusy de Google
  → selecciona horario
  → servidor vuelve a verificar el horario
  → transacción reserva el intervalo
  → crea evento y Google Meet
  → guarda identificadores externos
  → envía confirmación con Resend
  → registra evento analítico sin datos personales
```

Si Google Calendar falla después de reservar, la cita queda en `pending_sync` y un proceso idempotente reintenta; nunca se confirma un Meet inexistente. Microsoft 365 se incorpora después mediante la interfaz común `CalendarProvider`.

## 6. Plan de implementación por fases

### Fase 0 — Fundamentos

- Repositorio, rama `develop`, Next.js App Router, TypeScript y Tailwind.
- Sistema visual, tipografía, tokens, layout, SEO base y variables.

### Fase 1 — Experiencia pública

- Hero, trayectoria, sección sticky de método, soluciones, industrias, casos, equipo, insights, contacto y footer.
- GSAP/ScrollTrigger para secuencias vinculadas al scroll; Framer Motion para estados de interfaz; Lenis para desplazamiento.
- Responsive, navegación por teclado y `prefers-reduced-motion`.

### Fase 2 — Backend y contenido

- Migraciones, RLS, storage, seed, clientes Supabase y lecturas públicas con fallback seguro.
- Detalles dinámicos y estados borrador/publicado.

### Fase 3 — Agenda

- Disponibilidad, doble verificación, reserva atómica, Google Calendar/Meet, Resend y gestión por token.
- Recordatorios, reintentos e historial de estado.

### Fase 4 — Administración

- Autenticación, autorización, CRUD, carga de imágenes, orden, publicación, agenda, solicitudes, configuración y CSV.

### Fase 5 — Calidad y observabilidad

- Pruebas unitarias e integración, validación de build, accesibilidad, SEO, sitemap, robots y Schema.org.
- Mixpanel, Clarity y Sentry con consentimiento y eventos mínimos.

### Fase 6 — Publicación

- Proyecto Supabase, secretos, buckets y migraciones.
- GitHub, preview de Vercel desde `develop` y producción desde `main`.
- Smoke test del despliegue y checklist de operación.

## 7. Variables de entorno requeridas

El archivo `.env.example` contiene únicamente nombres y valores de ejemplo seguros.

### Aplicación y Supabase

| Variable | Exposición | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Pública | URL canónica |
| `NEXT_PUBLIC_SUPABASE_URL` | Pública | Endpoint Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Pública | Acceso sujeto a RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Secreta | Operaciones de servidor |
| `ADMIN_EMAIL_ALLOWLIST` | Secreta | Correos autorizados iniciales |
| `APPOINTMENT_TOKEN_SECRET` | Secreta | Firma y hash de enlaces |
| `INTEGRATION_ENCRYPTION_KEY` | Secreta | Cifrado AES-256 de tokens |
| `IP_HASH_SALT` | Secreta | Rate limit sin almacenar IP en claro |
| `CRON_SECRET` | Secreta | Protege recordatorios |

### Google Calendar y Meet

| Variable | Exposición | Uso |
| --- | --- | --- |
| `GOOGLE_CLIENT_ID` | Secreta | OAuth |
| `GOOGLE_CLIENT_SECRET` | Secreta | OAuth |
| `GOOGLE_REDIRECT_URI` | Secreta | Callback de integración |
| `GOOGLE_CALENDAR_WEBHOOK_TOKEN` | Secreta | Validación de notificaciones |

### Correo

| Variable | Exposición | Uso |
| --- | --- | --- |
| `RESEND_API_KEY` | Secreta | Envío transaccional |
| `RESEND_FROM_EMAIL` | Secreta | Remitente verificado |
| `NOTIFICATION_EMAIL` | Secreta | Avisos internos |

### Analítica y monitoreo

| Variable | Exposición | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_MIXPANEL_TOKEN` | Pública | Eventos de producto |
| `NEXT_PUBLIC_CLARITY_PROJECT_ID` | Pública | Mapas de interacción |
| `NEXT_PUBLIC_SENTRY_DSN` | Pública | Errores del navegador |
| `SENTRY_DSN` | Secreta | Errores de servidor |
| `SENTRY_ORG` | Secreta de build | Source maps |
| `SENTRY_PROJECT` | Secreta de build | Source maps |
| `SENTRY_AUTH_TOKEN` | Secreta de build | Publicación de source maps |

Vercel agrega automáticamente `VERCEL`, `VERCEL_ENV` y `VERCEL_URL`; no se duplican manualmente.
