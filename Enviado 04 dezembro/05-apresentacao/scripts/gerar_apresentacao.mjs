import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.dirname(here);
const deps = process.env.RUNTIME_NODE_MODULES ?? path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const presentationPackage = JSON.parse(await fs.readFile(path.join(deps,'@oai/artifact-tool/package.json'),'utf8'));
const relativeEntry = typeof presentationPackage.exports['.'] === 'string' ? presentationPackage.exports['.'] : presentationPackage.exports['.'].import ?? presentationPackage.exports['.'].default ?? presentationPackage.module;
const {Presentation,PresentationFile} = await import(pathToFileURL(path.join(deps,'@oai/artifact-tool',relativeEntry)).href);
const skill = process.env.PRESENTATION_SKILL ?? path.join(process.env.USERPROFILE,'.codex/plugins/cache/openai-primary-runtime/presentations/26.1204.10027/skills/presentations');
const {makeSpeakerNotesParagraphs, applyPresentationChartFont} = await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const data = JSON.parse(await fs.readFile(path.join(here,'dados_verificados.json'),'utf8'));
const notes = JSON.parse(await fs.readFile(path.join(here,'notas.json'),'utf8'));
const p=Presentation.create({slideSize:{width:1280,height:720}});
const C={paper:'#FAFBFC', white:'#FFFFFF', ink:'#162733', muted:'#475B65', accent:'#126653', pale:'#E2F1EB', rule:'#D6E0E5', gray:'#EAEFF2', slate:'#718593', dark:'#234151', neutral:'#465C6A'};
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
  if(subtitle)txt(s,subtitle,66,105,1145,36,{size:18,color:C.muted,name:'Subtitle'});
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
  const bytes=await fs.readFile(path.join(out,'figuras',file));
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
const biz='Fonte: exportação nativa do Bizagi, rodada definitiva da etapa 03';
let s=slide(1,'');
rect(s,65,130,8,318,C.accent,'Marca lateral');
txt(s,'Universidade Franciscana (UFN)',94,56,1090,38,{size:20,bold:true,color:C.dark});
txt(s,'Sistemas de Informação · Modelagem de Processo'.replace(' · ',' / '),94,96,1090,37,{size:18,color:C.muted});
txt(s,'Modelagem e Análise do Processo\nde Pedidos e Entregas',94,158,1115,157,{size:47,bold:true,name:'Title'});
txt(s,'Xis Comeu Morreu',95,332,1090,66,{size:38,bold:true,color:C.accent,name:'Subtitle'});
txt(s,'Professor Herysson Rodrigues Figueiredo',96,452,1120,37,{size:22});
txt(s,'Integrantes: [preencher nomes confirmados]',96,512,1120,40,{size:20,color:C.muted});
txt(s,'Data da apresentação: [confirmar data]',96,562,1120,39,{size:20,color:C.muted,italic:true});

s=slide(2,'O que muda quando chegam mais pedidos?');
const phases=[['Receber\npedido',64,202],['Autorizar\npagamento',303,204],['Analisar\ne aceitar',545,204],['Produzir\nna cozinha',787,204],['Entregar\nao cliente',1029,187]];
phases.forEach(([t,x,w],i)=>{box(s,t,x,208,w,102,i===3?'yes':'neutral',21);if(i<4)arrow(s,x+w+7,phases[i+1][1]-7,259);});
txt(s,'Como o aumento da demanda afeta a capacidade\nde atendimento e quais ajustes melhoram o desempenho?',64,385,1138,115,{size:29,bold:true,color:C.dark});
txt(s,'Estudo acadêmico com premissas estimadas e operação real ainda sem validação.',66,552,1138,38,{size:19,color:C.muted});

s=slide(3,'Objetivos do estudo');
const objectives=[
  ['Modelar o fluxo','Representar tarefas, responsáveis e decisões em BPMN.'],
  ['Simular a demanda','Comparar operação normal, pico e operação otimizada.'],
  ['Identificar restrições','Interpretar filas, atrasos e ocupação dos recursos.'],
  ['Avaliar uma melhoria','Medir o efeito de um segundo chapista no pico.'],
];
objectives.forEach(([h,d],i)=>{
  const y=160+i*110;
  txt(s,h,64,y,415,38,{size:24,bold:true,color:i===3?C.accent:C.ink});
  txt(s,d,490,y,720,38,{size:21,color:C.muted});
  rule(s,64,y+61,1152);
});

s=slide(4,'BPMN revisado do processo AS-IS','','Fonte: diagrama original exportado pelo Bizagi Modeler na etapa 02');
rect(s,62,114,880,530,C.white,'Área do diagrama');
await pic(s,'BPMN_revisado.png',62,114,880,530,'Diagrama revisado completo da Xis Comeu Morreu');
txt(s,'Cinco raias',957,170,235,47,{size:22,bold:true,color:C.accent});
['Cliente','Plataforma','Atendente','Cozinha','Entregador'].forEach((t,i)=>txt(s,t,957,225+i*50,240,41,{size:22}));
txt(s,'Ampliações nos slides 14 e 15',957,516,250,50,{size:13,color:C.muted});

