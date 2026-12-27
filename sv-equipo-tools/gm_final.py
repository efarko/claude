# Uso: python3 gm_final.py auditado.json salida.json DD/MM
# Deja solo los que tienen un fallo comprobado, ordena por interés y arma el mensaje de WhatsApp con sus reseñas de Google.
import json, sys, os, re
GEN = set("""barberia barbería barber barbershop shop barberos peluqueria peluquería salon salón studio dentista dentistas implantes implante dentales dental clinica clínica consultorio odontologico odontológico odontologia odontología centro
casa casas reposo geriatrico geriátrico residencia hogar asilo carillas ortodoncia protesis prótesis endodoncia brackets blanqueamiento urgencias especialistas especializada especializado
podologia podología masajes terapia terapias fisica física fisioterapia psicologo psicólogo psicologa psicóloga veterinaria en y de la el los las del
miraflores surco santiago san isidro borja molina barranco lince jesus jesús maria maría pueblo libre magdalena miguel surquillo lima peru perú""".split())
def _generico(t): return all(w.lower().strip('.,"“”-') in GEN for w in t.split())
def corto(n):
    """Nombre para el saludo: sin la cola de palabras clave, sedes ni paréntesis que algunos ponen en Google Maps."""
    t = re.sub(r'\s*\(.*?\)\s*', ' ', n).strip()
    # comillas: «PODOLOGIA “PARDO”» -> PODOLOGIA PARDO; «PODOVITAL "podología y masajes…"» -> PODOVITAL
    m = re.match(r'^(.*?)\s*["“]([^"”]*)["”]?.*$', t)
    if m:  # entre comillas: se queda si lo de antes es genérico o si es corto (PODOLOGIA “PARDO”)
        antes, dentro = m.group(1).strip(), m.group(2).strip()
        t = (antes + ' ' + dentro).strip() if (not antes or _generico(antes) or len(dentro.split()) < 3) else antes
    partes = [re.sub(r'^mejor\s+|\s+sede\b.*$', '', p, flags=re.I).strip() for p in re.split(r'\s(?:\|\||[-|–])\s|:\s|(?<!\bDr)(?<!\bDra)(?<!\bSr)(?<!\bSra)\.\s', t)]
    partes = [p for p in partes if p]
    propias = [p for p in partes if not _generico(p)]
    if not propias: return t if len(t) <= 40 or not partes else partes[0]
    return propias[0]
def dominio(w): return re.sub(r'^https?://(www\.)?', '', w or '').split('/')[0].lower()
src, dst, fecha = sys.argv[1:]
d = json.load(open(src))
ORDEN = ['barbería', 'casas de reposo', 'clínica dental', 'fisioterapia', 'podología', 'terapia de lenguaje', 'psicología', 'veterinaria', 'centro de estética', 'salud']
# Mensaje «número + plazo» (Franco, 21/12/2026): primero lo que hacemos por su rubro, luego su fallo, y plazos que dependen
# solo de nosotros (muestra en 48 h, web lista en 2 o 3 días según el pedido). Nunca prometer una cantidad de citas o clientes.
RUBRO = {'barbería': ('barberías', 'reciban más reservas'), 'casas de reposo': ('casas de reposo', 'reciban más consultas de familias'), 'clínica dental': ('clínicas dentales', 'consigan más citas'),
         'fisioterapia': ('centros de fisioterapia', 'consigan más citas'), 'podología': ('centros de podología', 'consigan más citas'),
         'terapia de lenguaje': ('centros de terapia de lenguaje', 'consigan más citas'), 'psicología': ('consultorios de psicología', 'consigan más citas'),
         'veterinaria': ('veterinarias', 'consigan más citas'), 'centro de estética': ('centros de estética', 'consigan más citas'),
         'salud': ('consultorios de salud', 'consigan más citas')}
def msg_plazo(x, nom, r, quien):
    rubro, logro = RUBRO.get(x['category'], RUBRO['salud'])
    if not x['web']:
        fallo = "Todavía no tienen web propia, y quien los busca desde el celular suele irse con el siguiente resultado"
        oferta = "una muestra de su web"
    else:
        fallo = f"Revisé su web desde el celular: {x['problem']}, así que algunos {quien} se van sin escribirles"
        oferta = "una muestra de su web arreglada"
    return (f"Hola, buenas. Soy {{closer}}, de SV WebStudio. Hacemos que {rubro} de Lima {logro} por WhatsApp con una web pensada para el celular. "
            f"Vi {nom} en Google Maps ({r} de calificación, {x['reviews']} reseñas). {fallo}. "
            f"Les preparamos gratis {oferta} en 48 horas y, si les gusta, la dejamos lista en 2 o 3 días, según lo que necesiten. ¿Se la preparo?")
