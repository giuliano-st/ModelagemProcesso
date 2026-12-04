"""Finish self-contained PowerPoint metadata and chart data, or verify the delivery."""
from copy import copy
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
from PIL import Image
from pypdf import PdfReader, PdfWriter
from pypdf.annotations import Link
from pypdf.generic import DictionaryObject, NameObject, TextStringObject

OUT = Path(__file__).resolve().parents[1]
ROOT = OUT.parent
NAME = "Apresentacao_Modelagem_Processos_Xis"
NS = {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
    "c": "http://schemas.openxmlformats.org/drawingml/2006/chart",
    "dc": "http://purl.org/dc/elements/1.1/",
    "cp": "http://schemas.openxmlformats.org/package/2006/metadata/core-properties",
    "pr": "http://schemas.openxmlformats.org/package/2006/relationships",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}
for prefix, uri in NS.items():
    ET.register_namespace(prefix, uri)
SOURCES = {
    "What if analysis. Documentação oficial do Bizagi Modeler.": "https://help.bizagi.com/platform/en/what_if_analysis.htm",
    "Business Process Model and Notation (BPMN), versão 2.0.2, 2014.": "https://www.omg.org/spec/BPMN/2.0.2/",
}
def q(ns, name):
    return "{"+NS[ns]+"}"+name

def finish(source, target):
    with ZipFile(source) as package:
        parts = {name: package.read(name) for name in package.namelist()}
    parts["docProps/core.xml"] = parts["docProps/core.xml"].replace(b"Walnut Exporter", b"Trabalho academico | UFN").replace(b"<dc:title>Presentation</dc:title>", b"<dc:title>Modelagem e Analise do Processo de Pedidos e Entregas | Xis Comeu Morreu</dc:title>")
    xlsx = next(k for k in parts if k.endswith("package.xlsx"))
    wb = load_workbook(BytesIO(parts[xlsx]))
    ws = wb.active
    for col in "ACE":
        ws[col+"1"] = "Recurso"
        ws.column_dimensions[col].width = 19
    for col in "BDF":
        ws.column_dimensions[col].width = 17
        for r in range(2,5):
            ws[f"{col}{r}"].number_format = "0.00%"
    ws["A6"] = "Fonte: rodada-definitiva.xlsx, aba Recursos. Médias de 30 replicações por cenário."
    for row in ws.iter_rows(min_row=1,max_row=6,max_col=6):
        for cell in row:
            if cell.value is not None:
                font = copy(cell.font)
                font.name = "Arial"
                cell.font = font
    edited = BytesIO()
    wb.save(edited)
    parts[xlsx] = edited.getvalue()
    # Add the Academic References URLs with package relationships and native text links.
    slide_path = "ppt/slides/slide19.xml"
    rel_path = "ppt/slides/_rels/slide19.xml.rels"
    # Preserve the source XML namespace declarations and its fixed-prefix compatibility markup.
    slide = parts[slide_path].decode("utf-8-sig")
    rels = parts[rel_path].decode("utf-8-sig")
    used = set()
    for num,(label,url) in enumerate(SOURCES.items(),100):
        id_ = f"rId{num}"
        pattern = r'(<a:rPr\b[^>]*>)(.*?)(</a:rPr>\s*<a:t>'+re.escape(label)+r'</a:t>)'
        # The regex stays within the current run by excluding the run end.
        pattern = pattern.replace(".*?",r"(?:(?!</a:rPr>|</a:r>).)*?")
        slide, count = re.subn(pattern,lambda m:m[1]+m[2]+f'<a:hlinkClick xmlns:r="{NS["r"]}" r:id="{id_}" />'+m[3],slide, count=1,flags=re.S)
        if count:
            rel = f'<Relationship Id="{id_}" Type="{NS["r"]}/hyperlink" Target="{url}" TargetMode="External" />'
            assert "</Relationships>" in rels
            rels = rels.replace("</Relationships>", rel + "</Relationships>")
            used.add(label)
    assert len(used) == len(SOURCES), used
    parts[slide_path] = slide.encode("utf8")
    parts[rel_path] = rels.encode("utf8")
    with ZipFile(target,"x",ZIP_DEFLATED) as out:
        for name,content in parts.items():
            out.writestr(name,content)

