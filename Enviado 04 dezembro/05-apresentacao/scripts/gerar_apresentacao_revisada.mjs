import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.dirname(here);
const deps = process.env.RUNTIME_NODE_MODULES ?? path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const presentationPackage = JSON.parse(await fs.readFile(path.join(deps,'@oai/artifact-tool/package.json'),'utf8'));
const relativeEntry = typeof presentationPackage.exports['.'] === 'string' ? presentationPackage.exports['.'] : presentationPackage.exports['.'].import ?? presentationPackage.exports['.'].default ?? presentationPackage.module;
const {Presentation,PresentationFile,FileBlob} = await import(pathToFileURL(path.join(deps,'@oai/artifact-tool',relativeEntry)).href);
const skill = process.env.PRESENTATION_SKILL ?? path.join(process.env.USERPROFILE,'.codex/plugins/cache/openai-primary-runtime/presentations/26.1204.10027/skills/presentations');
const {makeSpeakerNotesParagraphs, applyPresentationChartFont} = await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const data = JSON.parse(await fs.readFile(path.join(here,'dados_revisados.json'),'utf8'));
const notes = JSON.parse(await fs.readFile(path.join(here,'notas_revisadas.json'),'utf8'));
const base=path.join(out,'backup-versao-anterior/Apresentacao_Modelagem_Processos_Xis.pptx');
const p=await PresentationFile.importPptx(await FileBlob.load(base));
for(const previous of [...p.slides.items]) previous.delete();
const C={paper:'#F5F7F8',white:'#FFFFFF',ink:'#152A36',muted:'#425762',accent:'#11634F',peak:'#C47B38',peakInk:'#844615',warm:'#F7EADC',pale:'#DDEFE8',rule:'#D6E1E5',gray:'#E6EDF1',slate:'#78909C',dark:'#152A36',neutral:'#526D7B'};
const none={style:'solid',fill:'none',width:0};
const face='Arial';
const D=['Normal','Pico','Otimizada'];
const n=(x,d=2)=>x.toFixed(d).replace('.',',');
const v=(key)=>D.map(s=>data.medias[s][key]);
const row=(label,key,unit='')=>[label,...v(key).map(x=>n(x)+unit)];
const f=(key,column=1)=>n(Math.abs(data.comparacoes[key][column]));

