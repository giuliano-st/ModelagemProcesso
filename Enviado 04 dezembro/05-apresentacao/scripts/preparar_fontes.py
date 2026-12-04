"""Read the native Bizagi export and prepare verified slide inputs."""
import hashlib
import json
import runpy
import shutil
from pathlib import Path
from PIL import Image
from pypdf import PdfReader

out = Path(__file__).resolve().parents[1]
root = out.parent
stage = root / "03-simulacoes"
fig = out / "figuras"
fig.mkdir(exist_ok=True)
runpy.run_path(str(root / "04-relatorio/scripts/validar_relatorio.py"))
an = runpy.run_path(str(stage / "scripts/analisar.py"))
rows, activity = an["consolidate"](*an["read_source"]())
stats, delta, weights = an["describe"](rows)
metrics = {s: {r["indicador"]: r["media"] for r in stats if r["cenario"] == s} for s in ["Normal", "Pico", "Otimizada"]}
cmp = {r["indicador"]: [r["diferenca"], r["variacao_relativa_pct"]] for r in delta if (r["origem"], r["destino"]) == ("Pico", "Otimizada")}
report = " ".join(p.extract_text() for p in PdfReader(next((root / "04-relatorio").glob("*.pdf"))).pages)
for key in ("iniciadas", "concluidas", "entregues", "em_andamento", "aguardando_cozinha_no_corte", "ciclo_medio_min", "espera_media_preparar_min", "atendente_pct", "chapista_pct", "entregador_pct"):
    for v in metrics.values():
        assert f"{v[key]:.2f}".replace(".", ",") in report, (key, v[key])
for key in ("entregues", "ciclo_medio_min"):
    assert f"{abs(cmp[key][1]):.2f}".replace(".", ",")+"%" in report
assets = {
    "BPMN_revisado.png": root / "02-modelagem/Xis_Comeu_Morreu_Modelagem_Revisada.png",
    "Comparacao_AS_IS_TO_BE.png": root / "04-relatorio/Comparacao_AS_IS_TO_BE.png",
    "Configuracao_pico.jpg": stage / "evidencias/04-pico-propriedades.jpg",
    "Conclusao_motor.jpg": stage / "evidencias/11-conclusao-motor.jpg",
    "Selecao_cenarios.jpg": stage / "evidencias/07-selecao-rodada-definitiva.jpg",
}
for name, path in assets.items():
    shutil.copyfile(path, fig / name)
with Image.open(fig / "BPMN_revisado.png") as im:
    assert im.size == (3280, 2398)
    im.crop((121, 155, 1760, 1010)).save(fig / "BPMN_recorte_pagamento.png")
    im.crop((1330, 965, 2780, 1750)).save(fig / "BPMN_recorte_aceite_cozinha.png")
    im.crop((2770, 1810, 3240, 2090)).save(fig / "BPMN_recorte_entrega.png")
    im.crop((2780, 170, 3280, 550)).save(fig / "BPMN_recorte_recebimento.png")
data = {"medias": metrics, "comparacoes": cmp, "totais": weights, "descritivas": stats}
(out / "scripts/dados_verificados.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf8")
sources = [p for d in ("01-auditoria","02-modelagem","03-simulacoes","04-relatorio") for p in (root/d).rglob("*") if p.is_file() and not p.name.startswith("~$")]
sources += [next(root.glob("*.pdf")), root / "Trabalho_Final_Modelagem_Xis.bpm"]
fingerprints = {p.relative_to(root).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(sources)}
target = out / "scripts/hashes_fontes.json"
if target.is_file():
    assert json.loads(target.read_text(encoding="utf8")) == fingerprints
else:
    target.write_text(json.dumps(fingerprints, ensure_ascii=False, indent=2), encoding="utf8")
print(f"Fontes preservadas: {len(fingerprints)}. Replicações: {len(rows)}.")
