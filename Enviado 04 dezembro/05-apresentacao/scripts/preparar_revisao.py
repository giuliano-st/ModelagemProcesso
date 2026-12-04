"""Prepare revised figures and data without rewriting the prior delivery."""
import hashlib
import json
import runpy
import shutil
from pathlib import Path
from PIL import Image
from pypdf import PdfReader

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
ROOT = OUT.parent
FIG = OUT / "figuras-revisadas"
STAGE = ROOT / "03-simulacoes"
FIG.mkdir(exist_ok=True)
(OUT/"renderizacao-revisada").mkdir(exist_ok=True)
runpy.run_path(str(ROOT/"04-relatorio/scripts/validar_relatorio.py"))
prev = json.loads((OUT/"backup-versao-anterior/SHA256_VERSAO_ANTERIOR.json").read_text(encoding="utf8"))
sources = json.loads((HERE/"hashes_fontes.json").read_text(encoding="utf8"))
for base, mapping in [(OUT,prev),(ROOT,sources)]:
    for file, expected in mapping.items():
        assert hashlib.sha256((base/file).read_bytes()).hexdigest()==expected,file
old = OUT/"Apresentacao_Modelagem_Processos_Xis.pdf"
old_cover = PdfReader(old).pages[0].extract_text()
print("Capa do PDF recebido:", "Gustavo Anibele" in old_cover, "Giuliano Trevisan" in old_cover)
an = runpy.run_path(str(STAGE/"scripts/analisar.py"))
rows, detail = an["consolidate"](*an["read_source"]())
stats, comparisons, _ = an["describe"](rows)
assert len(rows)==90
means = {s:{r["indicador"]:r["media"] for r in stats if r["cenario"]==s} for s in ("Normal","Pico","Otimizada")}
comp = {(a,b): {r["indicador"]: [r["diferenca"],r["variacao_relativa_pct"]] for r in comparisons if r["origem"]==a and r["destino"]==b} for a,b in [("Normal","Pico"),("Pico","Otimizada")]}
metrics = [r for r in detail if r["cenario"]=="Pico" and r["replicacao"]==30 and r["atividade"]=="Preparar pedido"]
assert len(metrics)==1
theory = [[.95*.90*60/interval,units*60/10.5] for interval,units in [(10,1),(6,1),(6,2)]]
data = {"medias":means,"comparacoes":comp["Pico","Otimizada"],"normal_pico":comp["Normal","Pico"],"teoria":theory,"exemplo_preparo":metrics[0]}
(HERE/"dados_revisados.json").write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding="utf8")

native = ROOT/"02-modelagem/Xis_Comeu_Morreu_Modelagem_Revisada.png"
for name,source in {
    "bpmn-original.png":native,
    "configuracao.jpg":STAGE/"evidencias/04-pico-propriedades.jpg",
    "processo-xlsx.jpg":STAGE/"evidencias/14-processo-no-xlsx-nativo.jpg",
    "recursos-bizagi.jpg":STAGE/"evidencias/12-resultados-recursos.jpg",
    "conclusao-bizagi.jpg":STAGE/"evidencias/11-conclusao-motor.jpg",
}.items():
    shutil.copyfile(source,FIG/name)

with Image.open(native) as im:
    assert im.size==(3280,2398)
    crops = {
        "bpmn-amplo.png": (0,0,3280,2260),
        "bpmn-pagamento.png": (120,135,1765,988),
        "bpmn-aceite-cozinha.png": (1340,945,2784,1742),
        "bpmn-recusa.png": (2090,200,2560,460),
        "bpmn-entrega.png": (2780,1850,3220,2075),
        "bpmn-recebimento.png": (2780,160,3280,550),
    }
    for name, box in crops.items():
        im.crop(box).save(FIG/name)

with Image.open(FIG/"configuracao.jpg") as im:
    im.crop((198,35,514,382)).save(FIG/"configuracao-ampliada.png")
print("90 replicações, parâmetros e",len(prev)+len(sources),"arquivos anteriores verificados.")