s=slide(5,'Dois pontos de decisão, três desfechos','Síntese do processo','Fonte: BPMN revisado da etapa 02 e regras de negócio do relatório');
const positions=[[64,177],[280,212],[533,212],[785,204],[1027,189]];
const steps=['Pedido\ndigital','Pagamento\nautorizado?','Pedido aceito\npela lancheria?','Produzir\ne entregar','Pedido\nentregue'];
steps.forEach((t,i)=>{
  const [x,w]=positions[i];
  box(s,t,x,231,w,100,[1,2].includes(i)?'dark':i===4?'yes':'neutral',20);
  if(i<4)arrow(s,x+w+6,positions[i+1][0]-6,281);
});
txt(s,'Sim',496,232,36,30,{size:13,align:'center'});
txt(s,'Sim',749,232,36,30,{size:13,align:'center'});
[1,2].forEach(i=>{
  const [x,w]=positions[i];
  down(s,x+w/2,333,435);
  txt(s,'Não',x+w/2+18,373,60,33,{size:15,color:C.muted});
  box(s,i===1?'Pagamento\ninválido':'Pedido\nrecusado',x,446,w,90,'neutral',20);
});

s=slide(6,'Como a simulação foi executada','Bizagi Modeler 4.3.0.008, nível 3 de análise de recursos','Fonte: propriedades do cenário de pico e execução definitiva no Bizagi');
[['3','cenários'],['90','replicações'],['4 h','por turno']].forEach(([number,label],i)=>{
  const x=64+i*204;
  txt(s,number,x,212,185,91,{size:52,bold:true,color:C.accent});
  txt(s,label,x,307,192,38,{size:20});
});
rule(s,64,386,595);
txt(s,'30 replicações por cenário\nSemente 7 e limite de 200 instâncias\nTempos e probabilidades estimados',64,409,610,142,{size:22});
await pic(s,'Configuracao_pico.jpg',695,164,521,433,'Captura original das propriedades do cenário de pico');
txt(s,'Configuração registrada no Bizagi',695,608,521,32,{size:15,color:C.muted,align:'center'});

s=slide(7,'Configuração dos cenários','Os tempos e as demais premissas foram mantidos entre os cenários.','Fonte: parâmetros BPSim do BPM da etapa 03, conferidos no relatório');
table(s,[['Parâmetro',...D],['Intervalo entre pedidos','10 min','6 min','6 min'],['Atendentes','1','1','1'],['Chapistas','1','1','2'],['Entregadores','2','2','2'],['Horizonte','4 h','4 h','4 h'],['Replicações','30','30','30']],64,162,[480,224,224,224],51,{focus:{1:[2,3],3:[3]}});
txt(s,'Normal a Pico: só o intervalo.  Pico a Otimizada: só a quantidade de chapistas.',64,535,1152,40,{size:19,bold:true,color:C.accent});
txt(s,'Pagamento autorizado: 95%.  Aceite entre os autorizados: 90%.',64,585,1152,40,{size:20});

s=slide(8,'No pico, mais chegadas e menos entregas','Médias de 30 replicações por cenário em turnos de 4 horas',biz);
table(s,[['Indicador',...D],row('Pedidos iniciados','iniciadas'),row('Pedidos entregues','entregues'),row('Em andamento ao corte','em_andamento'),row('Na fila da cozinha ao corte','aguardando_cozinha_no_corte'),row('Ciclo médio das concluídas','ciclo_medio_min',' min'),row('Espera média no preparo','espera_media_preparar_min',' min')],64,163,[510,214,214,214],60,{size:20,focus:{2:[3],4:[2],5:[2]}});
txt(s,'O ciclo inclui entregas, recusas e encerramentos por pagamento inválido.',64,602,1140,33,{size:16,color:C.muted});