function rect(s,x,y,w,h,color,name='Área'){
  return s.shapes.add({name,geometry:'rect',position:{left:x,top:y,width:w,height:h},fill:color,line:none});
}
function txt(s,value,x,y,w,h,opts={}){
  const {size=22,bold=false,color=C.ink,align='left',name='Texto',italic=false}=opts;
  const b=s.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:none});
  b.text=value;
  b.text.style={typeface:face,fontSize:size+'pt',bold,italic,color,alignment:align,verticalAlignment:'middle',wrap:'none',autoFit:'none',insets:0};
  return b;
}
function footer(s,i,source=''){
  if(source)txt(s,source,64,664,1116,25,{size:11,color:C.muted,name:'Fonte'});
  if(i!==1)txt(s,String(i).padStart(2,'0'),1170,664,45,25,{size:11,color:C.muted,align:'right',name:'Número'});
}
function slide(i,title,subtitle='',source=''){
  const s=p.slides.add();
  s.background.fill=C.paper;
  if(title)txt(s,title,64,36,1152,68,{size:35,bold:true,name:'Title'});
  if(subtitle)txt(s,subtitle,66,105,1145,36,{size:22,color:C.muted,name:'Subtitle'});
  footer(s,i,source);
  if(notes[i-1])s.speakerNotes.text=makeSpeakerNotesParagraphs({cues:notes[i-1].cues,sources:notes[i-1].sources});
  return s;
}
function table(s,rows,x,y,widths,rh,{size=19,focus={}}={}){
  const h=rh*rows.length;
  const t=s.tables.add({rows:rows.length,columns:widths.length,left:x,top:y,width:widths.reduce((a,b)=>a+b,0),height:h,columnWidths:widths,values:rows});
  t.styleOptions={headerRow:false,firstColumn:false,bandedRows:false};
  t.borders.assign({style:'solid',fill:C.rule,width:0.65});
  rows.forEach((r,i)=>{
    t.rows[i].height=rh;
    r.forEach((_,j)=>{
      const cell=t.getCell(i,j);
      const emphasized=focus[i]?.includes(j);
      cell.fill=i===0?C.dark:emphasized?C.pale:i%2?C.white:'#F1F5F7';
      cell.text.style={typeface:face,fontSize:size+'pt',alignment:j===0?'left':'center',verticalAlignment:'middle',bold:i===0||emphasized,color:i===0?C.white:C.ink,insets:{left:12,right:12,top:2,bottom:2}};
    });
  });
  return t;
}
async function pic(s,file,x,y,w,h,alt) {
  const bytes=await fs.readFile(path.join(out,'figuras-revisadas',file));
  s.images.add({name:file,blob:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),contentType:file.endsWith('.jpg')?'image/jpeg':'image/png',fit:'contain',alt,position:{left:x,top:y,width:w,height:h}});
}
function rule(s,x,y,w){rect(s,x,y,w,1,C.rule,'Divisor');}
function box(s,text,x,y,w,h,kind='neutral',size=20){
  rect(s,x,y,w,h,kind==='yes'?C.pale:kind==='dark'?C.dark:C.gray,'Etapa');
  txt(s,text,x+10,y+3,w-20,h-6,{size,bold:true,align:'center',color:kind==='dark'?C.white:kind==='yes'?C.accent:C.ink});
}
function arrow(s,x1,x2,y){
  s.shapes.add({name:'Sentido do fluxo',geometry:'rightArrow',position:{left:x1,top:y-8,width:x2-x1,height:16},fill:C.slate,line:none});
}
function down(s,x,y1,y2){
  s.shapes.add({name:'Sentido do fluxo',geometry:'downArrow',position:{left:x-8,top:y1,width:16,height:y2-y1},fill:C.slate,line:none});
}
function item(s,head,detail,x,y,w){
  txt(s,head,x,y,w,41,{size:22,bold:true});
  txt(s,detail,x,y+44,w,58,{size:19,color:C.muted});
}
const src='Fonte: rodada-definitiva.xlsx, exportação nativa do Bizagi, etapa 03';
const bpmn='Fonte: BPMN revisado, exportação nativa do Bizagi, etapa 02';
const scenarios=['Normal','Pico','Operação otimizada'];
const shades=[C.slate,C.peak,C.accent];
const tints=[C.gray,C.warm,C.pale];
function block(s,text,x,y,w,h,{fill=C.white,color=C.ink,size=21}={}){
  const shape=rect(s,x,y,w,h,fill,text.replaceAll('\n',' '));
  shape.text=text;
  shape.text.style={typeface:face,fontSize:size+'pt',bold:true,color,alignment:'center',verticalAlignment:'middle',wrap:'none',autoFit:'none',insets:0};
  return shape;
}
function link(s,a,b,fromSide,toSide,arrowhead=false,double=false){
  return s.shapes.connect(a,b,{kind:'straight',fromSide,toSide,line:{style:'solid',fill:'#556E7A',width:2.25},...(arrowhead?{tail:{type:'triangle',width:'med',length:'med'}}:{}),...(double?{head:{type:'triangle',width:'med',length:'med'}}:{})});
}
function bars(s,categories,keys,x,y,w,h,{percent=false,max,step,label=16}){
  const fmt=percent?'0.00%':'0.00';
  const chart=s.charts.add('bar',{position:{left:x,top:y,width:w,height:h},categories,
    series:D.map((key,i)=>({name:scenarios[i],values:keys.map(k=>data.medias[key][k]/(percent?100:1)),fill:shades[i],valuesFormatCode:fmt})),
    barOptions:{direction:'column',grouping:'clustered',gapWidth:35},
    hasLegend:true,legend:{position:'top',textStyle:{fontSize:'17pt'}},
    xAxis:{textStyle:{fontSize:'17pt'}},
    yAxis:{min:0,max,majorUnit:step,numberFormatCode:percent?'0%':'0',textStyle:{fontSize:'14pt'},majorGridlines:{style:'solid',fill:C.rule,width:1}},
    dataLabels:{showValue:true,position:'outEnd',numberFormatCode:fmt,numberFormatSourceLinked:false,textStyle:{fontSize:label+'pt',bold:true}}
  });
  applyPresentationChartFont(chart,{fontFamily:face});
  return chart;
}
function stat(s,num,label,x,y,w,c=C.accent){
  txt(s,num,x,y,w,78,{size:51,bold:true,color:c});
  txt(s,label,x,y+80,w,57,{size:21,color:C.muted});
}
function tableAccent(t,rows,changes={}){
  shades.forEach((_,i)=>{
    const cell=t.getCell(0,i+1);
    cell.fill=tints[i];
    cell.text.color=C.ink;
    cell.text.bold=true;
  });
  for(const [r,c] of Object.entries(changes)){
    const cell=t.getCell(Number(r),c);
    cell.fill=tints[c-1];
    cell.text.bold=true;
  }
  return t;
}
function lines(s, entries,x,y,w,dy=50,size=19){
  entries.forEach((entry,i)=>txt(s,entry,x,y+i*dy,w,43,{size}));
}
let s=slide(1,'');
rect(s,0,0,20,720,C.accent,'Margem da capa');
rect(s,63,145,1149,2,C.rule);
txt(s,'Universidade Franciscana (UFN)',64,63,1100,39,{size:22,bold:true});
txt(s,'Sistemas de Informação  /  Modelagem de Processo',64,107,1100,32,{size:19,color:C.muted});
txt(s,'Modelagem e Análise do Processo\nde Pedidos e Entregas',64,172,1151,167,{size:47,bold:true,name:'Title'});
txt(s,'Xis Comeu Morreu',66,353,1148,69,{size:39,bold:true,color:C.accent,name:'Subtitle'});
rule(s,66,471,1148);
txt(s,'Gustavo Anibele e Giuliano Trevisan',66,500,1148,49,{size:24,bold:true});
txt(s,'Professor Herysson Rodrigues Figueiredo',66,555,1148,42,{size:22,color:C.muted});

