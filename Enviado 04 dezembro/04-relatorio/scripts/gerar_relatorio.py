"""Rebuild the final report from the preserved native Bizagi export."""
from pathlib import Path
from shutil import copyfile
from runpy import run_path
from statistics import mean
from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.enum.section import WD_SECTION_START, WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.opc.constants import RELATIONSHIP_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

OUT = Path(__file__).resolve().parents[1]
ROOT = OUT.parent
STAGE3 = ROOT / "03-simulacoes"
FIG = OUT / "figuras"
FIG.mkdir(exist_ok=True)
extract = run_path(str(STAGE3 / "scripts/analisar.py"))
rows, detail = extract["consolidate"](*extract["read_source"]())
stats, comparisons, weights = extract["describe"](rows)
scenarios = ("Normal", "Pico", "Otimizada")
results = {(s["cenario"], s["indicador"]): s["media"] for s in stats}
delta = {(c["origem"], c["destino"], c["indicador"]): c for c in comparisons}

def br(number, decimals=2):
    return f"{number:.{decimals}f}".replace(".", ",")

def values(key):
    return [br(results[s, key]) for s in scenarios]

def comparison(first, second, metric, relative=False):
    key = "variacao_relativa_pct" if relative else "diferenca"
    value = delta[first, second, metric][key]
    return ("+" if value > 0 else "−" if value < 0 else "") + br(abs(value))

assets = {
    "BPMN.png": ROOT / "02-modelagem/Xis_Comeu_Morreu_Modelagem_Revisada.png",
    "Volume_e_conclusao.png": STAGE3 / "graficos/01-volume-e-conclusao.png",
    "Fila_e_saldo_no_corte.png": STAGE3 / "graficos/05-fila-e-saldo-no-corte.png",
    "Configuracao_pico.jpg": STAGE3 / "evidencias/04-pico-propriedades.jpg",
    "Conclusao_motor.jpg": STAGE3 / "evidencias/11-conclusao-motor.jpg",
}
for name, source in assets.items():
    copyfile(source, FIG / name)

image = Image.new("RGB", (1700, 680), "white")
draw = ImageDraw.Draw(image)
fonts = Path("C:/Windows/Fonts")
def font(size, bold=False):
    return ImageFont.truetype(str(fonts / ("arialbd.ttf" if bold else "arial.ttf")), size)
def center(x, y, label, size, bold=False, fill="#172330"):
    draw.text((x, y), label, font=font(size, bold), anchor="mm", fill=fill)
center(850, 57, "Mesma demanda nos dois cenários", 46, True)
center(850, 118, "Chegadas a cada 6 min  •  Horizonte de 4 h", 33)
for x, title, headcount, scenario, color in [
    (45, "AS-IS no pico", "1 chapista", "Pico", "#2c475f"),
    (875, "TO-BE no pico", "2 chapistas", "Otimizada", "#146451"),
]:
    cx = x + 390
    draw.rounded_rectangle((x, 183, x + 780, 638), 26, fill="#f2f5f7", outline=color, width=3)
    draw.rounded_rectangle((x, 183, x + 780, 266), 26, fill=color)
    draw.rectangle((x, 221, x + 780, 266), fill=color)
    center(cx, 225, title, 41, True, "white")
    center(cx, 324, headcount, 54, True, color)
    center(cx, 383, "1 atendente e 2 entregadores", 33)
    draw.line((x + 80, 433, x + 700, 433), fill="#a8b5bf", width=2)
    center(cx, 489, f"{br(results[scenario, 'entregues'])} entregas por turno", 39, True)
    center(cx, 548, f"Ciclo médio de {br(results[scenario, 'ciclo_medio_min'])} min", 35)
    center(cx, 596, "Médias de 30 replicações", 28)
schematic = OUT / "Comparacao_AS_IS_TO_BE.png"
image.save(schematic, dpi=(240, 240))
copyfile(schematic, FIG / schematic.name)