s=slide(9,'A cozinha concentrou o gargalo do pico','Utilização média, em percentual do tempo disponível de cada recurso',biz);
const chart=s.charts.add('bar',{
  name:'Utilização dos recursos',
  position:{left:64,top:162,width:775,height:376},
  categories:['Atendente','Chapistas','Entregadores'],
  series:D.map((scenario,i)=>({name:scenario,values:['atendente_pct','chapista_pct','entregador_pct'].map(k=>data.medias[scenario][k]/100),valuesFormatCode:'0.00%',fill:[C.slate,C.dark,C.accent][i]})),
  barOptions:{direction:'column',grouping:'clustered',gapWidth:35},
  hasLegend:true,legend:{position:'top',textStyle:{fontSize:'15pt'}},
  xAxis:{textStyle:{fontSize:'16pt'}},
  yAxis:{min:0,max:1.1,majorUnit:.25,numberFormatCode:'0%',textStyle:{fontSize:'13pt'},majorGridlines:{style:'solid',fill:C.rule,width:1}},
  dataLabels:{showValue:true,position:'outEnd',numberFormatCode:'0.00%',numberFormatSourceLinked:false,textStyle:{fontSize:'12pt',bold:true}},
});
applyPresentationChartFont(chart,{fontFamily:face});
txt(s,'96,86%',867,174,343,66,{size:40,bold:true,color:C.accent});
txt(s,'ocupação do chapista no pico\ncom 17,73 em fila na cozinha\nao fim do turno',870,246,345,90,{size:17});
rule(s,870,352,333);
txt(s,'78,16%',867,365,343,67,{size:40,bold:true,color:C.accent});
txt(s,'ocupação dos entregadores\nna Otimizada, com espera\nregistrada igual a zero',870,438,345,90,{size:17});
txt(s,'A fila ao corte é uma medida no instante final. A utilização é conjunta por função.',64,587,1146,38,{size:16,color:C.muted});

s=slide(10,'TO-BE: dois chapistas durante o pico','41 pedidos iniciados por turno nos dois cenários. A sequência BPMN é mantida.', 'Fontes: rodada definitiva do Bizagi e comparação visual do relatório, p. 7');
await pic(s,'Comparacao_AS_IS_TO_BE.png',63,146,1155,342,'Comparação AS-IS e TO-BE produzida no relatório');
for(const [i,num,label] of [[0,'+16','entregas por turno'],[1,'+'+f('entregues')+'%','nas entregas'],[2,'−'+f('ciclo_medio_min')+'%','no ciclo médio das concluídas']]){
  const x=64+i*390;
  txt(s,num,x,499,365,58,{size:35,bold:true,color:C.accent,align:'center'});
  txt(s,label,x,557,365,36,{size:17,align:'center'});
}
txt(s,'Espera no preparo: 17,57 para 0,00 min.  Em andamento ao corte: 20,47 para 4,47.',64,608,1152,33,{size:17,bold:true,align:'center'});

s=slide(11,'Implementação conceitual do workflow','A proposta descreve uma aplicação web com API e banco relacional.','Fonte: proposta conceitual descrita na seção 7 do relatório');
box(s,'Interface de\npedidos',65,230,282,85,'neutral',22);
box(s,'API de gerenciamento\ndos pedidos',471,230,336,85,'dark',22);
box(s,'Autorização de\npagamentos',934,230,282,85,'neutral',22);
arrow(s,364,453,273);
arrow(s,823,916,273);
down(s,639,323,375);
box(s,'Banco de dados e histórico de status',382,384,514,69,'yes',20);
for(const [i,t] of ['Painel de\natendimento','Painel da\ncozinha','Painel de\nentregas','Monitoramento\nde indicadores'].entries())
  box(s,t,64+i*292,499,275,92,'neutral',19);
txt(s,'Painéis por perfil consultam a API e registram os eventos de cada etapa.',64,602,1152,34,{size:17,color:C.muted});

s=slide(12,'Limites do experimento','A adoção real exige validação em campo e análise econômica.');
item(s,'Premissas acadêmicas','Tempos constantes, probabilidades\nestimadas e chegadas fixas.',64,176,550);
item(s,'Capacidade logística','A entrega termina no cliente.\nO retorno à lancheria ficou fora.',657,176,551);
item(s,'Horizonte e indicadores','Quatro horas de observação. Ciclo exclusivo\ndas entregas e fila média indisponíveis.',64,326,568);
item(s,'Validação e custos','Representatividade, custos e independência\ndas replicações ainda sem confirmação.',657,326,560);
rect(s,64,522,1152,67,C.pale,'Condição para adoção');
txt(s,'Medir tempos, demanda e retorno dos entregadores antes de decidir o dimensionamento.',83,528,1115,56,{size:19,bold:true,color:C.accent});

s=slide(13,'Conclusão','O desempenho melhorou quando a capacidade da cozinha acompanhou a demanda.');
const conclusions=[
  ['Pico com a mesma equipe','O aumento de pedidos elevou a espera e concentrou a fila na cozinha.'],
  ['Segundo chapista','A ampliação de capacidade reduziu o ciclo e aumentou as entregas.'],
  ['Aplicação real','Acompanhar a entrega, validar as estimativas e avaliar os custos.'],
];
conclusions.forEach(([h,d],i)=>{item(s,h,d,65,172+i*143,1135);if(i<2)rule(s,65,290+i*143,1148);});