s=slide(2,'O que acontece quando chegam mais pedidos?','O horário de pico é uma situação hipotética do estudo');
const flow=['Pedido\ndigital','Autorização do\npagamento','Aceite','Produção','Entrega'];
const fboxes=flow.map((v,i)=>block(s,v,64+i*236,217,207,91,{fill:i===3?C.pale:C.white,size:20}));
for(let i=0;i<4;i++)link(s,fboxes[i],fboxes[i+1],'right','left',true);
txt(s,'Como o aumento da demanda afeta a capacidade\nde atendimento e quais ajustes podem melhorar\no desempenho?',64,375,1152,158,{size:30,bold:true});
txt(s,'Premissas acadêmicas e operação real ainda sem validação em campo.',65,582,1140,40,{size:21,color:C.muted});

s=slide(3,'Objetivos do estudo');
[
 ['Modelar o processo','Representar papéis e decisões em BPMN.'],
 ['Simular a demanda','Comparar condições normais e de pico.'],
 ['Localizar restrições','Identificar filas, atrasos e uso dos recursos.'],
 ['Avaliar uma melhoria','Medir o efeito de um segundo chapista.'],
].forEach(([a,b],i)=>{
  const x=64+i%2*600,y=173+Math.floor(i/2)*205;
  rect(s,x,y,550,3,i===3?C.accent:C.rule);
  txt(s,a,x,y+24,550,56,{size:28,bold:true,color:i===3?C.accent:C.ink});
  txt(s,b,x,y+87,552,48,{size:21,color:C.muted});
});

s=slide(4,'Visão geral do BPMN','',bpmn);
rect(s,63,97,1154,555,C.white,'Fundo da figura');
await pic(s,'bpmn-amplo.png',64,97,930,555,'BPMN original com cinco raias, dois gateways e três fins. Somente margem inferior aparada');
for(const [i,text] of ['Cliente','Plataforma','Atendente','Cozinha','Entregador'].entries()){
  const y=141+i*101;
  rule(s,935,y+28,61);
  txt(s,text,1004,y,190,56,{size:20,bold:i===3,color:i===3?C.accent:C.ink});
}

s=slide(5,'Do pedido ao pagamento autorizado','Ampliação do BPMN original',bpmn);
await pic(s,'bpmn-pagamento.png',61,153,895,460,'Início, registro, gateway exclusivo e pagamento inválido');
const calls=[
 ['01','Selecionar e enviar','Cliente inicia o pedido.'],
 ['02','Registrar e autorizar','A autorização é provisória.'],
 ['03','Decidir o caminho','Autorizado: segue à lancheria.\nInválido: cliente é avisado.'],
];
calls.forEach(([num,h,d],i)=>{
  const y=185+i*144;
  txt(s,num,960,y,41,32,{size:16,bold:true,color:C.accent});
  txt(s,h,960,y+31,254,38,{size:18,bold:true});
  txt(s,d,960,y+72,254,48,{size:14.5,color:C.muted});
});