doc = Document()
title = "Modelagem e Análise do Processo de Pedidos e Entregas da Lancheria Xis Comeu Morreu"
doc.core_properties.title = title
doc.core_properties.subject = "Modelagem de Processo | Universidade Franciscana"
doc.core_properties.author = "Trabalho acadêmico | UFN"
doc.core_properties.keywords = "BPMN, Bizagi, simulação, análise de recursos"
for style in doc.styles:
    if style.type == 1:
        style.font.name = "Arial"
        style.font.color.rgb = RGBColor(0, 0, 0)
        lang = OxmlElement("w:lang")
        lang.set(qn("w:val"), "pt-BR")
        style.element.get_or_add_rPr().append(lang)
normal = doc.styles["Normal"]
normal.font.size = Pt(12)
normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
normal.paragraph_format.line_spacing = 1
normal.paragraph_format.space_after = Pt(7)
for name in ("Title", "Heading 1", "Heading 2"):
    style = doc.styles[name]
    for border in style.element.xpath("./w:pPr/w:pBdr"):
        border.getparent().remove(border)
    style.font.size = Pt(14)
    style.font.bold = True
    style.paragraph_format.space_before = Pt(10)
    style.paragraph_format.space_after = Pt(6)
    style.paragraph_format.keep_with_next = True
    style.paragraph_format.line_spacing = 1
    style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT

def layout(section, landscape=False):
    section.orientation = WD_ORIENT.LANDSCAPE if landscape else WD_ORIENT.PORTRAIT
    section.page_width = Cm(29.7 if landscape else 21)
    section.page_height = Cm(21 if landscape else 29.7)
    section.left_margin = section.right_margin = Cm(1.9 if landscape else 2.25)
    section.top_margin = section.bottom_margin = Cm(1.45 if landscape else 2.0)
    section.footer_distance = Cm(.8)

layout(doc.sections[0])
footer = doc.sections[0].footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
field = OxmlElement("w:fldSimple")
field.set(qn("w:instr"), "PAGE")
footer._p.append(field)

def para(text, center=False):
    p = doc.add_paragraph(text)
    if center:
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    return p

def heading(text, page=False):
    p = doc.add_heading(text, 1)
    if page:
        p.paragraph_format.page_break_before = True
    return p

def small(text, keep=False, bold=False):
    p = para(text, True)
    p.paragraph_format.keep_with_next = keep
    p.paragraph_format.space_after = Pt(4)
    for run in p.runs:
        run.font.size = Pt(10)
        run.bold = bold
    return p

def figure(label, file, source, width, keep=False):
    small(label, keep=True, bold=True)
    p = para("", True)
    p.paragraph_format.keep_with_next = True
    p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(str(FIG / file), width=Cm(width))
    small(source, keep=keep)

def table(label, headers, body, widths, source):
    small(label, keep=True, bold=True)
    t = doc.add_table(rows=0, cols=len(headers))
    t.autofit = False
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for col, width in zip(t.columns, widths):
        col.width = Cm(width)
    t.style = "Table Grid"
    for index, values in enumerate([headers, *body]):
        row = t.add_row()
        trpr = row._tr.get_or_add_trPr()
        trpr.append(OxmlElement("w:cantSplit"))
        if not index:
            trpr.append(OxmlElement("w:tblHeader"))
        for j, (c, width, value) in enumerate(zip(row.cells, widths, values)):
            c.width = Cm(width)
            c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            p = c.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT if j == 0 else WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_after = Pt(2.3)
            p.paragraph_format.space_before = Pt(2.3)
            p.paragraph_format.keep_with_next = True
            p.paragraph_format.line_spacing = 1
            r = p.add_run(str(value))
            r.font.size = Pt(10.5)
            r.bold = index == 0
            if index == 0:
                shade = OxmlElement("w:shd")
                shade.set(qn("w:fill"), "E9EEF2")
                c._tc.get_or_add_tcPr().append(shade)
    small(source)
    return t

