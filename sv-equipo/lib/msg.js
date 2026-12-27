// Mensajes y guiones. {closer} se reemplaza por el primer nombre de quien envía.
import { factsOf } from './facts.js';
import { firstName } from './auth.js';

const lower = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : '');
// Los fallos a veces llegan escritos de «tú»; los mensajes tratan de usted.
const USTED = { tu: 'su', tus: 'sus', tienes: 'tienen', apareces: 'aparecen', te: 'les' };
const problemOf = (p) => lower(p.problem || '').replace(/(?<![\p{L}\d./@-])(tus?|tienes|apareces|te)(?![\p{L}\d./@-])/giu, (w) => USTED[w.toLowerCase()]);
const fill = (tpl, p, closer) =>
  tpl.replaceAll('{closer}', closer).replaceAll('{negocio}', p.name).replaceAll('{problema}', problemOf(p));

function greeting() {
  const h = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Lima', hour: 'numeric', hour12: false }).format(new Date()));
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
}

// Tipo de problema a partir del texto, para explicarlo en palabras simples.
// why: qué le pasa al cliente (llamada) · loss: qué pierde el negocio, para el WhatsApp · fix: qué hacemos exactamente.
const ISSUES = [
  {
    key: 'caida', re: /ya no abre|ya no muestra|dej[oó] de funcionar|no carga|no existe/i,
    why: 'Hoy, si un cliente busca su página, le aparece un error. Mucha gente piensa que el negocio cerró y llama a otro.',
    loss: 'Hoy, quien los busca encuentra un error y piensa que el negocio cerró. Ese cliente no pregunta: le escribe al siguiente resultado de Google.',
  },
  {
    key: 'sinweb', re: /no tiene (una )?p[aá]gina|no tiene web|no tienen? (una )?p[aá]gina|solo (tiene|aparece)/i,
    why: 'Hoy casi todos buscan en Google antes de llamar. Si no encuentran una página propia, con fotos y datos claros, eligen al negocio que sí la tiene.',
    loss: 'Hoy casi todos comparan 2 o 3 opciones en Google antes de escribir. Si no encuentran una página con fotos, servicios y un WhatsApp a un toque, le escriben a la competencia, aunque ustedes sean mejores.',
  },
  {
    key: 'seguro', re: /no segur|certificado/i,
    why: 'Ese aviso de «No seguro» asusta a los clientes: muchos cierran la página antes de ver lo que ofrecen.',
    loss: 'Ese aviso de «No seguro» que muestra el navegador asusta: muchos clientes cierran la página antes de ver lo que ofrecen, y ustedes nunca se enteran.',
    fix: 'Le activamos el certificado de seguridad (el candadito al lado de la dirección) para que el navegador deje de mostrar ese aviso.',
  },
  {
    key: 'whatsapp', re: /whatsapp/i,
    why: 'El cliente que quiere escribirles desde la web no puede hacerlo con un toque. Casi nadie se toma el trabajo de copiar el número a mano: se va con otro.',
    loss: 'El cliente que ya decidió escribirles tiene que copiar el número a mano. Casi nadie lo hace: cierra la página y le escribe al siguiente negocio que sí tiene el botón. Son clientes que ya estaban listos para comprarles.',
    fix: 'Dejamos el botón de WhatsApp abriendo directo el chat con ustedes y revisamos que todos los teléfonos de la web funcionen desde el celular.',
  },
  {
    key: 'telefono', re: /tel[eé]fono|n[uú]mero|fijo|marca|conecta|llamar|llama|se toca/i,
    why: 'El cliente que entra desde el celular y toca su número para llamarlos no logra comunicarse, o termina llamando a otro número. Es justo el cliente que ya estaba decidido a contactarlos.',
    loss: 'El cliente que ya decidió llamarlos toca el número… y no pasa nada, o le contesta otra persona. No lo vuelve a intentar: llama al siguiente de Google. Y ustedes nunca se enteran de que lo perdieron.',
    fix: 'Corregimos los números de la web para que, con un solo toque, la llamada salga directo a ustedes, y agregamos un botón que abre su WhatsApp.',
  },
  {
    key: 'celular', re: /se corta|no se adapta|de lado|se parte|celular|pantalla/i,
    why: 'Hoy casi todos entran desde el celular. Si la web se ve cortada o hay que moverla de lado, la persona la cierra en segundos y busca otra opción.',
    loss: 'Casi todos sus clientes entran desde el celular. Si la web se ve cortada o hay que moverla de lado, la cierran en segundos y eligen otra opción que se vea bien.',
    fix: 'Ajustamos la web para que se vea completa y ordenada en cualquier celular, sin tener que moverla de lado.',
  },
  {
    key: 'desactualizada', re: /©|20\d\d|navidad|a[nñ]os de experiencia|lorem|plantilla|ingl[eé]s|button|no se lee|prueba|aviso/i,
    why: 'Parece un detalle pequeño, pero da la impresión de que la web está abandonada, y el cliente duda de si el negocio sigue atendiendo.',
    loss: 'Parece un detalle, pero el cliente lo nota: piensa que la web está abandonada y duda de si el negocio sigue atendiendo. Esa duda basta para que elija a otro.',
    fix: 'Actualizamos esos textos y datos para que la web se vea al día y transmita confianza.',
  },
];
const FALLBACK = {
  key: 'otro',
  why: 'Esos detalles hacen que los clientes que llegan a su web se vayan sin contactarlos.',
  loss: 'Son detalles que el dueño casi nunca ve, pero el cliente sí: entra, algo no funciona y se va sin contactarlos.',
  fix: 'Corregimos esos detalles para que la web funcione bien desde el celular.',
};

