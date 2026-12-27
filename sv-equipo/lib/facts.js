// Ficha del negocio que se ve antes de llamar. Solo muestra datos guardados: lo que no se sabe se dice, no se inventa.

// Quién contesta un número. Solo se guarda cuando alguien del equipo lo confirma en una llamada.
export const WHO = { owner: 'Dueño', manager: 'Encargado', reception: 'Recepción o caja' };

// Las listas de Google Maps traen la nota en el origen: «Google Maps 21/12 (4,8★, 120 reseñas)».
function fromSource(source) {
  const m = /\((\d(?:[.,]\d)?)\s*★,\s*(\d+)\s*reseñas?\)/i.exec(source || '');
  return m ? { rating: Number(m[1].replace(',', '.')), reviews: Number(m[2]) } : {};
}

export function factsOf(p) {
  const src = fromSource(p.source);
  const rating = p.rating != null ? Number(p.rating) : src.rating ?? null;
  const reviews = p.reviews ?? src.reviews ?? null;
  const place = [p.name, p.address || p.district, p.address ? null : 'Perú'].filter(Boolean).join(', ');
  return {
    category: p.category || null,
    district: p.district || null,
    address: p.address || null,
    topZone: p.zone_rank >= 3,
    maps: p.maps_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`,
    mapsExact: !!p.maps_url,
    web: p.web || null,
    rating, reviews,
    since: p.since_year ?? null,
  };
}

// Guarda en el teléfono marcado quién contestó. Devuelve null si ese número no es del prospecto.
export function markWho(phones, tel, who, name, day) {
  if (!phones.some((x) => x.tel === tel)) return null;
  return phones.map((x) => (x.tel === tel ? { ...x, who, who_name: name || (x.who === who ? x.who_name : null) || null, who_day: day } : x));
}

// Primero el número confirmado del dueño, luego el del encargado; el resto conserva su orden.
export function sortPhones(phones) {
  const rank = (x) => (x.who === 'owner' ? 0 : x.who === 'manager' ? 1 : 2);
  return [...(phones || [])].sort((a, b) => rank(a) - rank(b));
}