def reference(text, url=None):
    p = para(text)
    p.paragraph_format.space_after = Pt(5)
    if url:
        link = OxmlElement("w:hyperlink")
        link.set(qn("r:id"), p.part.relate_to(url, RELATIONSHIP_TYPE.HYPERLINK, is_external=True))
        run = OxmlElement("w:r")
        props = OxmlElement("w:rPr")
        underline = OxmlElement("w:u")
        underline.set(qn("w:val"), "single")
        props.append(underline)
        run.append(props)
        label = OxmlElement("w:t")
        label.set(qn("xml:space"), "preserve")
        label.text = " Acesso online"
        run.append(label)
        link.append(run)
        p._p.append(link)

p = para("Universidade Franciscana (UFN)\nSistemas de Informação | Modelagem de Processo", True)
p.runs[0].bold = True
p = doc.add_paragraph(title, "Title")
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
para("Professor: Herysson Rodrigues Figueiredo\nAlunos: [preencher com os nomes confirmados pelo grupo]\nElaboração: 4 de dezembro de 2026 | Entrega: [confirmar data]", True)

heading("1. Introdução")
para("A modelagem de processos torna explícitos os pontos de decisão, as responsabilidades e as dependências de recursos de uma operação. No atendimento de uma lancheria, o aumento dos pedidos pode gerar filas entre a confirmação da compra, a produção e a entrega. Este estudo modela o processo de pedidos e entregas da Xis Comeu Morreu, compara três condições operacionais por simulação e avalia a inclusão de um segundo chapista nos períodos de maior demanda.")

heading("2. Descrição e justificativa do processo")
para("O processo começa quando o cliente seleciona os itens e envia o pedido pela plataforma. A plataforma verifica a autorização de pagamento e, se ela for válida, encaminha o pedido para a lancheria. O atendente analisa o pedido com pagamento autorizado e decide se a lancheria pode atendê-lo. A cozinha prepara, embala e disponibiliza o pedido aceito para retirada. O entregador retira o pedido, desloca-se e conclui a entrega ao cliente.")
para("O setor alimentício foi escolhido porque produção e entrega disputam capacidade ao longo de um turno e respondem de maneiras distintas à variação da demanda. A Xis Comeu Morreu é tratada como uma representação acadêmica de uma operação praticada no setor. A correspondência com um estabelecimento real e com seus parâmetros operacionais permanece sem confirmação documental.")

heading("3. Modelagem do processo AS-IS")
para("A Figura 1 apresenta o BPMN revisado em um único pool com cinco raias, adotado como visão integrada de ponta a ponta. O Cliente escolhe os itens, envia o pedido e recebe a entrega. A Plataforma registra o pedido, verifica a autorização e encaminha a solicitação. O Atendente consulta, analisa e decide sobre o aceite. A Cozinha confere, prepara, embala e disponibiliza. O Entregador realiza a retirada, o deslocamento e a entrega em uma única atividade com ocupação contínua do recurso.")
para("O primeiro gateway exclusivo depende do retorno da autorização de pagamento. A autorização inválida leva à comunicação ao cliente e ao encerramento antecipado. O segundo gateway depende do aceite da lancheria. Como premissa acadêmica, a autorização fica pendente até o aceite, quando pode ser confirmada. Na recusa, ela é liberada e o cliente é informado. O caminho aceito encerra com o pedido entregue. As decisões figuram como alternativas exclusivas no padrão BPMN (Object Management Group, 2014).")

layout(doc.add_section(WD_SECTION_START.NEW_PAGE), landscape=True)
figure("Figura 1. Diagrama BPMN revisado da Xis Comeu Morreu", "BPMN.png",
       "Fonte: exportação nativa do Bizagi Modeler 4.3.0.008, etapa 02.", 23.1)
layout(doc.add_section(WD_SECTION_START.NEW_PAGE))