export function issueOf(p) {
  return ISSUES.find((i) => i.re.test(p.problem || '')) || (p.need === 'nueva' ? ISSUES[1] : FALLBACK);
}

const isNew = (p, issue) => p.need === 'nueva' || issue.key === 'caida' || issue.key === 'sinweb';

// Ejemplo público del rubro (https://sv-ejemplos.vercel.app), según la categoría o el nombre del negocio.
const EJEMPLOS = [
  [/dent|odont|ortodon/i, 'clínicas dentales', 'dental'],
  [/fisio|terapia f[ií]sica|rehabilit/i, 'centros de fisioterapia', 'fisioterapia'],
  [/veterin|mascota|\bpet/i, 'veterinarias', 'veterinaria'],
  [/taller mec|mec[aá]nic|automotr|automóvil/i, 'talleres', 'taller'],
  [/t[eé]cnic|electrodom|l[ií]nea blanca|lavadora|refriger/i, 'servicio técnico', 'servicio-tecnico'],
];
export function ejemploDe(p) {
  const text = `${p.category || ''} ${p.name || ''}`;
  const hit = EJEMPLOS.find(([re]) => re.test(text));
  if (!hit) return null;
  return { url: `https://sv-ejemplos.vercel.app/${hit[2]}/`, texto: `Así se ve una para ${hit[1]}` };
}

// Prueba A/B/C del primer WhatsApp (desde 22/11/2026). Cada prospecto recibe siempre la misma variante (según su id),
// y al marcar «Enviado» se guarda en prospects.wa_variant para comparar respuestas en el Panel.
//   A = mensaje original (control, el que ya vendió) · B = misma estructura, más corto y sin frase alarmista · C = abrir con una pregunta corta.
// Los prospectos con mensaje propio (wa_msg + demo_url) no entran en la prueba: variante null.
export const VARIANTS = ['A', 'B', 'C'];
export function variantOf(p) {
  if (p.wa_msg && p.demo_url) return null;
  return Number.isInteger(p.id) && p.id > 0 ? VARIANTS[p.id % VARIANTS.length] : 'A';
}

const OPTOUT = 'Si no les interesa, avísenme y no les escribo más.';

