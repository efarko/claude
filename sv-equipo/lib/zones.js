// Zonas que salen primero en WhatsApp y llamadas. Para cambiarlas: edita las listas y sube ZONES_VERSION.
export const ZONES_VERSION = 1;
export const TOP_ZONES = ['Miraflores', 'San Isidro', 'Barranco', 'San Miguel'];
export const NEXT_ZONES = ['San Borja', 'Surco', 'La Molina', 'Magdalena'];

const re = (list) => list.map((z) => z.toLowerCase()).join('|');

// 4 = zona top sin web · 3 = zona top con web · 2 = zona siguiente sin web · 1 = zona siguiente con web · 0 = resto.
export const ZONE_RANK_SQL = `(case
  when district ~* '${re(TOP_ZONES)}' then case when web is null then 4 else 3 end
  when district ~* '${re(NEXT_ZONES)}' then case when web is null then 2 else 1 end
  else 0 end)`;