heading("4. Metodologia e premissas de simulação")
para("O ensaio foi executado no Bizagi Modeler 4.3.0.008, nível 3 (Análise de Recursos), pela funcionalidade nativa de análise de variações hipotéticas (Bizagi, s.d.). As configurações comuns foram preservadas. Entre Normal e Pico, mudou apenas o intervalo de chegadas. Entre Pico e Otimizada, mudou apenas a quantidade de chapistas.")
table("Tabela 1. Configuração dos três cenários", ["Parâmetro", *scenarios], [
    ["Horizonte e limite de instâncias", "4 h / 200", "4 h / 200", "4 h / 200"],
    ["Intervalo fixo entre pedidos", "10 min", "6 min", "6 min"],
    ["Atendentes / chapistas / entregadores", "1 / 1 / 2", "1 / 1 / 2", "1 / 2 / 2"],
    ["Autorização válida / inválida", "95% / 5%", "95% / 5%", "95% / 5%"],
    ["Aceite / recusa entre autorizados", "90% / 10%", "90% / 10%", "90% / 10%"],
    ["Replicações / semente", "30 / 7", "30 / 7", "30 / 7"],
], [7.4, 3.03, 3.03, 3.03], "Fonte: configurações do BPM da etapa 03.")
para("Os tempos são constantes e as probabilidades são estimativas acadêmicas. As tarefas da Plataforma são automatizadas na abstração. Cada tarefa do Atendente, da Cozinha ou do Entregador exige uma unidade do recurso correspondente. As tarefas do Cliente seguem sem recurso compartilhado.")
table("Tabela 2. Tempos e recursos por raia", ["Raia / recurso", "Atividades e tempos nominais"], [
    ["Cliente / sem recurso", "Escolher itens (3 min), enviar pedido (30 s) e receber entrega (15 s)."],
    ["Plataforma / sem recurso", "Registrar pedido (0 s), solicitar e verificar autorização (30 s), informar pagamento inválido (0 s) e enviar ao restaurante (0 s)."],
    ["Atendente / 1 unidade por tarefa", "Consultar pedido (15 s), analisar pedido (1 min), informar recusa (30 s) e enviar à cozinha (15 s)."],
    ["Cozinha / 1 chapista por tarefa", "Conferir (15 s), preparar (8 min), embalar (2 min) e disponibilizar para retirada (15 s)."],
    ["Entregador / 1 unidade por tarefa", "Realizar entrega (12 min), com retirada (1 min), deslocamento (10 min) e entrega (1 min)."],
], [5.1, 11.4], "Fonte: parâmetros do BPM revisado mantidos na etapa 03.")
para("Em 4 de dezembro de 2026, a rodada definitiva reuniu 30 replicações por cenário, na ordem Normal, Pico e Otimizada. O XLSX nativo permitiu recuperar 90 registros únicos de processo e relacioná-los a atividades, eventos finais e recursos. As contagens e os tempos foram validados por replicação. Os resultados foram sintetizados por cenário, com peso igual para cada replicação e sem testes de significância. A semente comum foi registrada para reprodução no Bizagi. A independência e o pareamento permanecem indeterminados.")
para("O limite de 200 é um teto. Todas as replicações tiveram 25 chegadas no Normal e 41 nos outros cenários, coerentes com a inclusão dos instantes 0 e 240 min. O início vazio e o corte fixo podem deixar pedidos em execução mesmo sem fila.")