// Estructura de A: hallazgo concreto → lo que pierden → lo que hacemos → muestra gratis sin riesgo → pregunta de sí o no.
function waA(issue, nueva, correo, ejemplo) {
  return nueva
    ? [
        `${greeting()}. Soy {closer}, de SV WebStudio.`,
        `Busqué a {negocio} en Google desde el celular, como lo haría un cliente nuevo, y vi que {problema}.${correo}`,
        issue.loss,
        `Les hacemos una página profesional con sus servicios, fotos, ubicación en Google Maps y un botón que abre directo su WhatsApp. Queda lista en 48 horas.${ejemplo ? ` ${ejemplo.texto}: ${ejemplo.url}` : ''}`,
        'Les preparo gratis un diseño de prueba con su nombre para que lo vean en su celular. Si no les convence, no pagan nada. ¿Se lo envío por aquí?',
      ]
    : [
        `${greeting()}. Soy {closer}, de SV WebStudio.`,
        `Entré a la web de {negocio} desde el celular, como lo haría un cliente, y encontré algo que les está costando clientes: {problema}.${correo}`,
        issue.loss,
        `${issue.fix || FALLBACK.fix} Queda listo en 1 a 3 días.`,
        'Les preparo gratis una versión de prueba ya corregida para que la vean en su celular. Si no les convence, no pagan nada. ¿Se la envío por aquí?',
      ];
}

// B: igual de concreto, pero en 3 párrafos, sin afirmar que ya les cuesta clientes, y con una línea para que se puedan salir.
function waB(issue, nueva, correo, ejemplo) {
  return nueva
    ? [
        `${greeting()}. Soy {closer}, de SV WebStudio. Busqué a {negocio} en Google y vi que {problema}.${correo}`,
        `Muchos clientes comparan 2 o 3 negocios antes de escribir y eligen al que tiene una página clara y WhatsApp a un toque. Hacemos una así, lista en 48 horas.${ejemplo ? ` ${ejemplo.texto}: ${ejemplo.url}` : ''}`,
        `Les preparo gratis una con su nombre; si no les convence, no pagan nada. ¿Se la envío por aquí? ${OPTOUT}`,
      ]
    : [
        `${greeting()}. Soy {closer}, de SV WebStudio. Entré a la web de {negocio} desde el celular y vi que {problema}.${correo}`,
        `A veces el cliente que ya quería contactarlos se va con otro por eso. ${issue.fix || FALLBACK.fix} Queda listo en 1 a 3 días.`,
        `Les preparo gratis una versión de prueba ya corregida; si no les convence, no pagan nada. ¿Se la envío por aquí? ${OPTOUT}`,
      ];
}

// C: solo el hallazgo y una pregunta corta. El resto de la propuesta va en el segundo mensaje, cuando respondan.
function waC(nueva, correo) {
  return nueva
    ? [
        `${greeting()}, soy {closer} de SV WebStudio. Busqué a {negocio} en Google y vi que {problema}.${correo}`,
        '¿Hablo con quien lleva el negocio? Les puedo mostrar gratis cómo se vería su página.',
      ]
    : [
        `${greeting()}, soy {closer} de SV WebStudio. Entré a la web de {negocio} desde el celular y vi que {problema}.${correo}`,
        '¿Hablo con quien ve la página? Les puedo mostrar gratis cómo se arregla.',
      ];
}