s=slide(6,'Do aceite ao fim do pedido','Ampliações em ordem de leitura',bpmn);
txt(s,'1. Análise, decisão e tarefas da cozinha',64,149,778,37,{size:20,bold:true});
await pic(s,'bpmn-aceite-cozinha.png',64,195,760,429,'Gateway de aceite, aviso de recusa e tarefas de cozinha');
txt(s,'Se recusado: fim do pedido',859,145,354,36,{size:17,bold:true,color:C.peakInk});
await pic(s,'bpmn-recusa.png',855,183,360,114,'Evento final de pedido recusado pela lancheria');
txt(s,'2. Entrega',859,304,356,34,{size:18,bold:true,color:C.accent});
await pic(s,'bpmn-entrega.png',855,338,360,118,'Atividade de entrega ao cliente');
txt(s,'3. Recebimento e fim',859,466,356,34,{size:18,bold:true,color:C.accent});
await pic(s,'bpmn-recebimento.png',855,500,360,134,'Receber entrega e evento final de pedido entregue');

s=slide(7,'Metodologia de simulação','Bizagi Modeler 4.3.0.008, nível 3 de análise de recursos','Fonte: propriedades do cenário de pico, captura real da etapa 03');
[['3','cenários'],['90','replicações'],['4 h','por turno']].forEach(([k,l],i)=>stat(s,k,l,64+i*229,184,218));
rule(s,64,345,683);
lines(s,['30 replicações computacionais por cenário','Semente 7 e limite de 200 instâncias','Tempos e probabilidades estimados'],64,376,690,53,22);
txt(s,'Configuração de horizonte, replicações e semente',64,576,690,41,{size:16,color:C.muted});
await pic(s,'configuracao-ampliada.png',781,151,433,491,'Recorte autêntico das propriedades do cenário de pico com duração, replicações e semente');

s=slide(8,'Configuração dos cenários','As demais condições foram mantidas em cada comparação','Fonte: configuração BPSim do modelo da etapa 03');
const setup=[['Parâmetro',...scenarios],['Intervalo entre pedidos','10 min','6 min','6 min'],['Atendentes','1','1','1'],['Chapistas','1','1','2'],['Entregadores','2','2','2'],['Horizonte','4 h','4 h','4 h'],['Replicações','30','30','30']];
tableAccent(table(s,setup,64,160,[445,205,205,297],55,{size:20}),setup,{1:2,3:3});
txt(s,'Autorização: 95%   /   Aceite entre os autorizados: 90%',64,568,1149,51,{size:22,bold:true});

s=slide(9,'Mais pedidos não significaram mais entregas','Pedidos por turno, médias de 30 replicações por cenário',src);
bars(s,['Pedidos iniciados','Pedidos entregues'],['iniciadas','entregues'],62,158,825,452,{max:50,step:10});
rect(s,909,185,306,372,C.warm,'Comparação normal e pico');
txt(s,'Normal a Pico',929,203,265,43,{size:23,bold:true,color:C.peakInk});
txt(s,'+'+n(data.normal_pico.iniciadas[1],0)+'%',929,252,265,79,{size:54,bold:true,color:C.peakInk});
txt(s,'pedidos iniciados',932,330,259,39,{size:21});
txt(s,'−'+n(Math.abs(data.normal_pico.entregues[1]))+'%',929,384,265,79,{size:49,bold:true,color:C.peakInk});
txt(s,'pedidos entregues',932,468,259,43,{size:21});

