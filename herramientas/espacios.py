"""Pone espacios que no se parten (U+00A0) en horas, porcentajes y cantidades,
para que en el celular no queden "m." o "%" solos en otra línea.
Uso: python3 herramientas/espacios.py index.html [en.html ...]"""
import re, sys
NB = ' '
REGLAS = [
    (r'(\d{1,2}:\d{2}) ([ap])\. m\.', lambda m: f'{m[1]}{NB}{m[2]}.{NB}m.'),   # 7:00 a. m.
    (r'(\d{1,2}:\d{2}) m\.', lambda m: f'{m[1]}{NB}m.'),                      # 12:00 m.
    (r'(\d{1,2}:\d{2}) ([ap]\.m\.)', lambda m: f'{m[1]}{NB}{m[2]}'),          # 7:00 a.m.
    (r'(\d) %', lambda m: f'{m[1]}{NB}%'),                                    # 50 %
    (r'(\d) (noches?|huéspedes|personas|minutos|días|meses|horas|nights?|guests|people|minutes|days|months|hours)\b',
     lambda m: f'{m[1]}{NB}{m[2]}'),
    (r'(\d) (km|h|min)\b', lambda m: f'{m[1]}{NB}{m[2]}'),                    # 115 km, 2 h 30 min
    (r'\b(de|al|a|to|from|until) (\d{1,2}:\d{2})', lambda m: f'{m[1]}{NB}{m[2]}'),
]
def aplicar(s):
    for p, f in REGLAS:
        s = re.sub(p, f, s)
    return s
if __name__ == '__main__':
    for ruta in sys.argv[1:]:
        t = open(ruta, encoding='utf-8').read(); n = aplicar(t)
        open(ruta, 'w', encoding='utf-8').write(n)
        print(ruta, n.count(NB) - t.count(NB), 'espacios fijos nuevos')
