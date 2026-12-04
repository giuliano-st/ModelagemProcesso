from collections import Counter, defaultdict
from csv import DictWriter
from hashlib import sha256
from math import isclose, isfinite
from pathlib import Path
from statistics import mean, median, stdev
import json
import re
from xml.etree import ElementTree as ET

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "resultados-originais" / "rodada-definitiva.xlsx"
OUT = ROOT / "dados-consolidados"
SCENARIOS = {
    "Operação normal (AS-IS)": "Normal",
    "Horário de pico": "Pico",
    "Operação otimizada": "Otimizada",
}
FINAL = {
    "Pedido entregue": "entregues",
    "Pedido encerrado por pagamento inválido": "pagamento_invalido",
    "Pedido recusado pela lancheria": "recusados",
}
RESOURCES = {"Atendente": "atendente_pct", "Chapista": "chapista_pct", "Entregador": "entregador_pct"}
GROUP = {
    "Escolher itens":"Cliente", "Enviar pedido":"Cliente", "Receber entrega":"Cliente",
    "Registrar pedido na plataforma":"Plataforma", "Solicitar e verificar autorização do pagamento":"Plataforma",
    "Informar pagamento inválido":"Plataforma", "Enviar pedido ao restaurante":"Plataforma",
    "Consultar pedido recebido":"Atendente", "Analisar pedido":"Atendente", "Informar recusa ao cliente":"Atendente",
    "Enviar pedido à cozinha":"Atendente", "Conferir pedido na cozinha":"Cozinha", "Preparar pedido":"Cozinha",
    "Embalar pedido":"Cozinha", "Disponibilizar pedido para retirada":"Cozinha", "Realizar entrega ao cliente":"Entrega",
}

def numeric(value):
    if value is None or value == "":
        return None
    n = float(str(value).strip().removesuffix("%").strip().replace(",", "."))
    if not isfinite(n):
        raise ValueError(value)
    return int(n) if n.is_integer() else n

def key(label):
    name, n = re.fullmatch(r"(.+) - Replicação (\d+)", label).groups()
    return SCENARIOS[name], int(n)

PREDECESSOR = {
    "Conferir pedido na cozinha":"Enviar pedido à cozinha",
    "Preparar pedido":"Conferir pedido na cozinha",
    "Embalar pedido":"Preparar pedido",
    "Disponibilizar pedido para retirada":"Embalar pedido",
    "Realizar entrega ao cliente":"Disponibilizar pedido para retirada",
}

def add_unique(index, k, val):
    if k in index:
        raise ValueError(f"Linha duplicada: {k}")
    index[k] = val

def read_source():
    w = load_workbook(SOURCE, read_only=True, data_only=True)
    resource, process, ends, tasks = {}, {}, {}, {}
    for excel_row, r in enumerate(w["Recursos"].values, 1):
        if excel_row == 1:
            assert r[:3] == ("Recurso","Cenário","Utilização")
            continue
        label, scenario, percent, *_ = r
        add_unique(resource, (*key(scenario),label), numeric(percent))
    for excel_row, row in enumerate(w["Xis Comeu Morreu"].values, 1):
        if excel_row == 1:
            assert row[:8] == ("Nome","Cenário","Tipo","Instâncias concluídas","Instâncias iniciadas","Tempo mín. (m)","Tempo máx. (m)","Tempo méd. (m)")
            continue
        name, label, kind, *values = row
        k = key(label)
        vals = list(map(numeric, values))
        if kind == "Processo":
            add_unique(process,k,vals)
        elif kind == "Finalizar evento":
            add_unique(ends,(*k,name),vals[0])
        elif kind == "Atividade":
            add_unique(tasks,(*k,name),vals)
    w.close()
    return process, ends, resource, tasks

