"""Verify the didactic delivery and extract an independent reader's PDF text."""
from hashlib import sha256
from io import BytesIO
from json import loads
from math import isclose
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from xml.etree import ElementTree as ET
import re
import sys
from PIL import Image
from pypdf import PdfReader
from openpyxl import load_workbook

HERE=Path(__file__).resolve().parent
OUT=HERE.parent
ROOT=OUT.parent
BASE="Apresentacao_Modelagem_Processos_Xis_Didatica"
hashes=loads((HERE/"sha256_fontes.json").read_text(encoding="utf8"))
data=loads((HERE/"dados.json").read_text(encoding="utf8"))
metrics=("iniciadas","concluidas","entregues","entregas_pct","em_andamento","aguardando_cozinha_no_corte","ciclo_medio_min","espera_media_preparar_min","atendente_pct","chapista_pct","entregador_pct")

def metadata(source,target):
    with ZipFile(source) as r, ZipFile(target,"x",ZIP_DEFLATED) as w:
        for f in r.namelist():
            content=r.read(f)
            if f=="docProps/core.xml":
                content=content.replace(b"Walnut Exporter","Trabalho acadêmico | UFN".encode()).replace(b"<dc:title>Presentation</dc:title>","<dc:title>Xis Comeu Morreu | Apresentação didática</dc:title>".encode())
            w.writestr(f,content)

def texts(xml):
    return [t.text for t in ET.fromstring(xml).findall(".//{*}t") if t.text]

def clean(s):
    return re.sub(r"\s+","",s.replace("−","-").replace("\u00ad",""))

def br(n):
    return f"{n:.2f}".replace(".",",")

def audit():
    for p,h in hashes.items():
        assert sha256((ROOT/p).read_bytes()).hexdigest()==h,p
    with ZipFile(OUT/(BASE+".pptx")) as z:
        assert z.testzip() is None
        sldsize=ET.fromstring(z.read("ppt/presentation.xml")).find("{*}sldSz")
        assert int(sldsize.get("cx"))*9==int(sldsize.get("cy"))*16
        slides=[]
        for i in range(1,29):
            slides.append(texts(z.read(f"ppt/slides/slide{i}.xml")))
            assert len(texts(z.read(f"ppt/notesSlides/notesSlide{i}.xml")))>=5,i
        assert "Gustavo Anibele e Giuliano Trevisan" in slides[0]
        assert "Professor Herysson Rodrigues Figueiredo" in slides[0]
        for i,count in [(2,4),(20,7)]:
            s=ET.fromstring(z.read(f"ppt/slides/slide{i}.xml"))
            assert len(s.findall(".//{*}cxnSp"))==count
            assert len(s.findall(".//{*}cxnSp//{*}stCxn"))==count
            assert len(s.findall(".//{*}cxnSp//{*}endCxn"))==count
        assert "10 × 85,5% = 8,55 pedidos aceitos por hora." in slides[14]
        assert "−18,23% nas entregas" in slides[13]
        matrix=ET.fromstring(z.read("ppt/slides/slide24.xml")).find(".//{*}tbl")
        actual=[[" ".join(t.text for t in cell.findall(".//{*}t") if t.text) for cell in tr.findall("{*}tc")] for tr in matrix.findall("{*}tr")]
        scenarios=["Normal","Pico","Otimizada"]
        for k,line in zip(metrics,actual[1:],strict=True):
            unit="%" if k.endswith("_pct") else " min" if k.endswith("_min") else ""
            expected=[br(data["medias"][scenario][k])+unit for scenario in scenarios]
            assert line[1:]==expected,(k,line)
        subtitles={"Pico":"Pico","Normal":"Normal","Otimizada":"Operação otimizada"}
        used=[(["Normal","Pico"],["iniciadas","entregues","em_andamento"],1),(["Normal","Pico"],metrics[-3:],100),(["Pico","Otimizada"],metrics[-3:],100)]
        for j,(group,cols,mult) in enumerate(used,1):
            chart=ET.fromstring(z.read(f"ppt/slides/charts/chart{j}.xml"))
            work="package"+(str(j) if j>1 else "")+".xlsx"
            wb=load_workbook(BytesIO(z.read(f"ppt/slides/charts/embeddings/{work}")),read_only=True,data_only=True)
            for k,(ser,scenario) in enumerate(zip(chart.findall(".//{*}ser"),group,strict=True)):
                assert ser.find("{*}tx/{*}strRef/{*}strCache/{*}pt/{*}v").text==subtitles[scenario]
                for n,(pt,key) in enumerate(zip(ser.findall("{*}val/{*}numRef/{*}numCache/{*}pt/{*}v"),cols,strict=True)):
                    expected=data["medias"][scenario][key]/mult
                    assert isclose(float(pt.text),expected,abs_tol=1e-13)
                    assert isclose(wb.active.cell(n+2,k*2+2).value,expected,abs_tol=1e-13)
            wb.close()
        pictures={sha256(z.read(f)).hexdigest() for f in z.namelist() if "/media/" in f}
        for f in (OUT/"figuras-didatica").iterdir():
            if f.name!="bpmn-original.png":
                assert sha256(f.read_bytes()).hexdigest() in pictures, f
    pdf=PdfReader(OUT/(BASE+".pdf"))
    assert len(pdf.pages)==28
    for i,(slide,page) in enumerate(zip(slides,pdf.pages,strict=True),1):
        visible=clean(page.extract_text(extraction_mode="layout"))
        for t in slide:
            assert "—" not in t and clean(t) in visible,(i,t)
        assert isclose(float(page.mediabox.width)/float(page.mediabox.height),16/9,abs_tol=.001)
        with Image.open(OUT/f"renderizacao-didatica/slide-{i:02d}.png") as im:
            assert im.size==(1440,810)
            im.verify()
    print(f"28 slides, 28 páginas e imagens, 28 notas, 3 gráficos nativos com XLSX, 11 conectores vinculados e {len(hashes)} arquivos de referência preservados.")

if __name__=="__main__":
    if len(sys.argv)==3:
        metadata(*map(Path,sys.argv[1:]))
    elif len(sys.argv)==2 and sys.argv[1]=="texto":
        pdf=PdfReader(OUT/(BASE+".pdf"))
        for i,page in enumerate(pdf.pages[:23],1):
            print(f"\nPÁGINA {i}\n{page.extract_text(extraction_mode='layout')}")
    else:
        audit()