// Barberías y casas de reposo (Franco, 27/12/2026): no se ofrece demo; se muestra la página de un cliente nuestro.
// Decir solo lo que esa página ya hace. Jhon Dezmen autorizó mostrar la suya.
const CASOS = [
  {
    re: /barber/i,
    nombre: 'Jhon Dezmen', url: 'https://jhon-dezmen-muestra.vercel.app/',
    antes: 'Le cuento un caso parecido, el de Jhon Dezmen Barber Company. Sus clientes querían reservar en línea y no podían: tenían que ir hasta la barbería para separar su cita y saber los precios, y no sabían qué productos vendía.',
    ahora: 'Ahora eligen su corte, su barbero y su hora desde el celular, y ven los precios y los productos en la misma página. Jhon tiene sus reservas ordenadas en un solo lugar, para atender mejor y cobrar lo que vale su trabajo.',
    cierre: '¿Le gustaría que {negocio} reciba reservas así? Si me dice que sí, le explico cómo sería para ustedes.',
    corto: 'A Jhon Dezmen Barber Company le pasaba esto: sus clientes tenían que ir hasta la barbería para reservar y saber los precios. Le hicimos esta página, donde reservan solos y ven precios y productos',
    mini: 'Hicimos la página de Jhon Dezmen Barber Company, donde sus clientes ya reservan y ven precios y productos sin tener que ir',
    pregunta: '¿Hablo con el dueño? ¿Cómo separan su cita hoy sus clientes?',
    llamada: '¿Cómo separan su cita hoy sus clientes?', prueba: 'pruebe cómo se reserva',
  },
  {
    re: /reposo|geri[aá]tric|adulto mayor|asilo/i,
    nombre: 'Casa de Reposo Sante', url: 'https://sante-muestra.vercel.app/',
    antes: 'Antes de confiarles a su mamá o a su papá, una familia quiere ver dónde va a vivir, quién lo va a cuidar y si la casa tiene sus permisos. Si no lo encuentra en internet, suele llamar a otra casa.',
    ahora: 'Ahí las familias ven los ambientes, el equipo, los permisos y todo lo que incluye el cuidado, y con un toque agendan su visita por WhatsApp.',
    cierre: '¿Le gustaría una página así para {negocio}? Si me dice que sí, le explico cómo sería para ustedes.',
    corto: 'Antes de llamar, las familias quieren ver los ambientes, el equipo y los permisos de la casa. A Casa de Reposo Sante le hicimos esta página, donde ven todo eso y agendan su visita por WhatsApp',
    mini: 'Hicimos la página de Casa de Reposo Sante, donde las familias ven los ambientes, el equipo y los permisos, y agendan su visita por WhatsApp',
    pregunta: '¿Hablo con la persona encargada? ¿Cómo conocen hoy la casa las familias antes de visitarla?',
    llamada: '¿Cómo conocen hoy la casa las familias antes de visitarla?', prueba: 'vea cómo la recorre una familia',
  },
];
const casoDe = (p) => CASOS.find((c) => c.re.test(`${p.category || ''} ${p.name || ''}`)) || null;
function waCaso(caso, v, nueva, correo) {
  const hallazgo = `${nueva ? 'Busqué a {negocio} en Google' : 'Entré a la web de {negocio} desde el celular'} y vi que {problema}.${correo}`;
  if (v === 'C') return [`${greeting()}, soy {closer} de SV WebStudio. ${hallazgo}`, `${caso.mini}: ${caso.url}`, caso.pregunta];
  if (v === 'B') return [
    `${greeting()}. Soy {closer}, de SV WebStudio. ${hallazgo}`,
    `${caso.corto}: ${caso.url}`,
    `¿Le gustaría algo así para {negocio}? ${OPTOUT}`,
  ];
  return [
    `${greeting()}. Soy {closer}, de SV WebStudio. ${hallazgo}`,
    caso.antes,
    `Esta es la página que le hicimos a ${caso.nombre}: ${caso.url}`,
    caso.ahora,
    caso.cierre,
  ];
}

// Solo los prospectos con muestra publicada usan su mensaje propio (wa_msg); el resto usa la variante que le toca.
export function waMessage(p, userName) {
  const closer = firstName(userName);
  if (p.wa_msg && p.demo_url) return fill(p.wa_msg, p, closer);
  const issue = issueOf(p);
  const correo = /correo/i.test(p.source || '') ? ' Hace unos días les escribí a su correo sobre esto.' : '';
  const nueva = isNew(p, issue);
  const v = variantOf(p);
  const caso = casoDe(p);
  if (caso) return fill(waCaso(caso, v, nueva, correo).join('\n\n'), p, closer);
  const ejemplo = ejemploDe(p);
  const lines = v === 'B' ? waB(issue, nueva, correo, ejemplo) : v === 'C' ? waC(nueva, correo) : waA(issue, nueva, correo, ejemplo);
  return fill(lines.join('\n\n'), p, closer);
}

export function waLink(p, userName) {
  return `https://wa.me/${p.wa_phone}?text=${encodeURIComponent(waMessage(p, userName))}`;
}

