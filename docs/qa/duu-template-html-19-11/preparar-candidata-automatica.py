"""Snapshot isolado do codigo atual; sem Git write, segredos ou publicacao."""
from pathlib import Path
import subprocess
import shutil
import hashlib
import json

origem = Path("C:/Users/victo/v2g-deploy/webapp")
destino = origem.parent / "webapp-modelo-html-qa"
if destino.exists():
    raise SystemExit("Candidata ja existe; nao sobrescrever.")
nomes = subprocess.check_output(["git", "ls-files", "-z"], cwd=origem).decode().split("\0")
destino.mkdir()
base = {}
for nome in nomes:
    if not nome or any(parte.startswith(".env") for parte in Path(nome).parts):
        continue
    arquivo = origem / nome
    if not arquivo.is_file():
        continue
    alvo = destino / nome
    alvo.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(arquivo, alvo)
    base[nome] = hashlib.sha256(arquivo.read_bytes()).hexdigest()
(destino / "base-modelo-html-qa.json").write_text(json.dumps(base, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Candidata isolada preparada: {len(base)} arquivos; nenhum env copiado.")
