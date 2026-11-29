"""Muestras de voz de ElevenLabs: busca voces de España en la biblioteca y genera la misma frase con cada una.
Uso: python voz/muestras.py SALIDA   (necesita ELEVENLABS_API_KEY)"""
import base64, json, os, sys, urllib.parse, urllib.request
from pathlib import Path

API = "https://api.elevenlabs.io/v1"
KEY = os.environ["ELEVENLABS_API_KEY"]
FRASE = "¿Sabías que hace más de 2.500 años alguien midió la Gran Pirámide sin subirse a ella?"
MODELO = os.getenv("MODELO", "eleven_multilingual_v2")
MAX = int(os.getenv("MAX_VOCES", "6"))


def pide(metodo, ruta, datos=None):
    req = urllib.request.Request(API + ruta, method=metodo, headers={"xi-api-key": KEY, "Content-Type": "application/json"},
                                 data=json.dumps(datos).encode() if datos is not None else None)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{e.code} {e.read().decode()[:300]}")


def main(salida):
    out = Path(salida); out.mkdir(parents=True, exist_ok=True)
    try:
        u = pide("GET", "/user/subscription")
        print(f"Plan: {u.get('tier')} · créditos usados {u.get('character_count')}/{u.get('character_limit')}")
    except Exception as e:
        print("No pude leer la suscripción:", e)

    candidatas = []
    for q in ({"language": "es", "gender": "male", "accent": "peninsular"}, {"language": "es", "gender": "male", "search": "españa"},
              {"language": "es", "gender": "male", "search": "spain"}, {"language": "es", "gender": "male"}):
        try:
            r = pide("GET", "/shared-voices?" + urllib.parse.urlencode({"page_size": 30, "sort": "trending", **q}))
        except Exception as e:
            print("Búsqueda", q, "falló:", e); continue
        for v in r.get("voices", []):
            texto = " ".join(str(v.get(k, "")) for k in ("accent", "description", "name", "descriptive")).lower()
            es_espana = any(w in texto for w in ("peninsular", "spain", "españa", "castil", "madrid", "spanish (spain)"))
            if v["voice_id"] not in [c["voice_id"] for c in candidatas] and (es_espana or q.get("accent") == "peninsular"):
                candidatas.append(v)
        print(f"Búsqueda {q}: {len(candidatas)} candidatas de España hasta ahora")
        if len(candidatas) >= MAX:
            break

    resumen = []
    for v in candidatas[:MAX]:
        nombre = v.get("name", v["voice_id"])
        print(f"→ {nombre} ({v.get('accent')}, {v.get('age')}, {v.get('use_case')}) id={v['voice_id']}")
        try:
            r = pide("POST", f"/text-to-speech/{v['voice_id']}/with-timestamps", {"text": FRASE, "model_id": MODELO})
        except Exception as e:
            print("   TTS directo falló:", e)
            try:
                pide("POST", f"/voices/add/{v['public_owner_id']}/{v['voice_id']}", {"new_name": nombre})
                r = pide("POST", f"/text-to-speech/{v['voice_id']}/with-timestamps", {"text": FRASE, "model_id": MODELO})
            except Exception as e2:
                print("   Tampoco añadiéndola:", e2); continue
        slug = "".join(c if c.isalnum() else "_" for c in nombre)[:40]
        (out / f"{len(resumen) + 1}_{slug}.mp3").write_bytes(base64.b64decode(r["audio_base64"]))
        resumen.append({"n": len(resumen) + 1, "nombre": nombre, "voice_id": v["voice_id"], "acento": v.get("accent"),
                        "edad": v.get("age"), "descripcion": (v.get("description") or "")[:200]})
    (out / "voces.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=2))
    print(f"{len(resumen)} muestras generadas")
    if not resumen:
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "voz/salida")
