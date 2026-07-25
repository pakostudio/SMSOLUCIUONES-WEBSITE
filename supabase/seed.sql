begin;

insert into sm_soluciones.team_members(name, slug, specialty, short_quote, sort_order, status)
values
  ('Juan Bosco Sánchez-Mejorada Fernández', 'juan-bosco-sanchez-mejorada-fernandez', 'Dirección y estrategia', 'Experiencia ejecutiva al servicio de decisiones que sí se implementan.', 1, 'draft'),
  ('Rick Brimacomb', 'rick-brimacomb', 'Crecimiento e inversión', 'Perspectiva empresarial para convertir oportunidades en valor.', 2, 'draft'),
  ('Rafael Salem Alfaro', 'rafael-salem-alfaro', 'Operaciones y liderazgo', 'Disciplina operativa para sostener transformaciones complejas.', 3, 'draft'),
  ('Jay Alan Cazes Gryj', 'jay-alan-cazes-gryj', 'Estrategia y expansión', 'Rutas claras para abrir mercados y escalar capacidades.', 4, 'draft'),
  ('Julio Sánchez-Mejorada Fernández', 'julio-sanchez-mejorada-fernandez', 'Desarrollo de negocio', 'Alineación entre la visión, el mercado y la ejecución.', 5, 'draft'),
  ('Pilar Diego-Fernández A.', 'pilar-diego-fernandez-a', 'Organización y talento', 'Estructuras que permiten decidir, colaborar y crecer mejor.', 6, 'draft'),
  ('Pako Ayala', 'pako-ayala', 'Innovación y producto digital', 'Tecnología útil para hacer visible y accionable la estrategia.', 7, 'draft'),
  ('Alberto Chacra', 'alberto-chacra', 'Finanzas y gestión', 'Rigor financiero para tomar decisiones con perspectiva.', 8, 'draft'),
  ('Mariol Arias', 'mariol-arias', 'Procesos y administración', 'Orden operativo que libera capacidad para crecer.', 9, 'draft'),
  ('Manuel Moreno Vargas', 'manuel-moreno-vargas', 'Operaciones y proyectos', 'Ejecución coordinada para llevar los planes al terreno.', 10, 'draft')
on conflict (slug) do nothing;

insert into sm_soluciones.services(title, slug, excerpt, sort_order, status)
values
  ('Planeación estratégica', 'planeacion-estrategica', 'Decisiones claras, prioridades ejecutables y métricas que mueven el negocio.', 1, 'published'),
  ('Diseño de estructura y liderazgo', 'estructura-y-liderazgo', 'Organizaciones diseñadas para decidir mejor, alinear talento y crecer.', 2, 'published'),
  ('Procesos operativos y administrativos', 'procesos-operativos-administrativos', 'Operaciones simples, medibles y preparadas para sostener el crecimiento.', 3, 'published'),
  ('Expansión e integración del negocio', 'expansion-e-integracion', 'Una ruta coordinada para integrar capacidades, territorios y equipos.', 4, 'published'),
  ('Apertura de nuevos negocios', 'apertura-de-nuevos-negocios', 'De la oportunidad a un modelo viable, operable y listo para el mercado.', 5, 'published'),
  ('Modelos de franquicia', 'modelos-de-franquicia', 'Estandarización, expansión y gobierno para redes consistentes.', 6, 'published'),
  ('Proyectos farmacéuticos', 'proyectos-farmaceuticos', 'Estructuración y ejecución especializada en entornos regulados.', 7, 'published'),
  ('Nearshoring', 'nearshoring', 'Entrada y operación en México con perspectiva empresarial integral.', 8, 'published'),
  ('Servicios legales', 'servicios-legales', 'Certeza jurídica alineada con decisiones comerciales y operativas.', 9, 'published'),
  ('Finanzas, contabilidad e impuestos', 'finanzas-contabilidad-impuestos', 'Visibilidad financiera, control y cumplimiento para decidir con rigor.', 10, 'published'),
  ('Infraestructura', 'infraestructura', 'Estructuración de proyectos complejos con disciplina de implementación.', 11, 'published'),
  ('Comercio exterior', 'comercio-exterior', 'Diseño de operaciones internacionales eficientes y cumplidas.', 12, 'published'),
  ('Operaciones y recursos humanos', 'operaciones-recursos-humanos', 'Sistemas de trabajo y equipos que convierten estrategia en resultados.', 13, 'published')
on conflict (slug) do nothing;

insert into sm_soluciones.industries(name, slug, sort_order, status)
values
  ('Automotriz', 'automotriz', 1, 'published'),
  ('Industrial', 'industrial', 2, 'published'),
  ('Restaurantes y franquicias', 'restaurantes-franquicias', 3, 'published'),
  ('Bebidas', 'bebidas', 4, 'published'),
  ('Retail', 'retail', 5, 'published'),
  ('Farmacéutica', 'farmaceutica', 6, 'published'),
  ('Hotelería', 'hoteleria', 7, 'published'),
  ('Logística', 'logistica', 8, 'published'),
  ('Infraestructura', 'infraestructura', 9, 'published'),
  ('Energía', 'energia', 10, 'published'),
  ('Finanzas', 'finanzas', 11, 'published'),
  ('Sector público', 'sector-publico', 12, 'published')
on conflict (slug) do nothing;

insert into sm_soluciones.meeting_types(id, name, description, duration_minutes, buffer_after_minutes, sort_order)
values
  ('11111111-1111-4111-8111-111111111111', 'Sesión estratégica', 'Conversación directiva para entender el reto y definir el siguiente paso.', 60, 15, 1),
  ('22222222-2222-4222-8222-222222222222', 'Exploración de proyecto', 'Revisión inicial de alcance, contexto y posibilidades de colaboración.', 30, 15, 2)
on conflict (id) do nothing;

insert into sm_soluciones.consultants(id, display_name, email, sort_order)
values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Juan Bosco Sánchez-Mejorada', 'ventas@sm-soluciones.mx', 1),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Pako Ayala', 'ventas@sm-soluciones.mx', 2)
on conflict (id) do nothing;

insert into sm_soluciones.availability_rules(consultant_id, weekday, starts_at_local, ends_at_local)
select consultant_id, weekday, '09:00'::time, '17:30'::time
from (values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'::uuid)
) consultants(consultant_id)
cross join generate_series(1, 5) weekdays(weekday)
on conflict do nothing;

insert into sm_soluciones.site_settings(key, value, is_public)
values
  ('contact', '{"email":"ventas@sm-soluciones.mx","phone":"55 29 55 41 86"}', true),
  ('booking', '{"timezone":"America/Mexico_City","minimum_notice_minutes":15}', false)
on conflict (key) do nothing;

commit;
