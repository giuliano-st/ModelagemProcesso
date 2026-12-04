"""Validate the revised PPTX, native PowerPoint PDF, figures, and preserved sources."""
from decimal import Decimal, ROUND_HALF_UP
from hashlib import sha256
from io import BytesIO
from json import loads
from math import isclose
from pathlib import Path
import re
import sys
from xml.etree import ElementTree as ET
from zipfile import ZipFile, ZIP_DEFLATED

from openpyxl import load_workbook
from PIL import Image, ImageChops
from pypdf import PdfReader

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
ROOT = OUT.parent
BASE = "Apresentacao_Modelagem_Processos_Xis"
NAME = BASE+"_Revisada"
D = ("Normal", "Pico", "Otimizada")
LABELS = ("Normal", "Pico", "Operação otimizada")

def format_pt(value, decimals=2):
    return f"{value:.{decimals}f}".replace(".", ",")

def hash_file(path):
    return sha256(path.read_bytes()).hexdigest()

def pack_metadata(source, target):
    with ZipFile(source) as zin, ZipFile(target,"x",ZIP_DEFLATED) as zout:
        for key in zin.namelist():
            data = zin.read(key)
            if key == "docProps/core.xml":
                data = data.replace(b"Walnut Exporter","Trabalho acadêmico | UFN".encode())
                data = data.replace(b"<dc:title>Presentation</dc:title>","<dc:title>Modelagem e Análise do Processo de Pedidos e Entregas | Xis Comeu Morreu</dc:title>".encode())
            zout.writestr(key,data)

def normalize(text):
    return re.sub(r"\s+", "", text.replace("−","-").replace("\u00ad",""))

