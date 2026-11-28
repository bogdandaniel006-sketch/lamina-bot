"""Comprueba un guion sin renderizar (solo librería estándar, no necesita skia).

Uso: python3 video/comprobar_guion.py video/historias/<archivo>.json
Lee el vocabulario directamente de video/motor/, así nunca se queda desfasado.
"""
import json
import re
import sys
from pathlib import Path

MOTOR = Path(__file__).parent / "motor"


def _conjunto(archivo, nombre):
    txt = (MOTOR / archivo).read_text(encoding="utf-8")
    m = re.search(rf"^{nombre}\s*=\s*[\{{\(](.*?)[\}}\)]\s*$", txt, re.S | re.M)
    return set(re.findall(r'"([^"]+)"', m.group(1))) if m else set()


def _claves_dict(archivo, nombre):
    txt = (MOTOR / archivo).read_text(encoding="utf-8")
    claves = set()
    for m in re.finditer(rf"{nombre}(?:\s*=\s*|\.update\()\{{(.*?)\}}", txt, re.S):
        claves |= set(re.findall(r'"([^"]+)"\s*:', m.group(1)))
    return claves


def main(ruta):
    g = json.loads(Path(ruta).read_text(encoding="utf-8"))
    fondos = _claves_dict("fondos.py", "FONDOS")
    objetos = _claves_dict("objetos.py", "OBJETOS")
    acc = _conjunto("escena.py", "ACCIONES_PERSONAJE") | _conjunto("escena.py", "ACCIONES_OBJETO") | _conjunto("escena.py", "EFECTOS")
    caras = _conjunto("personajes.py", "CARAS")
    errores, palabras = [], 0
    for k in ("titulo", "tipo", "descripcion_tiktok", "escenas"):
        if k not in g:
            errores.append(f"falta '{k}'")
    reparto = set(g.get("reparto", {}))
    for i, e in enumerate(g.get("escenas", []), 1):
        nar = e.get("narracion", "")
        palabras += len(nar.split())
        if e.get("fondo") not in fondos:
            errores.append(f"escena {i}: fondo '{e.get('fondo')}' no existe")
        ids, cuenta = set(), {}
        for o in e.get("objetos", []):
            t = o.get("tipo")
            if t not in objetos:
                errores.append(f"escena {i}: objeto '{t}' no existe")
            ids.add(o.get("id") or f"{t}{cuenta.get(t, 0)}")
            cuenta[t] = cuenta.get(t, 0) + 1
            for eje in ("x", "y"):
                v = o.get(eje, 0.5)
                if not 0.05 <= v <= 0.95:
                    errores.append(f"escena {i}: objeto '{t}' con {eje}={v} (puede salirse)")
        for a in e.get("actores", []):
            ids.add(a.get("id"))
            if a.get("id") not in reparto:
                errores.append(f"escena {i}: actor '{a.get('id')}' no está en 'reparto'")
            if "cara" in a and a["cara"] not in caras:
                errores.append(f"escena {i}: cara '{a['cara']}' no existe")
        evs = e.get("eventos", [])
        if not evs:
            errores.append(f"escena {i}: sin eventos")
        limpio = re.sub(r"[^\wáéíóúüñ ]", " ", nar.lower()).split()
        for ev in evs:
            if ev.get("hace") not in acc:
                errores.append(f"escena {i}: acción '{ev.get('hace')}' no existe")
            if ev.get("quien") and ev["quien"] not in ids:
                errores.append(f"escena {i}: 'quien'='{ev['quien']}' no está en la escena")
            p = ev.get("palabra")
            if p and p.lower() not in limpio:
                errores.append(f"escena {i}: la palabra '{p}' no aparece en la narración")
            if ev.get("hace") == "cara" and ev.get("cara") not in caras:
                errores.append(f"escena {i}: cara '{ev.get('cara')}' no existe")
    n = len(g.get("escenas", []))
    if not 6 <= n <= 10:
        errores.append(f"{n} escenas (deberían ser 6-10)")
    if not 90 <= palabras <= 140:
        errores.append(f"{palabras} palabras de narración (deberían ser 90-140)")
    print(f"{n} escenas, {palabras} palabras")
    print("\n".join("✗ " + x for x in errores) if errores else "✓ Guion correcto")
    return 1 if errores else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
