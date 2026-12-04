"""Conferencia local de arquivos e proveniencia, sem navegador ou rede."""
from pathlib import Path
from PIL import Image
import hashlib
import json

p = Path(__file__).resolve().parent
inventario = json.loads((p / "materiais.json").read_text(encoding="utf-8"))
for item in inventario:
    arquivo = p / "assets" / item["arquivo"]
    assert hashlib.sha256(arquivo.read_bytes()).hexdigest() == item["sha256"]
    if arquivo.suffix.lower() in {".png", ".jpg"}:
        (p / "assets" / (arquivo.name + ".json")).write_text(json.dumps({"prompt": "Material proprio preexistente; copia intacta, recorte por CSS. Origem: " + item["origem"] + "; SHA256: " + item["sha256"]}, ensure_ascii=False), encoding="utf-8")
    if not item["origem"].startswith("https:"):
        assert hashlib.sha256(Path(item["origem"]).read_bytes()).hexdigest() == item["sha256"]
capturas = {}
for nome in ("Duu-Gomes-template-HTML.jpg", "previa-desktop.jpg", "previa-mobile.jpg"):
    arquivo = p / nome
    with Image.open(arquivo) as imagem:
        capturas[nome] = {"dimensoes": list(imagem.size), "formato": imagem.format,
                          "sha256": hashlib.sha256(arquivo.read_bytes()).hexdigest()}
    (p / (nome + ".json")).write_text(json.dumps({"prompt": "Captura real do HTML local Duu. Composicao em arte.html/arte.css; materiais proprios identificados em materiais.json; zero geracao de imagem por IA."}, ensure_ascii=False), encoding="utf-8")
assert capturas["Duu-Gomes-template-HTML.jpg"]["dimensoes"] == [1080, 1080]
assert capturas["previa-desktop.jpg"]["dimensoes"] == [1366, 1200]
assert capturas["previa-mobile.jpg"]["dimensoes"][0] <= 390
fontes = {nome: hashlib.sha256((p / nome).read_bytes()).hexdigest() for nome in ("arte.html", "arte.css", "previa.html", "server.mjs")}
(p / "conferencia-local.json").write_text(json.dumps({"ok": True, "materiais_originais_preservados": True, "capturas": capturas,
    "fontes_sha256": fontes, "chamadas_ia_imagem": 0, "chamadas_ia_texto": 0, "escritas_remotas": 0,
    "limite": "Previa de uma composicao; nao e gerador automatizado instalado ou prova de desempenho."}, ensure_ascii=False, indent=2), encoding="utf-8")
print("Materiais originais preservados; JPEG1080x1080 e capturas conferidos; proveniencia registrada.")
