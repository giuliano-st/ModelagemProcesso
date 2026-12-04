from pathlib import Path
from shutil import copyfile
from hashlib import sha256
import json
import runpy
from PIL import Image
from zipfile import ZipFile
from io import BytesIO
from xml.etree import ElementTree as ET
from collections import Counter

HERE=Path(__file__).resolve().parent
OUT=HERE.parent
ROOT=OUT.parent
FIG=OUT/"figuras-didatica"
hashes=HERE/"sha256_fontes.json"
if not hashes.exists():
    known=json.loads((OUT/"scripts/hashes_fontes.json").read_text(encoding="utf8"))
    for p in OUT.rglob("*"):
        if p.is_file() and not any("didatica" in x.lower() for x in p.relative_to(OUT).parts) and not p.name.startswith("~$"):
            known[p.relative_to(ROOT).as_posix()]=sha256(p.read_bytes()).hexdigest()
    hashes.write_text(json.dumps(known,ensure_ascii=False,indent=2),encoding="utf8")
known=json.loads(hashes.read_text(encoding="utf8"))
for p,digest in known.items():
    assert sha256((ROOT/p).read_bytes()).hexdigest()==digest,p
runpy.run_path(str(ROOT/"04-relatorio/scripts/validar_relatorio.py"))
runpy.run_path(str(OUT/"scripts/verificar_revisao.py"),run_name="__main__")
a=runpy.run_path(str(ROOT/"03-simulacoes/scripts/analisar.py"))
rows,details=a["consolidate"](*a["read_source"]())
stats,comp,weights=a["describe"](rows)
d={s:{r["indicador"]:r["media"] for r in stats if r["cenario"]==s} for s in ("Normal","Pico","Otimizada")}
def changes(start,end):
    return {r["indicador"]:[r["diferenca"],r["variacao_relativa_pct"]] for r in comp if r["origem"]==start and r["destino"]==end}
proof=next(r for r in details if r["cenario"]=="Pico" and r["replicacao"]==30 and r["atividade"]=="Preparar pedido")
(HERE/"dados.json").write_text(json.dumps(dict(medias=d,comparacoes=changes("Pico","Otimizada"),normal_pico=changes("Normal","Pico"),exemplo_preparo=proof),ensure_ascii=False,indent=2),encoding="utf8")
for filename in ("bpmn-amplo.png","bpmn-original.png","bpmn-pagamento.png","bpmn-recusa.png","bpmn-entrega.png","bpmn-recebimento.png","configuracao-ampliada.png","processo-xlsx.jpg","recursos-bizagi.jpg"):
    copyfile(OUT/"figuras-revisadas"/filename,FIG/filename)
with Image.open(FIG/"bpmn-original.png") as im:
    for name,box in {"aceite.png":(1320,950,2405,1440),"cozinha.png":(1640,1360,2800,1742)}.items():
        im.crop(box).save(FIG/name)
with ZipFile(ROOT/"02-modelagem/Xis_Comeu_Morreu_Modelagem_Revisada.bpm") as z:
    with ZipFile(BytesIO(z.read(next(n for n in z.namelist() if n.endswith(".diag"))))) as dgm:
        info=Counter(e.tag.split("}")[-1] for e in ET.fromstring(dgm.read("Diagram.xml")).iter())
        print("Estrutura do BPM:",info.most_common(25))
print(len(known),"arquivos de referência preservados.")
