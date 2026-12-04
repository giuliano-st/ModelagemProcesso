import fs from "node:fs/promises";
import { createRequire } from "node:module";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const runtime = process.argv[2] ?? path.join(homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules");
const requireFromRuntime = createRequire(path.join(runtime, "resolver.cjs"));
const { Workbook, SpreadsheetFile } = await import(pathToFileURL(requireFromRuntime.resolve("@oai/artifact-tool")).href);
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../dados-consolidados");
const w = Workbook.create();
const summary = w.worksheets.add("Resumo");
const labels = {
  area:"Área", media:"Média", mediana:"Mediana", dp_amostral:"Desvio-padrão amostral",
  minimo:"Mínimo", maximo:"Máximo", n:"Observações válidas", media_origem:"Média de origem",
  media_destino:"Média de destino", diferenca:"Diferença", unidade_diferenca:"Unidade da diferença",
  variacao_relativa_pct:"Variação relativa (%)", iniciadas_total:"Total de iniciadas",
  concluidas_total:"Total de concluídas", entregues_total:"Total de entregas",
  conclusao_media_replicas_pct:"Conclusão média por réplica (%)", conclusao_combinada_pct:"Conclusão combinada (%)",
  entregas_media_replicas_pct:"Entrega média por réplica (%)", entregas_combinadas_pct:"Entrega combinada (%)",
  ciclo_media_replicas_min:"Ciclo médio por réplica (min)", ciclo_ponderado_concluidas_min:"Ciclo ponderado (min)",
  cenario:"Cenário", replicacao:"Replicação", iniciadas:"Pedidos iniciados", concluidas:"Concluídos",
  entregues:"Entregues", pagamento_invalido:"Pagamento inválido", recusados:"Recusados", em_andamento:"Em andamento no corte",
  ciclo_medio_min:"Ciclo médio (min)", ciclo_minimo_min:"Ciclo mínimo (min)", ciclo_maximo_min:"Ciclo máximo (min)",
  processamento_concluidas_min:"Processamento médio (min)", chapista_pct:"Uso Chapista (%)",
  entregador_pct:"Uso Entregador (%)", atendente_pct:"Uso Atendente (%)", entregas_pct:"Entregues / iniciados (%)",
  conclusao_pct:"Concluídos / iniciados (%)", espera_media_preparar_min:"Espera média no preparo (min)",
  espera_media_conferir_min:"Espera média na conferência (min)", espera_media_entrega_min:"Espera média na entrega (min)",
  aguardando_cozinha_no_corte:"Em fila na cozinha ao corte", aguardando_entrega_no_corte:"Em fila na entrega ao corte",
  abertas_sem_localizacao:"Abertas sem localização",
};
const prettify = key => labels[key] ?? key.replace(/_min$/, " (min)").replace(/_pct$/, " (%)").replaceAll("_", " ").replace(/^./, c => c.toUpperCase());
const number = s => /^-?\d+(,\d+)?(e[+-]?\d+)?$/i.test(s) ? Number(s.replace(",", ".")) : s || null;
async function read(file) {
  const lines = (await fs.readFile(path.join(root, file), "utf8")).replace(/^\uFEFF/, "").trimEnd().split(/\r?\n/);
  return lines.map(line => line.split(";").map(number));
}
function decorate(sheet, title, hs, rows, widths, subtitle = "") {
  const columns = hs.length;
  sheet.showGridLines = false;
  sheet.getRange("A:A").format.columnWidth = 2.83203125;
  const active = sheet.getRangeByIndexes(1, 1, rows + 5, columns);
  active.format.font = { name:"Helvetica Neue", size:10, color:"#162636" };
  active.format.verticalAlignment = "center";
  sheet.getRange("B2").values = [[title]];
  sheet.getRange("B2").format.font = { name:"Helvetica Neue", size:14, bold:true, color:"#233B50" };
  sheet.getRangeByIndexes(1,1,1,columns).format.borders = { bottom:{style:"thin",color:"#9BB2C2"} };
  sheet.getRange("B3").values = [[sheet.name]];
  if (subtitle) { sheet.getRange("B5").values=[[subtitle]]; sheet.getRange("B5").format.font.italic=true; }
  const header = sheet.getRangeByIndexes(5,1,1,columns);
  header.values=[hs];
  header.format.fill="#E8EEF3";
  header.format.font.bold=true;
  header.format.horizontalAlignment="center";
  header.format.wrapText=true;
  header.format.rowHeight=30;
  if (rows) {
    const body=sheet.getRangeByIndexes(6,1,rows,columns);
    body.format.rowHeight=14;
    body.setNumberFormat("0.00");
  }
  for (const [i,width] of widths.entries()) sheet.getRangeByIndexes(1,i+1,rows+5,1).format.columnWidth=width;
}
const configs = [
  ["Replicações","Indicadores por cenário e replicação","resultados_por_replicacao.csv"],
  ["Estatísticas","Estatísticas descritivas por cenário","estatisticas_descritivas.csv"],
  ["Comparações","Diferenças entre cenários","comparacao_cenarios.csv"],
  ["Proporções","Proporções combinadas e médias ponderadas","proporcoes_ponderadas.csv"],
  ["Atividades","Tempos e contagens por atividade","atividades_por_replicacao.csv"],
];
const indices = new Map();
for (const [name,title,file] of configs) {
  const sheet=w.worksheets.add(name);
  const [keys,...raw] = await read(file);
  const hs=keys.map(prettify);
  const rows=raw.map(row => row.map((v,j) => ["indicador","Indicador"].includes(keys[j]) && typeof v==="string" ? prettify(v) : v));
  const widths=hs.map((h,i) => i===0 ? 17 : keys[i]==="indicador" || keys[i]==="atividade" ? 47 : Math.min(29,Math.max(15,Math.ceil(h.length*.65))));
  decorate(sheet,title,hs,rows.length,widths,name==="Replicações" ? "Fonte: Bizagi Modeler 4.3.0.008, rodada-definitiva.xlsx" : "");
  sheet.getRangeByIndexes(6,1,rows.length,hs.length).values=rows;
  for (const key of ["replicacao","n","iniciadas","concluidas","entregues","em_andamento","iniciadas_na_atividade","abertas_no_elemento","pagamento_invalido","recusados","iniciadas_total","concluidas_total","entregues_total"]) {
    const i=keys.indexOf(key);
    if(i!==-1) sheet.getRangeByIndexes(6,i+1,rows.length,1).setNumberFormat("0");
  }
  if(rows.length>30) sheet.freezePanes.freezeRows(6);
  indices.set(name,keys);
}
const metrics = ["iniciadas","concluidas","entregues","em_andamento","conclusao_pct","entregas_pct","ciclo_medio_min","processamento_concluidas_min","espera_media_conferir_min","espera_media_preparar_min","aguardando_cozinha_no_corte","atendente_pct","chapista_pct","entregador_pct"];
decorate(summary,"Desempenho dos pedidos e entregas",["Indicador por turno","Normal","Pico","Otimizada"],metrics.length,[51,16,16,16],
  "Média de 30 replicações por cenário. Horizonte de 4 horas.");
summary.getRangeByIndexes(6,1,metrics.length,1).values=metrics.map(m=>[prettify(m)]);
function col(i){return i<26?String.fromCharCode(65+i):col(Math.floor(i/26)-1)+col(i%26);}
summary.getRangeByIndexes(6,2,metrics.length,3).formulas=metrics.map(m=>{
  const id=col(indices.get("Replicações").indexOf(m)+1);
  return [7,37,67].map(i=>"=AVERAGE('Replicações'!"+id+i+":"+id+(i+29)+")");
});
w.recalculate();
const vals=summary.getRange("C7:E20").values;
if (vals[0].join(",") !== "25,41,41" || Math.abs(vals[2][2]-30.5)>1e-8) throw new Error(JSON.stringify(vals));
const output=await SpreadsheetFile.exportXlsx(w);
const destination=path.join(root,"resultados_consolidados.xlsx");
await output.save(destination);
await fs.rm(destination+".inspect.ndjson",{force:true});
const previews=await fs.mkdtemp(path.join(tmpdir(),"xis-resultados-"));
for (const name of ["Resumo",...configs.map(c=>c[0])]){
  const img=await w.render({sheetName:name,range:name==="Resumo"?"A1:E20":"A1:H12",scale:1.3,format:"png"});
  await fs.writeFile(path.join(previews,name+".png"),new Uint8Array(await img.arrayBuffer()));
}
console.log(previews);
