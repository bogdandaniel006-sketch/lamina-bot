"""Narra un guion con ElevenLabs y guarda el audio y el tiempo de cada palabra.
Uso: python voz/narrar.py voz/guiones/<nombre>.json SALIDA_DIR
El guion tiene: {"voz": "<voice_id>", "modelo": "...", "frases": ["...", "..."]}.
Salida: <nombre>.mp3 y <nombre>.tiempos.json con, por frase, desde/hasta y las palabras con sus tiempos."""
import base64, json, os, sys, urllib.request
from pathlib import Path

API = "https://api.elevenlabs.io/v1"
VOZ_LUCA = "tPj27q4aRdkqwcZ2tKGY"


def main(guion_path, salida):
    g = json.loads(Path(guion_path).read_text())
    nombre = Path(guion_path).stem
    frases = g["frases"]
    texto = " ".join(frases)
    cuerpo = {"text": texto, "model_id": g.get("modelo", "eleven_multilingual_v2"),
              "voice_settings": {"stability": g.get("estabilidad", 0.45), "similarity_boost": 0.8, "style": g.get("estilo", 0.35),
                                 "use_speaker_boost": True, "speed": g.get("velocidad", 1.05)}}
    req = urllib.request.Request(f"{API}/text-to-speech/{g.get('voz', VOZ_LUCA)}/with-timestamps", method="POST",
                                 data=json.dumps(cuerpo).encode(),
                                 headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            res = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs: {e.code} {e.read().decode()[:400]}")
    al = res["alignment"]
    chars, ini, fin = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    assert "".join(chars) == texto, "la alineación no coincide con el texto"

    # palabras con sus tiempos
    palabras, i = [], 0
    while i < len(chars):
        if chars[i] == " ":
            i += 1; continue
        j = i
        while j < len(chars) and chars[j] != " ":
            j += 1
        palabras.append({"p": "".join(chars[i:j]), "desde": round(ini[i], 3), "hasta": round(fin[j - 1], 3), "c": i})
        i = j
    # reparto por frases
    out, pos = [], 0
    for f in frases:
        a, b = pos, pos + len(f)
        ps = [p for p in palabras if a <= p["c"] < b]
        for p in ps:
            p.pop("c")
        out.append({"texto": f, "desde": ps[0]["desde"], "hasta": ps[-1]["hasta"], "palabras": ps})
        pos = b + 1
    Path(salida).mkdir(parents=True, exist_ok=True)
    (Path(salida) / f"{nombre}.mp3").write_bytes(base64.b64decode(res["audio_base64"]))
    dur = max(fin)
    (Path(salida) / f"{nombre}.tiempos.json").write_text(json.dumps({"duracion": round(dur, 3), "frases": out}, ensure_ascii=False, indent=1))
    print(f"{nombre}: {len(texto)} caracteres, {dur:.1f} s, {len(palabras)} palabras")
    for f in out:
        print(f"  {f['desde']:6.2f}-{f['hasta']:6.2f}  {f['texto']}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
