from collections import defaultdict
from csv import DictReader
from pathlib import Path
from statistics import mean, median
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONT = Path(os.environ.get("WINDIR","C:/Windows")) / "Fonts"
SCENARIOS = ["Normal","Pico","Otimizada"]
PALETTE = ["#315C85","#B75032","#1A7C70","#695885"]
INK, MUTED, GRID = "#182A3D","#526373","#D9E2EA"

def read_csv(name):
    with (ROOT/"dados-consolidados"/name).open(encoding="utf-8-sig",newline="") as f:
        return list(DictReader(f,delimiter=";"))

def value(row, key):
    return float(row[key].replace(",","."))

def font(size,bold=False):
    return ImageFont.truetype(str(FONT/("segoeuib.ttf" if bold else "segoeui.ttf")),size)

def dec(v,n=1):
    return f"{v:.{n}f}".replace(".",",")

def grouped(file, title, subtitle, categories, series, unit, scale, ticks, footnote):
    im = Image.new("RGB",(1820,1020),"#FFFFFF")
    d = ImageDraw.Draw(im)
    d.text((90,60),title,font=font(53,True),fill=INK)
    d.text((92,132),subtitle,font=font(28),fill=MUTED)
    left,top,right,bottom=150,260,1720,806
    d.text((left,215),unit,font=font(26,True),fill=INK)
    for v in ticks:
        y=bottom-v/scale*(bottom-top)
        d.line((left,y,right,y),fill=GRID,width=2)
        d.text((left-18,y),str(v),anchor="rm",font=font(24),fill=MUTED)
    width=(right-left)/len(categories)
    bar_width=min(94, width*.63/len(series))
    for i,category in enumerate(categories):
        x=left+(i+.5)*width
        d.text((x,834),category,anchor="mt",font=font(25,True),fill=INK,align="center")
        for j,(_,data) in enumerate(series):
            v=data[i]
            pos=x+(j-(len(series)-1)/2)*(bar_width+8)
            y=bottom-v/scale*(bottom-top)
            if v>0:
                d.rounded_rectangle((pos-bar_width/2,y,pos+bar_width/2,bottom),radius=5,fill=PALETTE[j])
            else:
                d.line((pos-bar_width/2,bottom,pos+bar_width/2,bottom),fill=PALETTE[j],width=3)
            d.text((pos,y-11),dec(v),font=font(21,True),anchor="mb",fill=INK)
    legend_x=150
    for j,(name,_) in enumerate(series):
        d.rounded_rectangle((legend_x,907,legend_x+24,931),radius=4,fill=PALETTE[j])
        d.text((legend_x+36,918),name,anchor="lm",font=font(24),fill=INK)
        legend_x += int(d.textlength(name,font=font(24)))+77
    d.text((90,970),footnote,font=font(22),fill=MUTED)
    im.save(ROOT/"graficos"/file,dpi=(200,200))

def main():
    rep = read_csv("resultados_por_replicacao.csv")
    act = read_csv("atividades_por_replicacao.csv")
    def avg(key):
        return [mean(value(r,key) for r in rep if r["cenario"]==s) for s in SCENARIOS]
    common="Motor nativo do Bizagi. Média de 30 replicações por cenário, em turnos de 4 h."
    grouped("01-volume-e-conclusao.png","Volume e conclusão dos pedidos",common,SCENARIOS,
        [(name,avg(key)) for name,key in [("Iniciados","iniciadas"),("Concluídos","concluidas"),("Entregues","entregues"),("Em andamento","em_andamento")]],
        "Pedidos por turno",50,range(0,51,10),"Conclusões incluem entregas e encerramentos por pagamento inválido ou recusa.")
    grouped("02-ciclo-e-processamento.png","Tempo de ciclo dos pedidos concluídos",common,SCENARIOS,
        [("Ciclo médio",avg("ciclo_medio_min")),("Processamento médio",avg("processamento_concluidas_min"))],
        "Minutos por instância concluída",70,range(0,71,10),"Média de médias por replicação. Processamento calculado pelas durações dos caminhos concluídos.")
    grouped("03-utilizacao-recursos.png","Utilização dos recursos",common,SCENARIOS,
        [(name,avg(key)) for name,key in [("Atendente","atendente_pct"),("Chapista","chapista_pct"),("Entregador","entregador_pct")]],
        "Percentual do tempo disponível",110,range(0,101,20),"Uso agregado por recurso. Chapista tem duas unidades na operação otimizada.")
    critical=[("Conferir pedido na cozinha","Conferir"),("Preparar pedido","Preparar"),("Embalar pedido","Embalar"),
        ("Disponibilizar pedido para retirada","Disponibilizar"),("Realizar entrega ao cliente","Entregar")]
    grouped("04-espera-em-atividades.png","Espera por recursos nas atividades críticas",common,[x[1] for x in critical],
        [(s,[mean(value(r,"espera_media_min") for r in act if r["cenario"]==s and r["atividade"]==task) for task,_ in critical]) for s in SCENARIOS],
        "Minutos de espera média",30,range(0,31,5),"Média das esperas reportadas pelo Bizagi. A fila ao corte está no gráfico de pedidos abertos.")
    grouped("05-fila-e-saldo-no-corte.png","Pedidos ainda abertos no fim do turno",common,SCENARIOS,
        [("Todos os pedidos abertos",avg("em_andamento")),("Aguardando na cozinha",avg("aguardando_cozinha_no_corte")),
         ("Aguardando entregador",avg("aguardando_entrega_no_corte"))],
        "Pedidos no instante 240 min",25,range(0,26,5),"Filas no corte obtidas pela diferença entre chegadas à atividade e inícios de serviço.")
if __name__=="__main__":
    main()