def consolidate(process, ends, resources, tasks):
    results, detail = [], []
    keys = [(s,r) for s in SCENARIOS.values() for r in range(1,31)]
    assert set(keys) == set(process)
    assert len(ends) == len(resources) == 270 and len(tasks) == 1440
    for s,r in keys:
        k = (s,r)
        done, started, minimum, maximum, avg, total, _, _, _, _, wait_total, _ = process[k]
        finals = {alias:ends[(*k,name)] for name,alias in FINAL.items()}
        utilization = {alias:resources[(*k,name)] for name,alias in RESOURCES.items()}
        assert started == (25 if s=="Normal" else 41) and 0 <= done <= started
        assert sum(finals.values()) == done and all(x>=0 for x in finals.values())
        assert all(0 <= x <= 100 for x in utilization.values())
        busy = (28.25*finals["entregues"]+4*finals["pagamento_invalido"]+5.75*finals["recusados"])/done
        assert 0 <= busy <= avg+1e-8 and 0 <= minimum <= avg <= maximum
        assert total+1e-8 >= avg*done
        pending = Counter()
        for t,area in GROUP.items():
            completed, entered, tmin, tmax, tmean, ttotal, wmin, wmax, wmean, wsd, wtotal, _ = tasks[(*k,t)]
            assert all(v is None or v >= 0 for v in tasks[(*k,t)])
            assert 0 <= completed <= entered
            if wmean is not None: assert wmin <= wmean <= wmax+1e-8
            if completed and tmean is not None:
                assert tmin <= tmean <= tmax+1e-8 and isclose(tmean*completed, ttotal, abs_tol=1e-8)
            pending[area] += entered-completed
            detail.append(dict(cenario=s,replicacao=r,atividade=t,area=area,iniciadas_na_atividade=entered,concluidas=completed,
                abertas_no_elemento=entered-completed,tempo_medio_elemento_min=tmean,tempo_total_elemento_min=ttotal,
                espera_media_min=wmean,espera_maxima_min=wmax,espera_total_min=wtotal,espera_dp_bizagi_min=wsd))
        unlocated = started-done-sum(pending.values())
        assert unlocated >= 0, (k,pending,started-done)
        queue_at_cut = {task:tasks[(*k,previous)][0]-tasks[(*k,task)][1] for task,previous in PREDECESSOR.items()}
        assert all(x>=0 for x in queue_at_cut.values()) and sum(queue_at_cut.values())<=unlocated
        prep = tasks[(*k,"Preparar pedido")]
        conf = tasks[(*k,"Conferir pedido na cozinha")]
        delivery = tasks[(*k,"Realizar entrega ao cliente")]
        results.append(dict(cenario=s,replicacao=r,iniciadas=started,concluidas=done,**finals,em_andamento=started-done,
            conclusao_pct=100*done/started,entregas_pct=100*finals["entregues"]/started,
            ciclo_medio_min=avg,ciclo_minimo_min=minimum,ciclo_maximo_min=maximum,
            processamento_concluidas_min=busy,ciclo_menos_processamento_min=max(0,avg-busy),
            tempo_total_bizagi_min=total,espera_total_processo_min=wait_total,**utilization,
            espera_media_conferir_min=conf[8],espera_max_conferir_min=conf[7],
            espera_media_preparar_min=prep[8],espera_max_preparar_min=prep[7],
            espera_media_entrega_min=delivery[8],espera_max_entrega_min=delivery[7],
            abertas_cliente=pending["Cliente"],abertas_plataforma=pending["Plataforma"],abertas_atendente=pending["Atendente"],
            abertas_cozinha=pending["Cozinha"],abertas_entrega=pending["Entrega"],abertas_sem_localizacao=unlocated-sum(queue_at_cut.values()),
            aguardando_cozinha_no_corte=sum(queue_at_cut[t] for t in PREDECESSOR if GROUP[t]=="Cozinha"),
            aguardando_entrega_no_corte=queue_at_cut["Realizar entrega ao cliente"]))
    return results,detail

def describe(results):
    cols=list(results[0])[2:]
    summary, comparisons, weights = [], [], []
    groups={s:[r for r in results if r["cenario"]==s] for s in SCENARIOS.values()}
    means={}
    for s,rows in groups.items():
        means[s]={}
        for k in cols:
            v=[r[k] for r in rows if r[k] is not None]
            if not v: continue
            m=mean(v)
            means[s][k]=m
            summary.append(dict(cenario=s,indicador=k,n=len(v),media=m,mediana=median(v),
                dp_amostral=stdev(v) if len(v)>1 else None,minimo=min(v),maximo=max(v)))
        started=sum(r["iniciadas"] for r in rows)
        completed=sum(r["concluidas"] for r in rows)
        delivered=sum(r["entregues"] for r in rows)
        weights.append(dict(cenario=s,iniciadas_total=started,concluidas_total=completed,entregues_total=delivered,
            conclusao_media_replicas_pct=means[s]["conclusao_pct"],conclusao_combinada_pct=100*completed/started,
            entregas_media_replicas_pct=means[s]["entregas_pct"],entregas_combinadas_pct=100*delivered/started,
            ciclo_media_replicas_min=means[s]["ciclo_medio_min"],
            ciclo_ponderado_concluidas_min=sum(r["ciclo_medio_min"]*r["concluidas"] for r in rows)/completed))
    for first,second in (("Normal","Pico"),("Pico","Otimizada"),("Normal","Otimizada")):
        for metric in cols:
            a,b=means[first][metric],means[second][metric]
            unit="p.p." if metric.endswith("_pct") else "min" if metric.endswith("_min") else "pedidos"
            comparisons.append(dict(origem=first,destino=second,indicador=metric,media_origem=a,media_destino=b,
                diferenca=b-a,unidade_diferenca=unit,variacao_relativa_pct=100*(b-a)/a if a else None))
    return summary,comparisons,weights