def verify():
    data = loads((HERE/"dados_revisados.json").read_text(encoding="utf8"))
    historic=loads((OUT/"backup-versao-anterior/SHA256_VERSAO_ANTERIOR.json").read_text(encoding="utf8"))
    sources=loads((HERE/"hashes_fontes.json").read_text(encoding="utf8"))
    for base, records in ((OUT,historic),(ROOT,sources)):
        for file,expected in records.items():
            assert hash_file(base/file)==expected,file
    for suffix in (".pptx",".pdf"):
        assert hash_file(OUT/"backup-versao-anterior"/(BASE+suffix))==historical_hash(historic,suffix)

    chunks=[]
    with ZipFile(OUT/(NAME+".pptx")) as z:
        assert z.testzip() is None
        dimensions=ET.fromstring(z.read("ppt/presentation.xml")).find("{*}sldSz")
        assert int(dimensions.get("cx"))*9==int(dimensions.get("cy"))*16
        for index in range(1,22):
            slide=ET.fromstring(z.read(f"ppt/slides/slide{index}.xml"))
            chunks.append([a.text for a in slide.findall(".//{*}t") if a.text])
            notes=ET.fromstring(z.read(f"ppt/notesSlides/notesSlide{index}.xml"))
            assert len([a for a in notes.findall(".//{*}t") if a.text])>=5,index
            if index in (8,14,16,17,18):
                assert slide.find(".//{*}tbl") is not None
            if index in (4,5,6,7,19,20):
                assert slide.find(".//{*}pic") is not None
            if index==13:
                endpts = {n.attrib["id"] for n in slide.findall(".//{*}sp/{*}nvSpPr/{*}cNvPr")}
                connectors=slide.findall(".//{*}cxnSp")
                assert len(connectors)==7
                for c in connectors:
                    assert c.find(".//{*}stCxn").get("id") in endpts
                    assert c.find(".//{*}endCxn").get("id") in endpts
        for index,keys,categories,div,cache in (
            (1,("iniciadas","entregues"),("Pedidos iniciados","Pedidos entregues"),1,"package.xlsx"),
            (2,("atendente_pct","chapista_pct","entregador_pct"),("Atendente","Chapistas","Entregadores"),100,"package2.xlsx"),
        ):
            chart=ET.fromstring(z.read(f"ppt/slides/charts/chart{index}.xml"))
            wb=load_workbook(BytesIO(z.read("ppt/slides/charts/embeddings/"+cache)),read_only=True,data_only=True)
            series=chart.findall(".//{*}ser")
            assert len(series)==3
            for idx,(s,scenario,label) in enumerate(zip(series,D,LABELS)):
                assert s.find("{*}tx/{*}strRef/{*}strCache/{*}pt/{*}v").text==label
                assert tuple(v.text for v in s.findall("{*}cat/{*}strRef/{*}strCache/{*}pt/{*}v"))==categories
                for j,(value,key) in enumerate(zip(s.findall("{*}val/{*}numRef/{*}numCache/{*}pt/{*}v"),keys,strict=True)):
                    intended=data["medias"][scenario][key]/div
                    assert isclose(float(value.text),intended,abs_tol=1e-14)
                    assert isclose(wb.active.cell(j+2,idx*2+2).value,intended,abs_tol=1e-14)
            wb.close()
        native_image_hashes={sha256(z.read(k)).hexdigest() for k in z.namelist() if "/media/" in k}
        for file in (OUT/"figuras-revisadas").iterdir():
            if file.name not in ("bpmn-original.png","configuracao.jpg","conclusao-bizagi.jpg"):
                assert hash_file(file) in native_image_hashes,file

    assert "Gustavo Anibele e Giuliano Trevisan" in chunks[0]
    assert "Professor Herysson Rodrigues Figueiredo" in chunks[0]
    assert not any("Data da apresentação" in t for t in chunks[0])
    assert "+64%" in chunks[8] and "−18,23%" in chunks[8]
    peak=Decimal("8.55") * Decimal("10.5") / Decimal(60) * 100
    assert str(peak.quantize(Decimal(".01"),rounding=ROUND_HALF_UP))=="149.63"
    assert "149,63%" in chunks[9] and "149,63%" in chunks[17]
    for i in (11,14):
        assert "+110,34%" in chunks[i] and "−60,31%" in chunks[i]
    keys = [
        ("iniciadas",""),("concluidas",""),("entregues",""),("entregas_pct","%"),
        ("em_andamento",""),("aguardando_cozinha_no_corte",""),("ciclo_medio_min"," min"),
        ("espera_media_preparar_min"," min"),("atendente_pct","%"),("chapista_pct","%"),("entregador_pct","%"),
    ]
    consolidated = chunks[15][4+4:]
    for idx,(k,unit) in enumerate(keys):
        expected=[format_pt(data["medias"][s][k])+unit for s in D]
        assert consolidated[idx*4+1:idx*4+4]==expected,(k,consolidated[idx*4+1:idx*4+4])
    proof=data["exemplo_preparo"]
    assert format_pt(proof["espera_media_min"],4)+" min" in chunks[19]
    assert format_pt(proof["espera_maxima_min"])+" min" in chunks[19]

    pdf=PdfReader(OUT/(NAME+".pdf"))
    assert len(pdf.pages)==len(chunks)==21
    for i,(page,strings) in enumerate(zip(pdf.pages,chunks),1):
        assert isclose(float(page.mediabox.width)/float(page.mediabox.height),16/9,abs_tol=.001)
        txt=normalize(page.extract_text(extraction_mode="layout"))
        for item in strings:
            assert "—" not in item and normalize(item) in txt,(i,item)
        with Image.open(OUT/f"renderizacao-revisada/slide-{i:02d}.png") as im:
            assert im.size==(1440,810)
            im.verify()
    for url in ("https://help.bizagi.com/platform/en/what_if_analysis.htm","https://www.omg.org/spec/BPMN/2.0.2/"):
        assert url in pdf.pages[-1].extract_text()

    roteiro=(OUT/"ROTEIRO_APRESENTACAO_REVISADO.md").read_text(encoding="utf8")
    assert len(re.findall(r"^## \d{2}\.",roteiro,re.M))==21
    print("21 slides e notas, 21 páginas e imagens, 5 tabelas, 2 gráficos com XLSX e 7 conectores vinculados.")
    print(f"{len(historic)} arquivos da etapa 05 e {len(sources)} arquivos de referência intactos.")

def historical_hash(records,suffix):
    return records[BASE+suffix]

if __name__ == "__main__":
    if len(sys.argv)==3:
        pack_metadata(*map(Path,sys.argv[1:]))
    else:
        verify()