heading("5. Resultados das simulações", page=True)
res_keys = [
    ("Pedidos iniciados", "iniciadas"),
    ("Pedidos concluídos", "concluidas"),
    ("Pedidos entregues", "entregues"),
    ("Entregues sobre iniciados (%)", "entregas_pct"),
    ("Encerrados por pagamento inválido", "pagamento_invalido"),
    ("Recusados pela lancheria", "recusados"),
    ("Em andamento ao corte", "em_andamento"),
    ("Aguardando na cozinha ao corte", "aguardando_cozinha_no_corte"),
    ("Ciclo médio das concluídas (min)", "ciclo_medio_min"),
    ("Espera média no preparo (min)", "espera_media_preparar_min"),
    ("Utilização do atendente (%)", "atendente_pct"),
    ("Utilização conjunta dos chapistas (%)", "chapista_pct"),
    ("Utilização conjunta dos entregadores (%)", "entregador_pct"),
]
table("Tabela 3. Médias de 30 replicações por cenário", ["Indicador", *scenarios],
      [[label, *values(key)] for label, key in res_keys], [8.3, 2.73, 2.73, 2.73],
      "Fonte: exportação nativa rodada-definitiva.xlsx e consolidação da etapa 03.")
para("O ciclo das instâncias concluídas inclui o tempo de processamento e de espera dos caminhos de entrega, recusa e pagamento inválido. O caminho completo de um pedido entregue soma 28,25 min de processamento, sem espera. Se o ciclo de cada replicação for ponderado por suas instâncias concluídas, obtêm-se " + ", ".join(br(w["ciclo_ponderado_concluidas_min"]) for w in weights[:2]) + " e " + br(weights[2]["ciclo_ponderado_concluidas_min"]) + " min, respectivamente. As proporções médias de entrega coincidem com as proporções combinadas, pois o número de chegadas por cenário foi constante.")
figure("Figura 2. Volume e conclusão por cenário", "Volume_e_conclusao.png",
       "Fonte: gráfico da etapa 03, elaborado a partir da exportação nativa do Bizagi.", 14.8)

heading("5.1 Filas no encerramento e evidência de execução", page=True)
para("O saldo em andamento corresponde à diferença entre os pedidos iniciados e os concluídos. A fila ao corte é um subconjunto desse saldo. Para as atividades em sequência na cozinha e na entrega, foi calculada pela diferença entre as conclusões da atividade imediatamente anterior e os inícios de serviço no elemento seguinte.")
figure("Figura 3. Saldo de pedidos e composição das filas ao término", "Fila_e_saldo_no_corte.png",
       "Fonte: gráfico da etapa 03, elaborado a partir da exportação nativa do Bizagi.", 15.3)
small("Figura 4. Propriedades do cenário de pico e confirmação de conclusão da rodada", True, True)
proof_p = para("", True)
proof_p.paragraph_format.keep_with_next = True
proof_p.add_run().add_picture(str(FIG / "Configuracao_pico.jpg"), width=Cm(7.9))
proof_p.add_run("    ")
proof_p.add_run().add_picture(str(FIG / "Conclusao_motor.jpg"), width=Cm(6.9))
small("Fonte: capturas originais do Bizagi Modeler na etapa 03.")
para("Os dados por replicação, as tabelas descritivas, o índice de evidências e o XLSX nativo estão preservados como material complementar na pasta da etapa 03.")

heading("6. Análise crítica", page=True)
def diff(a, b, metric):
    return comparison(a, b, metric)
def rel(a, b, metric):
    return comparison(a, b, metric, True)