def compare_persisted(process, ends, resources, tasks):
    labels=list(SCENARIOS.values())
    source=ROOT/"resultados-originais"/"preexistente-etapa-02.xml"
    out=[]
    scenario_ids = {
        "Scenario_12effe71-598c-49b8-8f41-29870832103a":"Normal",
        "Scenario_7234be2c-745b-4e4b-a1bf-3307e14e12d5":"Pico",
        "Scenario_19e36902-476a-4155-8d71-4e0426c5bfa4":"Otimizada",
    }
    for item in ET.parse(source).getroot():
        s=scenario_ids[item.attrib["scenarioId"]]
        data=ET.fromstring(item.text)
        node={x.get("friendlyName"):x[0] for x in data.findall(".//element") if x.get("friendlyName")}
        node.update({x.get("name"):x[0] for x in data.find("elements") if x.get("name") in RESOURCES})
        p=node["Xis Comeu Morreu"]
        nums=[float(p.get(n)) for n in ("numberOfProcessesCompleted","numberOfProcessesStarted","minimumTime","maximumTime","averageTime")]
        matches=[]
        for r in range(1,31):
            k=(s,r)
            if not all(isclose(a,b,abs_tol=1e-8) for a,b in zip(nums,process[k][:5])): continue
            if any(ends[(*k,f)] != int(node[f].get("numberCompleted")) for f in FINAL): continue
            if any(abs(resources[(*k,x)]-100*float(node[x].get("degreeOfUtilisation")))>0.005001 for x in RESOURCES): continue
            if any(not isclose(tasks[(*k,t)][idx],float(node[t].get(attr)),abs_tol=1e-8)
                for t in GROUP for idx,attr in ((7,"maximumTimeWaitingForResource"),(8,"averageTimeWaitingForResource"))): continue
            matches.append(r)
        queue={t:{a:numeric(node[t].get(a)) for a in ("averageNumberOfTokensWaitingForResource","maximumNumberOfTokensWaitingForResource","numberOfTokensWaitingToStart")} for t in GROUP}
        util={r:{a:float(node[r].get(a)) for a in ("totalTimeAvailable","totalTimeBusy","degreeOfUtilisation")} for r in RESOURCES}
        assert 30 in matches
        for t,previous in PREDECESSOR.items():
            cut=tasks[(s,30,previous)][0]-tasks[(s,30,t)][1]
            assert cut == queue[t]["numberOfTokensWaitingToStart"]
        completed_paths=sum(float(node[f].get("numberCompleted"))*dur for f,dur in zip(FINAL,(28.25,4,5.75)))
        assert isclose(completed_paths/nums[0],float(p.get("averageTimeBusy")),abs_tol=1e-8)
        out.append(dict(cenario=s,replicas_compativeis=matches,ciclo_medio=float(p.get("averageTime")),
            ciclo_max=float(p.get("maximumTime")),processamento_medio=float(p.get("averageTimeBusy")),
            processamento_max=float(p.get("maximumTimeBusy")),filas=queue,recursos=util))
    assert [row["cenario"] for row in out] == labels
    return out

def write_csv(name, rows):
    with (OUT/name).open("w",encoding="utf-8-sig",newline="") as f:
        writer=DictWriter(f,fieldnames=list(rows[0]),delimiter=";")
        writer.writeheader()
        writer.writerows({k:str(v).replace(".",",") if isinstance(v,float) else v for k,v in row.items()} for row in rows)

def main():
    raw = read_source()
    results, detail=consolidate(*raw)
    summary, compare, weights=describe(results)
    internal=compare_persisted(*raw)
    for name, rows in (
        ("resultados_por_replicacao.csv",results),("estatisticas_descritivas.csv",summary),
        ("comparacao_cenarios.csv",compare),("atividades_por_replicacao.csv",detail),("proporcoes_ponderadas.csv",weights)):
        write_csv(name,rows)
    print("SHA-256 XLSX",sha256(SOURCE.read_bytes()).hexdigest())
    print(json.dumps(weights,ensure_ascii=False))
    print(json.dumps({s:{r["indicador"]:r["media"] for r in summary if r["cenario"]==s} for s in SCENARIOS.values()},ensure_ascii=False))
    for q in internal:
        print(q["cenario"],q["replicas_compativeis"],"preparo",q["filas"]["Preparar pedido"],"chapista",q["recursos"]["Chapista"])
    for s in SCENARIOS.values():
        for t in ("Conferir pedido na cozinha","Preparar pedido","Embalar pedido","Disponibilizar pedido para retirada","Realizar entrega ao cliente"):
            x=[d for d in detail if d["cenario"]==s and d["atividade"]==t]
            print(s,t,mean(d["espera_media_min"] for d in x),max(d["espera_maxima_min"] for d in x),mean(d["espera_total_min"] for d in x))

if __name__ == "__main__":
    main()