def preserve_pdf_links(source, target):
    writer = PdfWriter(clone_from=str(source))
    page = writer.pages[-1]
    assert float(page.mediabox.width) == 960 and float(page.mediabox.height) == 540
    labels = [(46, 278, 538, 298), (46, 192, 620, 215)]
    for rect, url in zip(labels, SOURCES.values(), strict=True):
        link = Link(rect=rect, target_page_index=0)
        link.pop(NameObject("/Dest"), None)
        link[NameObject("/A")] = DictionaryObject({
            NameObject("/S"): NameObject("/URI"), NameObject("/URI"): TextStringObject(url),
        })
        writer.add_annotation(page_number=len(writer.pages)-1, annotation=link)
    with target.open("xb") as handle:
        writer.write(handle)

def normalize(value):
    return re.sub(r"\s+","",value.replace("−","-").replace("\u00ad",""))

def validate():
    data=loads((OUT/"scripts/dados_verificados.json").read_text(encoding="utf8"))
    hashes=loads((OUT/"scripts/hashes_fontes.json").read_text(encoding="utf8"))
    for file,expected in hashes.items():
        assert sha256((ROOT/file).read_bytes()).hexdigest() == expected, file
    slides=[]
    measures=["atendente_pct","chapista_pct","entregador_pct"]
    with ZipFile(OUT/(NAME+".pptx")) as z:
        assert z.testzip() is None
        version=ET.fromstring(z.read("ppt/presentation.xml"))
        size=version.find("p:sldSz",NS)
        assert int(size.attrib["cx"])*9 == int(size.attrib["cy"])*16
        for i in range(1,20):
            xml=ET.fromstring(z.read(f"ppt/slides/slide{i}.xml"))
            slides.append([t.text for t in xml.findall(".//a:t",NS) if t.text])
            notes=ET.fromstring(z.read(f"ppt/notesSlides/notesSlide{i}.xml"))
            note_text=[t.text for t in notes.findall(".//a:t",NS)]
            assert len(note_text)>=5 and all("—" not in (t or "") for t in note_text), i
            if i in (7,8,16,17):
                assert xml.find(".//a:tbl",NS) is not None
        assert "[preencher nomes confirmados]" in " ".join(slides[0])
        chart_path=next(k for k in z.namelist() if k.endswith("chart1.xml"))
        chart=ET.fromstring(z.read(chart_path))
        wb=load_workbook(BytesIO(z.read(next(k for k in z.namelist() if k.endswith("package.xlsx")))),read_only=True,data_only=True)
        assert str(wb.active["A6"].value).startswith("Fonte:")
        for idx,(series,scenario) in enumerate(zip(chart.findall(".//c:ser",NS),("Normal","Pico","Otimizada"),strict=True)):
            assert series.find("c:tx/c:strRef/c:strCache/c:pt/c:v",NS).text == scenario
            assert [e.text for e in series.findall("c:cat/c:strRef/c:strCache/c:pt/c:v",NS)] == ["Atendente","Chapistas","Entregadores"]
            for j,(val,key) in enumerate(zip(series.findall("c:val/c:numRef/c:numCache/c:pt/c:v",NS),measures,strict=True)):
                x=data["medias"][scenario][key]/100
                assert isclose(float(val.text),x,abs_tol=1e-14)
                assert isclose(wb.active.cell(j+2,idx*2+2).value,x,abs_tol=1e-14)
        raw_media={sha256(z.read(k)).hexdigest() for k in z.namelist() if "/media/" in k}
        assert raw_media == {sha256(p.read_bytes()).hexdigest() for p in (OUT/"figuras").iterdir()}
    pdf=PdfReader(OUT/(NAME+".pdf"))
    assert len(pdf.pages)==len(slides)==19
    for i,(page,strings) in enumerate(zip(pdf.pages,slides),1):
        assert isclose(float(page.mediabox.width)/float(page.mediabox.height),16/9,abs_tol=.001)
        extracted=normalize(page.extract_text(extraction_mode="layout"))
        for t in strings:
            assert "—" not in t and normalize(t) in extracted, (i,t)
        with Image.open(OUT/f"renderizacao/slide-{i:02d}.png") as png:
            assert png.width >= 1280 and abs(png.width/png.height - 16/9)<.004
            png.verify()
    links={a.get_object().get("/A",{}).get("/URI") for a in pdf.pages[-1].get("/Annots",[])}
    assert set(SOURCES.values()) <= links, links
    print(f"19 páginas equivalentes, 19 PNGs, 19 notas, 4 tabelas nativas, gráfico com XLSX interno e {len(hashes)} fontes intactas.")

if __name__=="__main__":
    if len(sys.argv)==3:
        source, target = map(Path, sys.argv[1:])
        if source.suffix == ".pdf":
            preserve_pdf_links(source, target)
        else:
            finish(source, target)
    else:
        validate()