table("Tabela 4. Variação entre cenários a partir dos valores sem arredondamento", ["Indicador", "Normal → Pico", "Pico → Otimizada", "Normal → Otimizada"], [
    [label, *[diff(a,b,key) for a,b in [("Normal","Pico"),("Pico","Otimizada"),("Normal","Otimizada")]]]
    for label, key in [
        ("Entregas por turno", "entregues"),
        ("Entregas sobre iniciados (p.p.)", "entregas_pct"),
        ("Pedidos em andamento ao corte", "em_andamento"),
        ("Ciclo médio das concluídas (min)", "ciclo_medio_min"),
        ("Utilização dos chapistas (p.p.)", "chapista_pct"),
        ("Utilização dos entregadores (p.p.)", "entregador_pct"),
    ]
], [6.6, 3.3, 3.3, 3.3], "Fonte: exportação nativa do Bizagi. Cada diferença é destino menos origem.")
para("H1. A operação normal mostrou capacidade para a demanda modelada, com margem reduzida na cozinha. Os chapistas registraram 85,13% de utilização e a fila média observada ao final do turno foi de 0,60 pedido na cozinha. O saldo médio de 3,50 em andamento também inclui pedidos que chegaram perto do encerramento.")
para(f"H2. Ao manter a equipe e aumentar a demanda, a cozinha concentrou o atraso. No pico, a utilização do chapista alcançou 96,86%, com 17,73 pedidos aguardando na cozinha ao corte. O preparo apresentou 17,57 min de espera média e chegou a 59,25 min de espera máxima em uma replicação. A concentração de espera e fila sustenta a identificação do gargalo. As entregas por turno caíram {br(abs(delta['Normal','Pico','entregues']['variacao_relativa_pct']))}% e o ciclo aumentou {rel('Normal','Pico','ciclo_medio_min').lstrip('+')}%.")
para(f"H3. O segundo chapista elevou as entregas em {diff('Pico','Otimizada','entregues').lstrip('+')} por turno ({rel('Pico','Otimizada','entregues').lstrip('+')}%) e reduziu o ciclo médio das concluídas em {br(abs(delta['Pico','Otimizada','ciclo_medio_min']['variacao_relativa_pct']))}%. Em média, houve 16 pedidos a menos em andamento ao corte e a espera no preparo caiu a zero. A utilização dos entregadores subiu {diff('Pico','Otimizada','entregador_pct').lstrip('+')} pontos percentuais, chegando a 78,16%, a maior utilização no cenário otimizado. A ausência de espera positiva na entrega nesse cenário indica que a maior pressão ainda foi absorvida pela capacidade simulada.")
para(f"Em relação à operação normal, a otimizada entregou {diff('Normal','Otimizada','entregues').lstrip('+')} pedidos a mais por turno e elevou a proporção de entregas em {diff('Normal','Otimizada','entregas_pct').lstrip('+')} pontos percentuais. Dos 4,47 pedidos em aberto no cenário otimizado, em média 1,00 estava em atividades do cliente, 1,67 na cozinha e 1,80 em entrega.")
para("Como referência analítica, os gateways direcionam 85,5% das chegadas à produção. A demanda esperada é de 5,13 pedidos aceitos por hora no Normal e 8,55 no Pico e na Otimizada. O tempo de cozinha de 10,5 min por pedido resulta em capacidade de 5,71 pedidos por hora com um chapista e 11,43 com dois. As cargas de 89,78%, 149,63% e 74,81% comparam demanda esperada à capacidade. A utilização observada mede a ocupação sobre o tempo disponível e tem teto de 100%. O início vazio, as recusas e o corte influenciam a diferença entre essas medidas. A capacidade nominal de dois entregadores é de 10 entregas por hora, sem o retorno.")

heading("7. Proposta de melhoria TO-BE e implementação técnica", page=True)
para("Para períodos de maior demanda, propõe-se disponibilizar dois chapistas durante o turno. O ensaio já realizado manteve o intervalo de seis minutos entre pedidos, os demais recursos, as probabilidades e os tempos. A sequência do BPMN da Figura 1 permanece adequada à proposta, pois a intervenção é o dimensionamento da equipe de produção. A Figura 5 sintetiza as duas estruturas em uma representação operacional complementar.")
figure("Figura 5. Comparação da estrutura AS-IS no pico com a proposta TO-BE", schematic.name,
       "Fonte: elaboração a partir dos parâmetros e resultados da etapa 03. Representação operacional complementar ao BPMN.", 16.4)
