"""Copia materiais proprios e fontes; nao gera nem edita imagens."""
from pathlib import Path
import hashlib
import json
import shutil
import urllib.request

raiz = Path(__file__).resolve().parent
assets = raiz / "assets"
assets.mkdir(exist_ok=True)
origem = Path("C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/duu-imagem-openai-jev-19-11/materiais")
fontes = [
    (origem / "produto-referencia.jpg", "produto-referencia.jpg", "0c0d48fdc3e3515f730226b6988d8b363ac854423bbb4c6bbb1c53a3ef24901c"),
    (origem / "logo.png", "logo.png", "7df54a27d262554ed72038048c9bb33b097e3ee803dbdfa5be4345684d3b994b"),
    (Path("C:/Users/victo/v2g-deploy/lp/assets/fontes/archivo-var-latin.woff2"), "archivo.woff2", None),
]
inventario = []
for arquivo, nome, esperado in fontes:
    digest = hashlib.sha256(arquivo.read_bytes()).hexdigest()
    if esperado:
        assert digest == esperado
    shutil.copyfile(arquivo, assets / nome)
    inventario.append({"arquivo": nome, "origem": str(arquivo), "sha256": digest, "tratamento": "copia intacta; recorte somente CSS"})
for nome, url in [
    ("oswald.ttf", "https://raw.githubusercontent.com/google/fonts/main/ofl/oswald/Oswald%5Bwght%5D.ttf"),
    ("OFL-Oswald.txt", "https://raw.githubusercontent.com/google/fonts/main/ofl/oswald/OFL.txt"),
]:
    alvo = assets / nome
    if not alvo.exists():
        urllib.request.urlretrieve(url, alvo)
    inventario.append({"arquivo": nome, "origem": url, "sha256": hashlib.sha256(alvo.read_bytes()).hexdigest()})
(raiz / "materiais.json").write_text(json.dumps(inventario, ensure_ascii=False, indent=2), encoding="utf-8")
print("Dois materiais proprios conferidos e copiados; fontes locais; nenhuma geracao paga.")