# Zonas que Franco quiere primero (26/12/2026). Mismas listas que sv-equipo/lib/zones.js.
ZONAS = [re.compile(r'miraflores|san isidro|barranco|san miguel', re.I), re.compile(r'san borja|surco|la molina|magdalena', re.I)]
def zona(x):
    if re.search('san juan de miraflores', x['district'] or '', re.I): return len(ZONAS)  # es otro distrito
    return next((i for i, z in enumerate(ZONAS) if z.search(x['district'] or '')), len(ZONAS))
rows = []
for x in d:
    if 'skip' in x or not x.get('problem'): continue
    if x['problem'].startswith('el pie de su web'): continue  # un año viejo solo no basta
    nom = corto(x['name']); quien = 'clientes' if x['category'] in ('veterinaria', 'barbería') else 'pacientes'
    r = f"{x['rating']:.1f}".replace('.', ',')
    if not x['web']:
        msg = (f"Hola, buenas. Soy {{closer}}, de SV WebStudio. Vi {nom} en Google Maps: tienen {r} de calificación con {x['reviews']} reseñas, muy bien. "
               "Pero quien los busca desde el celular no encuentra una página web propia con sus servicios y un botón directo a WhatsApp, y suele irse con el siguiente resultado. "
               "Les preparamos gratis una muestra de cómo se vería la suya, para que la vean en su celular, sin compromiso. ¿Se la envío por aquí?")
    else:
        msg = (f"Hola, buenas. Soy {{closer}}, de SV WebStudio. Vi {nom} en Google Maps: tienen {r} de calificación con {x['reviews']} reseñas. "
               f"Revisé su web desde el celular y vimos que {x['problem']}, así que algunos {quien} se pueden ir sin escribirles. "
               "Les preparamos gratis una muestra de cómo se vería su web arreglada, para que la vean en su celular, sin compromiso. ¿Se la envío por aquí?")
    phones = [{'label': 'Fijo', 'tel': x['fijo']}] if x.get('fijo') else []
    rows.append({'name': x['name'], 'priority': {'barbería': 8, 'casas de reposo': 6}.get(x['category'], 0), 'category': x['category'], 'district': x['district'], 'web': x['web'], 'problem': x['problem'], 'need': x['need'],
                 'wa': x['wa'], 'phones': phones, 'rating': x['rating'], 'reviews': x['reviews'], 'maps': x.get('maps') or '', 'address': x.get('address') or '', 'source': f"Google Maps {fecha} ({r}★, {x['reviews']} reseñas)", 'msg': msg[:600], '_plazo': msg_plazo(x, nom, r, quien)[:600],
                 '_score': (zona(x), 0 if not x['web'] else 1, ORDEN.index(x['category']) if x['category'] in ORDEN else 9, -x['reviews'])})
rows.sort(key=lambda r: r['_score'])
for i, r in enumerate(rows):
    r.pop('_score'); plazo = r.pop('_plazo')
    if r['category'] in ('barbería', 'casas de reposo'): r['msg'] = ''  # SV Equipo arma el suyo con el caso de Jhon Dezmen o de Sante
    elif i % 3 != 2: r['msg'] = plazo  # 2 de cada 3 con «número + plazo»; el resto con el mensaje de antes, para comparar respuestas
json.dump(rows, open(dst, 'w'), ensure_ascii=False, indent=1)
here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, 'exportados.txt'), 'a', encoding='utf-8') as f:
    for r in rows: f.write('\t'.join([r['name'], r['wa'], dominio(r['web']), r['category']]) + '\n')
print(len(rows), 'prospectos;', sum(1 for r in rows if not r['web']), 'sin web')
print('Barberías y casas de reposo salen con msg vacío a propósito: SV Equipo arma su mensaje con la página de Jhon Dezmen o de Sante. No les escribas uno.')
