"""Independently check source tables, scenario deltas and the final Word PDF."""
import csv
import io
import re
import tempfile
from hashlib import sha256
from math import isclose
from pathlib import Path
from runpy import run_path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

from docx import Document
from PIL import Image, ImageChops
from pypdf import PdfReader

OUT = Path(__file__).resolve().parents[1]
ROOT = OUT.parent
STAGE = ROOT / "03-simulacoes"
run_path(str(STAGE / "scripts/verificar.py"))

analysis = run_path(str(STAGE / "scripts/analisar.py"))
rows, activity = analysis["consolidate"](*analysis["read_source"]())
stats, delta, weights = analysis["describe"](rows)
for name, expected in (
    ("resultados_por_replicacao", rows), ("atividades_por_replicacao", activity),
    ("estatisticas_descritivas", stats), ("comparacao_cenarios", delta),
    ("proporcoes_ponderadas", weights),
):
    path = STAGE / "dados-consolidados" / (name + ".csv")
    with path.open(encoding="utf-8-sig", newline="") as handle:
        actual = list(csv.DictReader(handle, delimiter=";"))
    assert len(actual) == len(expected), path
    for a, b in zip(actual, expected):
        assert a.keys() == b.keys()
        for field, val in b.items():
            if isinstance(val, (int, float)):
                assert isclose(float(a[field].replace(",", ".")), val, rel_tol=1e-12, abs_tol=1e-12), (path, field)
            else:
                assert a[field] == ("" if val is None else val), (path, field)

def read_diagram(path):
    with ZipFile(path) as outer:
        diagram = next(n for n in outer.namelist() if n.endswith(".diag"))
        with ZipFile(io.BytesIO(outer.read(diagram))) as inner:
            return {n: inner.read(n) for n in inner.namelist()}

before = read_diagram(ROOT / "02-modelagem/Xis_Comeu_Morreu_Modelagem_Revisada.bpm")
after = read_diagram(STAGE / "Xis_Comeu_Morreu_Simulacao_Definitiva.bpm")
assert before == after
bpsim = ET.fromstring(after["BPSimData.xml"])
assert bpsim.attrib["simulationLevel"] == "LevelThree"
def flatten(element, path=()):
    tag = element.tag.split("}")[-1]
    path = (*path, tag, element.get("elementRef", ""))
    result = {(path, k): v for k, v in element.attrib.items() if k != "elementRef"}
    for child in element:
        result.update(flatten(child, path))
    return result

configs = []
for scenario, interval in zip(bpsim, ("10", "6", "6"), strict=True):
    params = scenario.find("{*}ScenarioParameters")
    assert params.attrib["replication"] == "30" and params.attrib["seed"] == "7"
    assert params.attrib["baseTimeUnit"] == "min"
    assert params.find(".//{*}DurationParameter").get("value") == "PT4H"
    assert scenario.find(".//{*}InterTriggerTimer/{*}NumericParameter").get("value") == interval
    assert scenario.find(".//{*}TriggerCount/{*}NumericParameter").get("value") == "200"
    assert len(scenario.findall(".//{*}ProcessingTime")) == 16
    assert len(scenario.findall(".//{*}Selection")) == 9
    assert sorted(n.get("value") for n in scenario.findall(".//{*}Probability/{*}FloatingParameter")) == ["0.05", "0.1", "0.9", "0.95"]
    scenario.attrib.clear()
    configs.append(flatten(scenario))
for i, name in enumerate(("InterTriggerTimer", "Quantity")):
    first, second = configs[i:i+2]
    assert first.keys() == second.keys()
    changes = [k for k in first if first[k] != second[k]]
    assert len(changes) == 1 and name in changes[0][0], changes
    if name == "Quantity":
        assert (first[changes[0]], second[changes[0]]) == ("1", "2")
        assert "Chapista" in changes[0][0], changes

charts = run_path(str(STAGE / "scripts/gerar_graficos.py"))
chart_main = charts["main"]
chart_globals = chart_main.__globals__
saved_read_csv = {name: charts["read_csv"](name) for name in ("resultados_por_replicacao.csv", "atividades_por_replicacao.csv")}
with tempfile.TemporaryDirectory() as directory:
    temp = Path(directory)
    (temp / "graficos").mkdir()
    chart_globals["ROOT"] = temp
    chart_globals["read_csv"] = saved_read_csv.__getitem__
    chart_main()
    for p in (STAGE / "graficos").glob("*.png"):
        with Image.open(p) as baseline, Image.open(temp / "graficos" / p.name) as regenerated:
            assert ImageChops.difference(baseline, regenerated).getbbox() is None, p

docx = OUT / "Relatorio_Modelagem_Processos_Xis.docx"
doc = Document(docx)
assets = {
    "BPMN.png": ROOT / "02-modelagem/Xis_Comeu_Morreu_Modelagem_Revisada.png",
    "Volume_e_conclusao.png": STAGE / "graficos/01-volume-e-conclusao.png",
    "Fila_e_saldo_no_corte.png": STAGE / "graficos/05-fila-e-saldo-no-corte.png",
    "Configuracao_pico.jpg": STAGE / "evidencias/04-pico-propriedades.jpg",
    "Conclusao_motor.jpg": STAGE / "evidencias/11-conclusao-motor.jpg",
    "Comparacao_AS_IS_TO_BE.png": OUT / "Comparacao_AS_IS_TO_BE.png",
}
digest = lambda p: sha256(p.read_bytes()).hexdigest()
for name, source in assets.items():
    assert digest(OUT / "figuras" / name) == digest(source)
with ZipFile(docx) as z:
    actual = {sha256(z.read(n)).hexdigest() for n in z.namelist() if n.startswith("word/media/")}
    assert actual == {digest(p) for p in assets.values()}

def normalize(text):
    return re.sub(r"\s+", "", text.replace("\u00ad", "")).replace("’", "'")

pdf = PdfReader(str(docx.with_suffix(".pdf")))
assert len(pdf.pages) == 8
texts = [page.extract_text() for page in pdf.pages]
for page_no, (page, t) in enumerate(zip(pdf.pages, texts), 1):
    assert page.extract_text(extraction_mode="layout").strip().splitlines()[-1].strip() == str(page_no), page_no
    assert (page.mediabox.width > page.mediabox.height) == (page_no == 2)
    assert len(t.strip()) > 75
joined = normalize(" ".join(texts))
for paragraph in doc.paragraphs:
    assert normalize(paragraph.text) in joined, paragraph.text[:100]
    assert "—" not in paragraph.text
for table in doc.tables:
    for row in table.rows:
        for cell in row.cells:
            assert normalize(cell.text) in joined, cell.text
assert set(pdf.get_fields() or {}) == set()
assert len([a for page in pdf.pages for a in page.get("/Annots", []) if a.get_object().get("/Subtype") == "/Link"]) >= 2
print("90 réplicas e 1.440 linhas de atividade, cinco CSVs, cinco gráficos, cenários e oito páginas conferidos.")
for entry in delta:
    if (entry["origem"], entry["destino"]) == ("Pico", "Otimizada") and entry["indicador"] in (
        "entregues", "entregas_pct", "ciclo_medio_min", "em_andamento", "aguardando_cozinha_no_corte",
        "espera_media_preparar_min", "chapista_pct", "entregador_pct"):
        print(entry["indicador"], f'{entry["diferenca"]:.12f}', f'{entry["variacao_relativa_pct"]:.12f}%')