// Guion de llamada: 4 pasos principales (main) y respuestas rápidas.
// Precios de las webs nuevas y cuál recomendar según el negocio. Lo demás lo negocia Franco.
export const PLANS = {
  normal: { name: 'landing normal', price: 500 },
  premium: { name: 'landing premium', price: 800 },
};
const PREMIUM_BY_CATEGORY = [
  [/barber/i, 'sus clientes vuelven seguido y conviene que vean los cortes, los precios y reserven su cita desde la página'],
  [/reposo|geri[aá]tric|adulto mayor/i, 'las familias comparan varias casas y quieren ver los ambientes, los cuidados y respuestas a sus dudas antes de llamar'],
  [/dental|dentista|odont|ortodon/i, 'conviene explicar cada tratamiento y que el paciente pueda pedir su cita desde la página'],
  [/cl[ií]nica|centro m[eé]dico|veterinari|est[eé]tica|spa\b/i, 'tiene varios servicios y conviene explicar cada uno y que el cliente pueda pedir su cita desde la página'],
];
export function planOf(p) {
  const text = `${p.category || ''} ${p.name || ''}`;
  const hit = PREMIUM_BY_CATEGORY.find(([re]) => re.test(text));
  if (hit) return { ...PLANS.premium, why: hit[1] };
  if (Number(factsOf(p).reviews) >= 100) return { ...PLANS.premium, why: 'ya tiene muchos clientes y conviene mostrar mejor sus servicios y responder sus dudas en la misma página' };
  return { ...PLANS.normal, why: 'reúne en una sola página sus servicios, sus fotos, su ubicación y su WhatsApp, que es lo que su cliente necesita para escribirle' };
}