s=slide(14,'BPMN ampliado: pedido e pagamento','Slide de apoio. Recorte do diagrama original.','Fonte: exportação nativa do Bizagi Modeler da etapa 02');
await pic(s,'BPMN_recorte_pagamento.png',64,153,1152,468,'Recorte ampliado do início, autorização de pagamento e encerramento antecipado');

s=slide(15,'BPMN ampliado: aceite, cozinha e entrega','Slide de apoio. Recortes do diagrama original.','Fonte: exportação nativa do Bizagi Modeler da etapa 02');
await pic(s,'BPMN_recorte_aceite_cozinha.png',64,154,773,484,'Recorte com análise do pedido, decisão de aceite e atividades da cozinha');
txt(s,'Entrega ao cliente',861,164,344,32,{size:17,bold:true,color:C.dark});
await pic(s,'BPMN_recorte_entrega.png',861,204,347,173,'Recorte da atividade de entrega');
txt(s,'Recebimento e fim',861,396,347,33,{size:17,bold:true,color:C.dark});
await pic(s,'BPMN_recorte_recebimento.png',861,431,347,181,'Recorte do recebimento do pedido e seu encerramento');

s=slide(16,'Tempos das atividades e gateways','Slide de apoio. Durações constantes e probabilidades estimadas.','Fonte: premissas do BPM revisado e Tabela 2 do relatório');
table(s,[
 ['Raia','Atividades e durações nominais'],
 ['Cliente','Escolher itens (3 min), enviar (30 s), receber entrega (15 s)'],
 ['Plataforma','Registrar (0 s), autorizar (30 s), avisar inválido (0 s), encaminhar (0 s)'],
 ['Atendente','Consultar (15 s), analisar (1 min), avisar recusa (30 s), encaminhar (15 s)'],
 ['Cozinha','Conferir (15 s), preparar (8 min), embalar (2 min), disponibilizar (15 s)'],
 ['Entregador','Realizar entrega (12 min: retirada 1 min, deslocamento 10 min, entrega 1 min)']
],64,159,[205,947],64,{size:17});
txt(s,'Gateway de pagamento: 95% autorizado, 5% inválido.',65,557,1145,41,{size:20});
txt(s,'Gateway de aceite: 90% aceito, 10% recusado entre os autorizados.',65,603,1145,40,{size:20});

s=slide(17,'Capacidade teórica e resultados adicionais','Slide de apoio. A carga teórica relaciona demanda esperada e capacidade nominal.','Fontes: cálculo de capacidade da seção 6 do relatório e rodada definitiva do Bizagi');
table(s,[['Indicador',...D],['Demanda aceita esperada, pedidos/h','5,13','8,55','8,55'],['Capacidade da cozinha, pedidos/h','5,71','5,71','11,43'],['Carga teórica da cozinha','89,78%','149,63%','74,81%'],row('Utilização observada dos chapistas','chapista_pct','%'),row('Entregues sobre iniciados','entregas_pct','%'),row('Pedidos concluídos','concluidas')],64,157,[552,200,200,200],56,{size:19});
txt(s,'Dois entregadores: capacidade nominal de 10 entregas/h, sem tempo de retorno.',64,582,1152,42,{size:20});

s=slide(18,'Evidências da rodada definitiva','Slide de apoio. Seleção dos cenários e confirmação de conclusão.', 'Fonte: capturas originais do Bizagi na etapa 03');
await pic(s,'Selecao_cenarios.jpg',63,173,669,412,'Seleção dos três cenários no Bizagi');
await pic(s,'Conclusao_motor.jpg',759,204,452,316,'Confirmação de conclusão da rodada no Bizagi');
txt(s,'Seleção dos cenários',64,594,669,32,{size:17,color:C.muted,align:'center'});
txt(s,'Análise concluída',759,594,452,32,{size:17,color:C.muted,align:'center'});

s=slide(19,'Referências','Slide de apoio');
const refs=[
 ['Figueiredo, Herysson Rodrigues','Modelagem e Análise de Processos de Negócio. Enunciado da avaliação, UFN.'],
 ['Bizagi','What if analysis. Documentação oficial do Bizagi Modeler.'],
 ['Object Management Group','Business Process Model and Notation (BPMN), versão 2.0.2, 2014.'],
 ['Xis Comeu Morreu','Rodada definitiva do Bizagi (XLSX, etapa 03) e relatório acadêmico (etapa 04).'],
];
refs.forEach(([h,d],i)=>{txt(s,h,64,162+i*113,1150,37,{size:22,bold:true,color:C.dark});txt(s,d,64,206+i*113,1150,37,{size:19,color:C.muted});});

const target=process.argv[2]??path.join(out,'Apresentacao_Modelagem_Processos_Xis.pptx');
await (await PresentationFile.exportPptx(p)).save(target);
console.log(target);