s=slide(10,'Por que a cozinha não suporta o pico?','Demanda aceita esperada e capacidade nominal, em pedidos por hora','Fonte: cálculo teórico com as premissas do relatório, p. 6');
const maxQ=12, xs=296, barW=460, peakLoad=100*data.teoria[1][0]/data.teoria[1][1];
data.teoria.forEach(([a,b],i)=>{
  const top=202+i*138;
  txt(s,i===2?'Operação\notimizada':scenarios[i],64,top+10,224,64,{size:20,bold:true});
  rect(s,xs,top,barW*a/maxQ,23,shades[i],'Demanda aceita '+scenarios[i]);
  rect(s,xs,top+39,barW*b/maxQ,23,tints[i],'Capacidade nominal '+scenarios[i]);
  txt(s,n(a),xs+8+barW*a/maxQ,top-5,81,32,{size:18,bold:true});
  txt(s,n(b),xs+8+barW*b/maxQ,top+34,81,32,{size:18,bold:true});
});
rect(s,64,160,19,19,C.neutral);txt(s,'Demanda aceita esperada',90,151,290,36,{size:16,color:C.muted});
rect(s,393,160,19,19,C.gray);txt(s,'Capacidade nominal',420,151,263,36,{size:16,color:C.muted});
rect(s,883,181,331,433,C.warm,'Carga teórica no pico');
txt(s,n(Math.round((peakLoad+1e-9)*100)/100)+'%',903,207,287,85,{size:48,bold:true,color:C.peakInk});
txt(s,'carga teórica no pico',905,292,287,40,{size:21,bold:true});
txt(s,'Demanda aceita esperada\n÷ capacidade nominal',905,350,288,72,{size:19,color:C.muted});
rule(s,905,448,282);
txt(s,'10,5 min de cozinha\npor pedido aceito',905,470,285,75,{size:22,bold:true});

s=slide(11,'A fila confirma o gargalo no pico','Utilização simulada do tempo disponível por função',src);
bars(s,['Atendente','Chapistas','Entregadores'],['atendente_pct','chapista_pct','entregador_pct'],63,151,854,449,{percent:true,max:1.12,step:.25,label:14});
txt(s,'96,86%',944,182,266,62,{size:40,bold:true,color:C.peakInk});
txt(s,'chapista no pico\n17,73 pedidos na fila\nda cozinha ao final',946,249,263,94,{size:18});
rule(s,944,367,269);
txt(s,'78,16%',944,378,266,65,{size:40,bold:true,color:C.accent});
txt(s,'entregadores com dois\nchapistas, sem espera\nregistrada na entrega',946,447,263,99,{size:18});
txt(s,'Fila ao final do turno e utilização conjunta por função.',65,603,1150,39,{size:16,color:C.muted});

s=slide(12,'TO-BE: dois chapistas no pico','41 pedidos iniciados em ambos os cenários. A sequência do BPMN foi mantida.',src);
[['AS-IS no pico','1 chapista','Pico',C.warm,C.peakInk],['TO-BE no pico','2 chapistas','Otimizada',C.pale,C.accent]].forEach(([h,staff,k,fill,ink],i)=>{
  const x=64+i*592;
  rect(s,x,158,560,263,fill,'Comparação '+h);
  rect(s,x,158,560,5,i===0?C.peak:C.accent);
  txt(s,h,x+23,176,512,39,{size:21,bold:true,color:ink});
  txt(s,staff,x+23,216,512,50,{size:29,bold:true});
  txt(s,'1 atendente e 2 entregadores',x+23,266,512,34,{size:19});
  txt(s,n(data.medias[k].entregues)+' entregas por turno',x+23,310,512,47,{size:30,bold:true,color:ink});
  txt(s,n(data.medias[k].ciclo_medio_min)+' min de ciclo médio das concluídas',x+23,362,512,37,{size:19});
});
for(const [i,num,label] of [[0,'+16','entregas por turno'],[1,'+'+f('entregues')+'%','nas entregas'],[2,'−'+f('ciclo_medio_min')+'%','no ciclo médio']]){
  const x=64+i*391;
  txt(s,num,x,429,365,65,{size:36,bold:true,color:C.accent,align:'center'});
  txt(s,label,x,496,365,36,{size:18,align:'center'});
}
rule(s,65,545,1148);
txt(s,'Espera no preparo: 17,57 para 0,00 min',65,552,1147,38,{size:20});
txt(s,'Pedidos em andamento ao final: 20,47 para 4,47',65,589,1147,38,{size:20});

