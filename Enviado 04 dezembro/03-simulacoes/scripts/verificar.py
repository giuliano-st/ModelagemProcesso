from pathlib import Path
from hashlib import sha256
from math import isclose
from csv import DictReader
from zipfile import ZipFile
from io import BytesIO
from urllib.parse import unquote
import re

from openpyxl import load_workbook
from PIL import Image

root=Path(__file__).resolve().parents[1]
names={
    root.parent/"Trabalho_Final_Modelagem_Xis.bpm":"a0523000c51d7abe3b971d61900e92707637165dce4b210ccd43af5797ac0883",
    root.parent/"02-modelagem"/"Xis_Comeu_Morreu_Modelagem_Revisada.bpm":"5fe81286b7af344d5d52ce929e8b6dec65889a00ddf3e73f056c79d5c4e294a9",
    root/"Xis_Comeu_Morreu_Simulacao_Definitiva.bpm":"5fe81286b7af344d5d52ce929e8b6dec65889a00ddf3e73f056c79d5c4e294a9",
    root/"resultados-originais"/"rodada-definitiva.xlsx":"e1b85cc51ccc6b224619bf1573cb3dba202afc1d344cbf70d602c2bf9ac685d9",
}
for file,expected in names.items():
    assert sha256(file.read_bytes()).hexdigest()==expected, file
model=root/"Xis_Comeu_Morreu_Simulacao_Definitiva.bpm"
with ZipFile(model) as z,ZipFile(BytesIO(z.read(next(n for n in z.namelist() if n.endswith(".diag"))))) as d:
    assert d.testzip() is None
    assert d.read("BPSimDataResult.xml")== (root/"resultados-originais"/"preexistente-etapa-02.xml").read_bytes()

base=root/"dados-consolidados"
def csv_rows(name):
    with (base/name).open(encoding="utf-8-sig",newline="") as f:
        return list(DictReader(f,delimiter=";"))

w=load_workbook(base/"resultados_consolidados.xlsx", read_only=True, data_only=True)
for sheet, csv in (("Replicações","resultados_por_replicacao.csv"),("Atividades","atividades_por_replicacao.csv"),
    ("Estatísticas","estatisticas_descritivas.csv"),("Comparações","comparacao_cenarios.csv"),("Proporções","proporcoes_ponderadas.csv")):
    expected=csv_rows(csv)
    rows=list(w[sheet].values)[6:]
    assert len(rows)==len(expected),(sheet,len(rows),len(expected))
    for actual,wanted in zip(rows,expected):
        for index,(key, val) in enumerate(wanted.items(),1):
            if not val:
                assert actual[index] is None,(key,actual[index])
            elif re.fullmatch(r"-?\d+(,\d+)?(e[+-]?\d+)?",val,re.I):
                assert isclose(actual[index],float(val.replace(",",".")),abs_tol=1e-12),(key,actual[index],val)
            elif key!="indicador":
                assert actual[index]==val,(key,actual[index],val)

stats={(r["cenario"],r["indicador"]):float(r["media"].replace(",",".")) for r in csv_rows("estatisticas_descritivas.csv")}
for i,key in enumerate(("iniciadas","concluidas","entregues","em_andamento","conclusao_pct","entregas_pct",
    "ciclo_medio_min","processamento_concluidas_min","espera_media_conferir_min","espera_media_preparar_min",
    "aguardando_cozinha_no_corte","atendente_pct","chapista_pct","entregador_pct"),7):
    for j,scenario in enumerate(("Normal","Pico","Otimizada"),3):
        assert isclose(w["Resumo"].cell(i,j).value,stats[scenario,key],abs_tol=1e-12)
w.close()
for p in [*root.glob("graficos/*.png"),*root.glob("evidencias/*.jpg")]:
    with Image.open(p) as im:
        if p.suffix==".png":
            assert im.size==(1820,1020)
        im.verify()
for p in root.glob("*.md"):
    for link in re.findall(r"\]\(([^)]+)\)",p.read_text(encoding="utf8")):
        assert link.startswith("https://") or (root/unquote(link)).exists(),(p,link)
print("Integridade dos modelos e XLSX nativo, planilha consolidada, imagens e links verificados.")