para("Como medidas conceituais para avaliação posterior, a lancheria pode automatizar o encaminhamento dos pedidos aceitos, padronizar a preparação, organizar a retirada e monitorar as filas. Esses registros ajudariam a dimensionar a equipe por faixa de demanda e a avaliar separadamente o retorno do entregador ao estabelecimento, distinguindo o horário de entrega do horário em que o recurso volta a ficar disponível.")
doc.add_heading("Implementação conceitual do workflow", 2)
para("Uma aplicação web pode oferecer ao cliente seleção de produtos, envio e acompanhamento do pedido. Uma API registra os pedidos e as transições de status em um banco relacional e se integra ao serviço de autorização de pagamento. O painel do atendente apresenta pedidos autorizados para análise. O aceite encaminha o pedido à cozinha e aciona a confirmação da autorização. A recusa comunica o encerramento ao cliente e solicita a liberação da autorização.")
para("O painel da cozinha organiza os pedidos em produção e prontos para retirada. O painel de entregas registra a retirada, a saída e a entrega. Perfis por responsabilidade delimitam o acesso a pedidos, decisões e mudanças de status. Horários de entrada, início de atendimento, preparo, retirada, entrega e eventual retorno permitiriam acompanhar filas, tempos e capacidade. A arquitetura integra uma proposta conceitual para estudo posterior.")

heading("8. Limitações do estudo", page=True)
para("Os tempos e as probabilidades são estimativas acadêmicas sem medições empíricas confirmadas. Tempos constantes e intervalos fixos simplificam a variabilidade do preparo, do tráfego e dos pedidos. A identidade e a representatividade de uma operação real permanecem sem confirmação.")
para("A atividade de entrega termina no cliente. O retorno à lancheria pode diminuir a capacidade efetiva dos entregadores, especialmente após ampliar a produção. A simulação também não incluiu custos, e a melhoria observada fundamenta apenas a avaliação operacional. A viabilidade econômica requer análise adicional.")
para("O horizonte de quatro horas e o início vazio limitam a interpretação das ocupações e das filas, sobretudo para as últimas chegadas. O ciclo disponível é das instâncias concluídas pelos três caminhos. O ciclo exclusivo das entregas ficou indisponível. Os dados incluem a fila no instante de corte. A média e o máximo do tamanho da fila ao longo de cada replicação ficaram indisponíveis. Também não se estabeleceu a independência estatística das replicações.")
para("A análise usa a exportação nativa definitiva. Os registros internos do BPM foram usados como verificação complementar de semântica e persistência. O histórico de integridade e a divergência entre versões salvas do BPM revisado estão documentados na auditoria do relatório.")

heading("9. Conclusão")
para("A modelagem e a simulação localizaram a restrição do cenário de pico na cozinha e mostraram o efeito do dimensionamento de recursos sob demanda comparável. A inclusão de um segundo chapista resultou em 16 entregas adicionais por turno, redução de 60,31% no ciclo médio das instâncias concluídas e eliminação da espera observada no preparo. O maior fluxo elevou a utilização dos entregadores, ainda sem fila de entrega observada ao corte na operação otimizada.")
para("Nas condições simuladas, ajustar a capacidade da cozinha à demanda melhorou a saída de pedidos e reduziu o acúmulo. A avaliação de uma aplicação real depende de validar os parâmetros em campo, incorporar o retorno dos entregadores e medir os custos da ampliação da equipe.")

heading("Referências")
reference("FIGUEIREDO, Herysson Rodrigues. Modelagem e Análise de Processos de Negócio. Enunciado da avaliação, Universidade Franciscana, s.d.")
reference("BIZAGI. What if analysis. Documentação oficial do Bizagi Modeler, s.d. Consulta em 4 dez. 2026.", "https://help.bizagi.com/platform/en/what_if_analysis.htm")
reference("OBJECT MANAGEMENT GROUP. Business Process Model and Notation (BPMN), versão 2.0.2. Janeiro de 2014. Consulta em 4 dez. 2026.", "https://www.omg.org/spec/BPMN/2.0.2/")
reference("XIS COMEU MORREU. Rodada definitiva de simulação. Exportação nativa rodada-definitiva.xlsx, Bizagi Modeler 4.3.0.008, etapa 03, 4 dez. 2026.")

doc.save(OUT / "Relatorio_Modelagem_Processos_Xis.docx")