export function callScript(p, userName) {
  const closer = firstName(userName);
  if (p.call_script) return [{ t: 'Guion', s: fill(p.call_script, p, closer), main: true }];
  const issue = issueOf(p);
  const plan = planOf(p);
  const nueva = isNew(p, issue);
  const problema = problemOf(p) || (nueva ? 'no tiene una página web propia' : 'tiene algunos detalles que hacen perder clientes');

  const caso = casoDe(p);

  const boss = (p.phones || []).find((x) => x.who === 'owner' && x.who_name) || (p.phones || []).find((x) => x.who === 'manager' && x.who_name);

  const steps = [
    {
      t: boss ? `1. Saluda y pide hablar con ${boss.who_name}` : '1. Saluda y pregunta por el dueño o encargado',
      s: boss ? `${greeting()}, ¿hablo con ${boss.who_name}? Le saluda ${closer}, de SV WebStudio; hacemos páginas web para negocios de Lima. Le llamo por la página web de ${p.name}.` : `${greeting()}, ¿hablo con ${p.name}? Mi nombre es ${closer}, de SV WebStudio; hacemos páginas web para negocios de Lima. ¿Me comunica, por favor, con el dueño o con la persona encargada?`,
    },
    {
      t: '2. Explica lo que encontraste',
      s: nueva
        ? `Le llamo porque buscamos a ${p.name} en internet y vimos que ${problema}. ${issue.why}`
        : `Le llamo porque revisamos su página web desde un celular, como lo haría un cliente, y encontramos un problema: ${problema}. ${issue.why}`,
    },
    {
      t: caso ? `3. Cuenta el caso de ${caso.nombre}` : '3. Di qué hacemos',
      s: caso
        ? `${caso.antes} Nosotros le hicimos la página a ${caso.nombre}. ${caso.ahora} Algo así podemos hacer para ${p.name}.`
        : nueva
        ? `Nosotros le hacemos una página web profesional a ${p.name}: una página clara con sus servicios, fotos, su ubicación en Google Maps y un botón que abre directo su WhatsApp. Se ve bien en cualquier celular y queda lista en 48 horas.`
        : `${issue.fix || FALLBACK.fix} Normalmente queda listo en 1 a 3 días.`,
    },
    {
      t: caso ? `4. Ofrece enviarle la página de ${caso.nombre} y cierra` : '4. Propón la muestra gratis y cierra',
      s: caso
        ? `${caso.llamada} Le envío por WhatsApp la página de ${caso.nombre} para que la abra en su celular y ${caso.prueba}. Si le gusta, Franco conversa con usted cómo sería la suya. ¿A qué número de WhatsApp se la envío y a nombre de quién?`
        : nueva
        ? 'Para que vea cómo quedaría antes de decidir nada, le preparamos gratis un diseño de prueba de su página, con su nombre y sus servicios. Se lo enviamos por WhatsApp como un link: lo abre en su celular y ve exactamente cómo se vería. Si le gusta, conversamos; si no, no paga nada. ¿A qué número de WhatsApp se lo envío y a nombre de quién?'
        : 'Para que vea el cambio antes de decidir nada, le preparamos gratis una versión de prueba de su web ya corregida. Se la enviamos por WhatsApp como un link para que la abra en su celular y compare con la actual. Si le gusta, conversamos; si no, no paga nada. ¿A qué número de WhatsApp se la envío y a nombre de quién?',
    },
  ].map((x) => ({ ...x, main: true }));

  return [
    ...steps,
    { t: 'Si dice que sí', s: '¡Perfecto! Anoto el número y el nombre, y se la enviamos hoy o mañana.' + (caso ? ` → Envíale ${caso.url}` : '') + ' → Marca «Interesado» y escribe en la nota el WhatsApp, el nombre de la persona y lo que te dijo.' },
    { t: 'Si contesta recepción o caja', s: 'Gracias. Es sobre la página web del negocio y quisiera explicárselo directamente al dueño o encargado. ¿Me lo puede pasar, o me dice su nombre y a qué hora lo encuentro? → En «¿Quién contestó?» elige «Recepción o caja», anota el nombre y la hora en la nota y marca «No contestó» para volver a llamar otro día.' },
    { t: `Si pregunta el precio (recomienda la ${plan.name}, S/ ${plan.price})`, s: nueva
      ? `Tenemos dos opciones: la landing normal, a S/ ${PLANS.normal.price}, y la landing premium, a S/ ${PLANS.premium.price}. Para ${p.name} le recomiendo la ${plan.name}, porque ${plan.why}.${caso ? '' : ' Primero le mandamos el diseño de prueba gratis, para que vea si le gusta.'} Si le interesa, Franco le escribe por WhatsApp y ve con usted los detalles y la forma de pago.`
      : `Un arreglo depende de lo que haya que corregir, y el monto se lo ${caso ? 'confirma Franco' : 'damos junto con la versión de prueba'}. Si prefiere una web nueva, tenemos la landing normal, a S/ ${PLANS.normal.price}, y la landing premium, a S/ ${PLANS.premium.price}. Para ${p.name} le recomiendo la ${plan.name}, porque ${plan.why}. Si le interesa, Franco le escribe por WhatsApp y ve con usted los detalles y la forma de pago.` },
    { t: 'Si pregunta quiénes son', s: 'Somos SV WebStudio, un estudio de diseño web de Lima que trabaja con negocios pequeños y medianos. Puede ver nuestros trabajos en sv-web-studio.vercel.app. Su número lo encontramos en su web o en Páginas Amarillas.' },
    { t: 'Si ya tiene quien le hace la web', s: 'Perfecto. Entonces le recomiendo comentarle este detalle a esa persona, porque le está haciendo perder clientes. Si en algún momento necesita apoyo, con gusto le dejo nuestro WhatsApp.' },
    { t: 'Si no tiene tiempo o pide que le escriban', s: `Claro, no le quito más tiempo. ¿Le envío por WhatsApp lo que encontramos y ${caso ? `la página de ${caso.nombre}` : 'la muestra'} para que la vea cuando pueda? ¿A qué número?` },
    { t: 'Si no le interesa', s: 'Entiendo, muchas gracias por su tiempo. Que tenga un buen día. → Marca «No interesado».' },
  ];
}

export function showPhone(digits) {
  const d = String(digits || '');
  if (/^519\d{8}$/.test(d)) return `${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8)}`;
  return d.startsWith('51') ? d.slice(2) : d;
}