s=slide(13,'Arquitetura conceitual do sistema','Proposta de implementação futura','Fonte: adaptação da seção 7 do relatório acadêmico');
const clients=[block(s,'Interface de\npedidos',64,176,285,76),block(s,'Autorização de\npagamentos',64,322,285,76),block(s,'Banco relacional',64,468,285,76)];
const api=block(s,'API de pedidos',476,172,316,392,{fill:C.dark,color:C.white,size:27});
const sys=['Painel de atendimento','Painel da cozinha','Painel de entregas','Painel de indicadores'];
const terminals=sys.map((k,i)=>block(s,k,929,167+105*i,287,74,{size:18.5}));
clients.forEach((x,i)=>link(s,x,api,'right','left',true,i>0));
terminals.forEach(e=>link(s,e,api,'left','right',true));
txt(s,'Acesso por perfil  /  Status e eventos com horário  /  Filas e capacidade operacional',64,587,1152,55,{size:19,bold:true,color:C.accent});

s=slide(14,'Limitações e suas consequências');
const limitations=[['Limitação','Consequência'],
 ['Tempos e probabilidades estimados','Resultados dependem das premissas.'],
 ['Chegadas em intervalos fixos','Variabilidade real fica simplificada.'],
 ['Retorno dos entregadores ausente','A disponibilidade logística pode ser superestimada.'],
 ['Custos fora do experimento','A viabilidade econômica permanece em aberto.'],
 ['Horizonte de quatro horas','Há pedidos em andamento ao final do turno.'],
 ['Operação sem validação em campo','A representatividade ainda precisa ser demonstrada.']];
table(s,limitations,64,127,[500,652],59,{size:19});
txt(s,'Sem ciclo exclusivo das entregas ou série temporal de filas nas 90 replicações.',65,558,1145,34,{size:17,color:C.muted});
txt(s,'A independência estatística entre replicações permanece sem confirmação.',65,596,1145,34,{size:17,color:C.muted});

s=slide(15,'Conclusão','Ajustar a capacidade da cozinha mudou o resultado do pico');
rect(s,64,171,1152,86,C.warm,'Efeito do aumento da demanda');
txt(s,'Com a mesma equipe, mais chegadas elevaram a fila e reduziram as entregas.',87,181,1113,64,{size:22,bold:true});
stat(s,'+'+f('entregues')+'%','nas entregas com o 2º chapista',65,286,550);
stat(s,'−'+f('ciclo_medio_min')+'%','no ciclo médio dos casos concluídos',646,286,567);
rule(s,64,476,1152);
txt(s,'Adoção real',65,503,1148,49,{size:24,bold:true});
txt(s,'Validar em campo, avaliar custos e acompanhar a capacidade de entrega.',65,560,1148,47,{size:22,color:C.muted});

s=slide(16,'Resultados consolidados','Apoio. Médias de 30 replicações por cenário.',src);
const full=[['Indicador',...scenarios],
 row('Pedidos iniciados','iniciadas'),row('Pedidos concluídos','concluidas'),row('Pedidos entregues','entregues'),
 row('Entregues sobre iniciados','entregas_pct','%'),row('Pedidos em andamento ao final','em_andamento'),
 row('Pedidos aguardando na cozinha ao final','aguardando_cozinha_no_corte'),row('Ciclo médio das instâncias concluídas','ciclo_medio_min',' min'),
 row('Espera média no preparo','espera_media_preparar_min',' min'),row('Utilização do atendente','atendente_pct','%'),
 row('Utilização conjunta dos chapistas','chapista_pct','%'),row('Utilização conjunta dos entregadores','entregador_pct','%')];
tableAccent(table(s,full,64,152,[482,185,185,300],39,{size:16}),full);
txt(s,'O ciclo inclui entregas, recusas e encerramentos por pagamento inválido.',64,624,1149,31,{size:15,color:C.muted});

s=slide(17,'Tempos das 16 tarefas e gateways','Apoio. Tempos constantes e probabilidades estimadas.','Fonte: premissas de simulação da etapa 02 e Tabela 2 do relatório');
table(s,[['Raia e recurso','Tarefas e durações nominais'],
 ['Cliente / próprio pedido','Escolher itens (3 min), enviar (30 s), receber (15 s)'],
 ['Plataforma / automatizado','Registrar (0 s), verificar autorização (30 s), avisar inválido (0 s), enviar (0 s)'],
 ['Atendente / 1 unidade','Consultar (15 s), analisar (1 min), avisar recusa (30 s), enviar à cozinha (15 s)'],
 ['Cozinha / 1 chapista','Conferir (15 s), preparar (8 min), embalar (2 min), disponibilizar (15 s)'],
 ['Entrega / 1 entregador','Realizar entrega (12 min): retirada (1 min), deslocamento (10 min), entrega (1 min)']],
 64,153,[295,857],67,{size:16});
txt(s,'Pagamento: 95% autorizado, 5% inválido. Aceite entre autorizados: 90% aceito, 10% recusado.',64,576,1150,48,{size:18});

s=slide(18,'Cálculo da capacidade da cozinha','Apoio. Premissas de roteamento e tempo produtivo.','Fontes: relatório, p. 6, e exportação nativa da etapa 03');
lines(s,['Probabilidade de seguir à cozinha: 0,95 × 0,90 = 85,5%','Pico: 10 pedidos por hora × 85,5% = 8,55 pedidos aceitos por hora','Capacidade: 60 min ÷ 10,5 min por pedido × quantidade de chapistas'],64,158,1148,61,22);
const theory=[['Indicador',...scenarios],
 ['Demanda aceita esperada',...data.teoria.map(([a])=>n(a)+' /h')],
 ['Capacidade nominal',...data.teoria.map(([,b])=>n(b)+' /h')],
 ['Carga teórica','89,78%','149,63%','74,81%'],
 row('Utilização simulada dos chapistas','chapista_pct','%')];
tableAccent(table(s,theory,64,373,[480,186,186,300],47,{size:18}),theory,{3:2});

s=slide(19,'Resultados por replicação no XLSX','Apoio. Visualização autêntica do Excel após a exportação do Bizagi.',src);
await pic(s,'processo-xlsx.jpg',63,156,849,469,'Guia Xis Comeu Morreu do XLSX nativo aberto no Excel');
txt(s,'Guia do processo',937,212,270,45,{size:21,bold:true});
txt(s,'Amostra de linhas da\noperação normal com\niniciados, concluídos\ne tempos.',937,271,270,126,{size:19});

s=slide(20,'Uso de recursos e tempo de espera','Apoio. Captura do Bizagi e leitura do XLSX nativo.',src);
await pic(s,'recursos-bizagi.jpg',64,161,709,433,'Tela do Bizagi com percentuais por replicação na operação normal');
txt(s,'Utilização por replicação na tela do Bizagi',65,604,706,31,{size:16,color:C.muted});
rect(s,808,171,408,423,C.white,'Exemplo de espera');
txt(s,'Preparo no Pico',830,192,362,44,{size:23,bold:true});
txt(s,'Replicação 30, guia do processo',830,237,362,43,{size:17,color:C.muted});
txt(s,n(data.exemplo_preparo.espera_media_min,4)+' min',830,299,362,60,{size:34,bold:true,color:C.peakInk});
txt(s,'Espera média registrada',830,360,362,42,{size:19});
txt(s,n(data.exemplo_preparo.espera_maxima_min)+' min',830,423,362,60,{size:34,bold:true,color:C.peakInk});
txt(s,'Espera máxima registrada',830,487,362,42,{size:19});

s=slide(21,'Referências','Apoio');
const refs=[
 ['Figueiredo, Herysson Rodrigues','Modelagem e Análise de Processos de Negócio. Enunciado da avaliação, UFN.'],
 ['Bizagi','What if analysis. Documentação oficial do Bizagi Modeler.','https://help.bizagi.com/platform/en/what_if_analysis.htm'],
 ['Object Management Group','Business Process Model and Notation (BPMN), versão 2.0.2, 2014.','https://www.omg.org/spec/BPMN/2.0.2/'],
 ['Xis Comeu Morreu','Rodada definitiva do Bizagi (XLSX, etapa 03) e relatório acadêmico (etapa 04).']
];
refs.forEach(([h,d,url],i)=>{
 const y=153+i*121;
 txt(s,h,64,y,1152,38,{size:22,bold:true});
 txt(s,d,64,y+41,1152,36,{size:18.5,color:C.muted});
 if(url)txt(s,url,64,y+76,1150,29,{size:15,color:C.accent});
});

const target=process.argv[2]??path.join(out,'Apresentacao_Modelagem_Processos_Xis_Revisada.pptx');
await (await PresentationFile.exportPptx(p)).save(target);
console.log(target);
