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
const data = JSON.parse(await fs.readFile(path.join(here,'dados.json'),'utf8'));
const notes = JSON.parse(await fs.readFile(path.join(here,'notas.json'),'utf8'));
const base=path.join(out,'Apresentacao_Modelagem_Processos_Xis_Revisada.pptx');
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
  const bytes=await fs.readFile(path.join(out,'figuras-didatica',file));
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

const MOD='Fonte: BPMN revisado do grupo, exportação do Bizagi Modeler';
const SIM='Fonte: rodada-definitiva.xlsx, exportação nativa do Bizagi, etapa 03';
const REP='Fonte: relatório acadêmico, etapas 02 a 04';
const SC=['Normal','Pico','Operação otimizada'];
const PA=[C.slate,C.peak,C.accent];
const PT=[C.gray,C.warm,C.pale];
const lab={Normal:'Normal',Pico:'Pico',Otimizada:'Operação otimizada'};
const val=(s,k)=>data.medias[s][k];
const fmt=(s,k)=>n(val(s,k));
const diff=(k)=>f(k);
const mid=(s,text,x,y,w,h,size=20,fill=C.white,color=C.ink)=>{
  const shape=rect(s,x,y,w,h,fill,text.replaceAll('\n',' '));
  shape.text=text;
  shape.text.style={typeface:face,fontSize:size+'pt',bold:true,color,alignment:'center',verticalAlignment:'middle',wrap:'none',autoFit:'none',insets:0};
  return shape;
};
const copy=(s,text,x,y,w,h,opts={})=>txt(s,text,x,y,w,h,{size:21,...opts});
function connect(s,a,b,fromSide,toSide,{twoWay=false}={}){
  const tip={type:'triangle',width:'med',length:'med'};
  return s.shapes.connect(a,b,{kind:'straight',fromSide,toSide,line:{style:'solid',fill:'#527080',width:2},tail:tip,...(twoWay?{head:tip}:{})});
}
function band(s,msg,y=560,h=75,kind='neutral',size=20){
  rect(s,64,y,1152,h,kind==='pico'?C.warm:kind==='verde'?C.pale:C.gray,'Síntese explicativa');
  copy(s,msg,83,y+3,1116,h-6,{size,color:kind==='pico'?C.peakInk:kind==='verde'?C.accent:C.ink,bold:true});
}
function pair(s,head,body,x,y,w,{ink=C.ink,size=21}={}){
  copy(s,head,x,y,w,43,{size:23,bold:true,color:ink});
  copy(s,body,x,y+47,w,90,{size,color:C.muted});
}
function chart(s,keys,categories,selected,{left=64,top=168,width=785,height=375,max,step,percent=false}={}){
  const form=percent?'0.00%':'0.00';
  const pchart=s.charts.add('bar',{position:{left,top,width,height},categories,series:selected.map(k=>({
    name:lab[k],fill:PA[D.indexOf(k)],values:keys.map(m=>val(k,m)/(percent?100:1)),valuesFormatCode:form
  })),hasLegend:true,legend:{position:'top',textStyle:{fontSize:'17pt'}},
  barOptions:{direction:'column',grouping:'clustered',gapWidth:50},
  xAxis:{textStyle:{fontSize:'16pt'}},yAxis:{min:0,max,majorUnit:step,numberFormatCode:percent?'0%':'0',textStyle:{fontSize:'13pt'},majorGridlines:{style:'solid',fill:C.rule,width:1}},
  dataLabels:{showValue:true,position:'outEnd',numberFormatCode:form,numberFormatSourceLinked:false,textStyle:{fontSize:'16pt',bold:true}}});
  applyPresentationChartFont(pchart,{fontFamily:face});
}
const util=['atendente_pct','chapista_pct','entregador_pct'];
const functions=['Atendente','Chapistas','Entregadores'];
function headerColors(t,positions=[1,2,3]){
  for(const i of positions){const c=t.getCell(0,i);c.fill=PT[i-1];c.text.color=C.ink;c.text.bold=true;}
  return t;
}
let s=slide(1,'');
rect(s,0,0,18,720,C.accent,'Margem da capa');
copy(s,'Universidade Franciscana (UFN)',64,60,1140,43,{size:24,bold:true});
copy(s,'Sistemas de Informação  /  Modelagem de Processo',64,107,1140,38,{size:20,color:C.muted});
rule(s,64,159,1152);
copy(s,'Modelagem e Análise do Processo\nde Pedidos e Entregas',64,184,1152,163,{size:47,bold:true,name:'Title'});
copy(s,'Xis Comeu Morreu',64,351,1152,70,{size:39,bold:true,color:C.accent,name:'Subtitle'});
rule(s,64,467,1152);
copy(s,'Gustavo Anibele e Giuliano Trevisan',64,490,1152,53,{size:24,bold:true});
copy(s,'Professor Herysson Rodrigues Figueiredo',64,549,1152,50,{size:22,color:C.muted});

s=slide(2,'Da escolha do lanche à entrega','',REP);
copy(s,'Estudamos o atendimento de pedidos de uma lancheria por uma plataforma digital.\nCada pedido depende de decisões de pagamento e aceite, além do trabalho\ncoordenado entre atendimento, cozinha e entrega.',64,125,1152,121,{size:22});
const stages=['Pedido digital','Autorização\ndo pagamento','Aceite da\nlancheria','Produção','Entrega'];
const steps=stages.map((t,i)=>mid(s,t,64+i*236,290,208,93,19,i===3?C.pale:C.white));
for(let i=0;i<4;i++)connect(s,steps[i],steps[i+1],'right','left');
copy(s,'Escolhemos o setor alimentício porque ele reúne decisões automatizadas e trabalho\nhumano com recursos compartilhados. Mais pedidos exigem maior coordenação.',64,425,1152,87,{size:22});
band(s,'O fluxo é uma representação acadêmica com premissas estimadas.\nA correspondência com uma operação real ainda precisa de validação em campo.',549,83,'neutral',20);

s=slide(3,'O problema de capacidade','',REP);
copy(s,'A demanda mede quantos pedidos chegam em certo período. A capacidade mede\nquanto a equipe consegue atender. Se os pedidos chegam mais rápido do que\na equipe consegue atendê-los, surgem esperas, acúmulo e atrasos.',64,135,1152,132,{size:23});
rect(s,64,295,1152,124,C.gray,'Pergunta de pesquisa');
copy(s,'Como o aumento da demanda afeta a capacidade de atendimento\nda lancheria e qual alteração operacional melhora o desempenho?',86,304,1102,103,{size:26,bold:true});
copy(s,'Para responder, representamos o fluxo em uma notação de processos, simulamos\ncondições diferentes de demanda, localizamos a restrição e testamos um reforço\nde capacidade.',64,452,1152,125,{size:22});

s=slide(4,'Como ler o BPMN da lancheria','','Fonte: especificação BPMN 2.0.2 da OMG e BPMN revisado do grupo');
copy(s,'BPMN (Business Process Model and Notation) é uma notação gráfica que mostra\nquem faz cada atividade, em que ordem e quais decisões mudam o caminho do pedido.',64,121,1152,81,{size:22});
const symbols=[
 ['ellipse','Evento','Marca o início ou um encerramento.','#458445'],
 ['roundRect','Tarefa','Representa uma atividade executada.','#316A96'],
 ['diamond','Gateway exclusivo','Escolhe um único caminho conforme a condição.','#916C21'],
 ['rightArrow','Fluxo de sequência','Indica a ordem das atividades.','#405966'],
 ['rect','Raia','Agrupa as atividades de cada responsável.','#405966']
];
symbols.forEach(([geo,h,d,color],i)=>{
  const y=216+i*67;
  const w=geo==='rightArrow'||h==='Raia'?54:39;
  s.shapes.add({name:h,geometry:geo,position:{left:83,top:y+7,width:w,height:34},fill:geo==='rightArrow'?color:C.white,line:{style:'solid',fill:color,width:2}});
  copy(s,h,158,y,313,48,{size:21,bold:true});
  copy(s,d,492,y,718,48,{size:21});
});
band(s,'AS-IS é a situação de referência modelada. Ela serve para localizar problemas\ne comparar alternativas de melhoria.',570,73,'verde',20);

s=slide(5,'Quem faz o quê no atendimento do pedido?','',MOD);
copy(s,'O BPMN reúne cinco raias em uma visão de ponta a ponta. Cada raia mostra\nas responsabilidades de um participante do pedido, da solicitação ao recebimento.',64,123,1152,73,{size:22});
const roles=[
 ['Cliente','Escolhe os produtos, envia o pedido e recebe a entrega.'],
 ['Plataforma','Registra o pedido, verifica a autorização e encaminha as informações.'],
 ['Atendente','Analisa o pedido e encaminha os pedidos aceitos à cozinha.'],
 ['Cozinha','Confere, prepara, embala e disponibiliza o pedido para retirada.'],
 ['Entregador','Retira o pedido, desloca-se até o cliente e realiza a entrega.'],
];
table(s,[['Raia','Responsabilidade no processo'],...roles],64,223,[231,921],62,{size:20});
copy(s,'As decisões de pagamento e aceite definem se o pedido chega à produção.',64,610,1152,34,{size:18,color:C.muted});

s=slide(6,'Visão integrada do processo AS-IS','',MOD);
await pic(s,'bpmn-amplo.png',64,100,867,548,'Visão integrada do diagrama original do Bizagi');
copy(s,'Cinco raias',937,136,279,45,{size:22,bold:true,color:C.accent});
['Cliente','Plataforma','Atendente','Cozinha','Entregador'].forEach((x,i)=>copy(s,x,937,188+i*43,279,40,{size:20}));
rule(s,937,418,268);
copy(s,'16 tarefas e 4 eventos.\nDois gateways levam\na um de três desfechos:\npagamento inválido,\npedido recusado ou\npedido entregue.',937,430,279,192,{size:19});

s=slide(7,'A primeira decisão é autorizar o pagamento','',MOD);
await pic(s,'bpmn-pagamento.png',64,125,815,476,'Recorte do BPMN nas raias Cliente e Plataforma com o gateway de pagamento');
copy(s,'Envio e registro',886,159,330,44,{size:20,bold:true});
copy(s,'O cliente seleciona os\nitens e envia o pedido.\nA plataforma registra e\nverifica a autorização\nprovisória do pagamento.',886,214,330,155,{size:19});
copy(s,'Sim: segue à lancheria.\nNão: a plataforma avisa\no cliente e encerra\no pedido.',886,398,330,120,{size:19,bold:true,color:C.accent});
copy(s,'Com pagamento autorizado, a decisão seguinte cabe ao atendente.',64,610,1152,36,{size:18,color:C.muted});

s=slide(8,'A lancheria decide se aceita o pedido','',MOD);
await pic(s,'aceite.png',65,125,807,328,'Recorte da raia Atendente com consulta, análise e gateway de aceite');
await pic(s,'bpmn-recusa.png',918,188,289,134,'Evento final de recusa na raia Cliente');
copy(s,'Fim por recusa',922,332,286,38,{size:19,bold:true,color:C.peakInk,align:'center'});
pair(s,'Sim: pedido aceito','O atendente encaminha o pedido\nà cozinha e a autorização pode\nser confirmada.',64,469,535,{ink:C.accent,size:20});
pair(s,'Não: pedido recusado','O atendente informa o cliente e\na autorização é liberada, conforme\na regra conceitual do modelo.',647,469,568,{ink:C.peakInk,size:20});
copy(s,'Confirmar ou liberar a autorização é uma regra de negócio fora da cronometragem das tarefas.',64,625,1152,29,{size:16,color:C.muted});

s=slide(9,'O pedido aceito segue à cozinha e à entrega','',MOD);
copy(s,'1. Produção',64,132,705,43,{size:21,bold:true,color:C.accent});
await pic(s,'cozinha.png',64,187,710,253,'Conferência, preparo, embalagem e disponibilização para retirada');
copy(s,'O chapista confere, prepara, embala e libera o pedido\npara retirada. Essas tarefas somam 10,5 minutos de\ntrabalho por pedido aceito.',64,460,713,124,{size:21});
copy(s,'2. Entrega',813,132,399,42,{size:21,bold:true,color:C.accent});
await pic(s,'bpmn-entrega.png',809,181,400,116,'Realizar entrega ao cliente');
copy(s,'Um entregador ocupa 12 minutos\nna retirada, no trajeto e na entrega.',812,300,396,58,{size:18});
copy(s,'3. Recebimento e fim',813,374,398,40,{size:21,bold:true,color:C.accent});
await pic(s,'bpmn-recebimento.png',811,426,398,120,'Recebimento e evento final na raia Cliente');
copy(s,'O recebimento encerra o pedido.\nO retorno do entregador ficou fora.',813,554,398,61,{size:18});

s=slide(10,'O que o Bizagi simula?','Bizagi Modeler 4.3.0.008, análise de recursos (nível 3)','Fonte: propriedades do cenário de pico, captura real da etapa 03');
copy(s,'O Bizagi reproduz, no computador, a chegada dos\npedidos, suas decisões e o trabalho da equipe.\nO nível 3 considera tempos e recursos para medir\nocupação e espera por atendimento.',64,159,746,148,{size:22});
copy(s,'Uma replicação é uma execução do cenário. Usamos\n30 por cenário para descrever o efeito médio das\nvariações de pagamento e aceite. Foram 90 execuções\ncomputacionais, com quatro horas simuladas cada.',64,324,746,158,{size:22});
copy(s,'A semente 7 foi fixada. O teto de 200 limita as\ninstâncias possíveis em cada execução. As chegadas\nefetivas dependem do intervalo e das quatro horas.',64,497,746,115,{size:20,bold:true});
await pic(s,'configuracao-ampliada.png',827,159,386,443,'Recorte de propriedades do Bizagi com duração, replicações e semente');

s=slide(11,'Quais premissas valem para os três cenários?','Tempos, demanda e probabilidades são estimativas acadêmicas.',REP);
const prem=[['Etapa ou condição','Parâmetro do modelo'],
 ['Escolha e envio do cliente','3 min e 30 s'],['Verificação da autorização','30 s'],
 ['Atendimento no caminho aceito','1 min e 30 s'],['Cozinha por pedido aceito','10 min e 30 s'],
 ['Ocupação do entregador','12 min'],['Recebimento pelo cliente','15 s'],
 ['Autorização do pagamento','95%'],['Aceite entre pedidos autorizados','90%']];
table(s,prem,64,157,[685,467],46,{size:19});
copy(s,'O modelo inclui recusas e tarefas automáticas com duração desprezível. As durações\nmostram tempo de trabalho por etapa. O tempo no sistema também inclui esperas.',64,584,1152,66,{size:19,color:C.muted});

s=slide(12,'O que muda de um cenário para outro?','Mantivemos as mesmas regras e durações para isolar os efeitos.',REP);
const scenarios=[
 ['Operação normal','Chegadas a cada 10 min.\n1 atendente, 1 chapista\ne 2 entregadores.\nEste cenário é a referência.'],
 ['Horário de pico','Chegadas a cada 6 min.\nA equipe permanece igual.\nA comparação com a Normal\nisola o aumento da demanda.'],
 ['Operação otimizada','Chegadas a cada 6 min.\nA cozinha tem dois chapistas.\nA comparação com o Pico\nisola o efeito desse reforço.']
];
scenarios.forEach(([h,d],i)=>{
  const x=64+i*389;
  rect(s,x,185,374,303,PT[i],h);
  rect(s,x,185,374,5,PA[i],h+' marcador');
  copy(s,h,x+20,207,336,53,{size:23,bold:true});
  copy(s,d,x+20,275,342,162,{size:19});
});
band(s,'Normal × Pico avalia mais pedidos com a mesma equipe.\nPico × Operação otimizada avalia o reforço na cozinha sob a mesma demanda.',533,100,'neutral',21);

s=slide(13,'Operação normal: a referência do estudo','As quantidades fracionárias são médias de 30 replicações de quatro horas.',SIM);
const normalTable=[
 ['Pedidos iniciados','Entraram no processo','25,00'],['Pedidos entregues','Chegaram ao final de entrega','17,73'],
 ['Em andamento ao final','Ainda estavam ativos, em execução ou aguardando','3,50'],
 ['Em fila na cozinha ao final','Aguardavam o início de trabalho na cozinha','0,60'],
 ['Utilização dos chapistas','Tempo ocupado em relação ao tempo disponível','85,13%']
];
table(s,[['Indicador','Como ler','Normal'],...normalTable],64,172,[390,615,147],57,{size:17});
copy(s,'Pedidos concluídos incluem entregas e encerramentos por recusa ou pagamento inválido.\nO saldo em andamento reúne os pedidos que ainda não chegaram a um desses finais.',64,530,1152,65,{size:19});
copy(s,'A fila final foi pequena, mas a ocupação da cozinha indica pouca margem para mais demanda.',64,607,1152,42,{size:18,bold:true,color:C.accent});

s=slide(14,'O pico aumenta o volume em andamento','Pedidos por turno, médias de 30 replicações de quatro horas.',SIM);
chart(s,['iniciadas','entregues','em_andamento'],['Iniciados','Entregues','Em andamento'],['Normal','Pico'],{top:155,width:786,height:399,max:50,step:10});
copy(s,'A equipe permaneceu igual.\nO intervalo caiu de 10 para\n6 minutos entre pedidos.',869,159,347,100,{size:20});
copy(s,'+64% nas chegadas\n−'+n(Math.abs(data.normal_pico.entregues[1]))+'% nas entregas',869,279,347,109,{size:25,color:C.peakInk,bold:true});
copy(s,'Ao fim, havia 17,73 pedidos\nna fila da cozinha. Esse\nnúmero é parte dos 20,47\npedidos em andamento.',869,406,347,127,{size:20});
band(s,'Dentro das quatro horas simuladas, mais pedidos disputaram os mesmos recursos.\nPara explicar o acúmulo, comparamos demanda e capacidade da cozinha.',563,82,'pico',19);

s=slide(15,'Por que a cozinha acumula pedidos no pico?','Gargalo é uma restrição que limita o desempenho do processo.','Fonte: cálculo teórico a partir das premissas do relatório, p. 6');
copy(s,'A cada 6 min chega um pedido, ou 10 por hora.\nSó chegam à cozinha os pedidos autorizados e aceitos.\n0,95 × 0,90 = 85,5% dos pedidos.\n10 × 85,5% = 8,55 pedidos aceitos por hora.',64,163,1146,159,{size:22});
copy(s,'Demanda aceita esperada',64,339,371,42,{size:19,bold:true});
rect(s,440,344,458,28,C.peak,'Demanda esperada');copy(s,'8,55 pedidos/h',915,332,285,53,{size:25,bold:true});
copy(s,'Capacidade de um chapista',64,416,371,45,{size:19,bold:true});
rect(s,440,424,306,28,C.slate,'Capacidade nominal');copy(s,'5,71 pedidos/h',763,411,286,54,{size:25,bold:true});
copy(s,'Cada pedido usa 10,5 min de cozinha. A capacidade nominal é 60 ÷ 10,5 pedidos/h.\nDemanda ÷ capacidade resulta em 149,63% de carga teórica.\nA ocupação simulada tem teto de 100%.',64,476,1152,115,{size:20,bold:true});
copy(s,'O cálculo usa taxas horárias nominais. As 41 chegadas são compatíveis com entradas nos limites do turno.',64,603,1152,41,{size:17,color:C.muted});

s=slide(16,'O Bizagi confirma a restrição da cozinha','Utilização simulada = tempo ocupado ÷ tempo disponível da função.',SIM);
chart(s,util,functions,['Normal','Pico'],{top:155,width:770,height:385,max:1.13,step:.25,percent:true});
copy(s,'No Pico, o chapista ficou\nocupado 96,86% do tempo.\nA fila no instante final foi\nde 17,73 pedidos em média.',856,165,359,138,{size:20});
copy(s,'Espera por recurso é o tempo\naté sua disponibilidade.\nNo preparo, a média foi 17,57\nmin entre os pedidos que\niniciaram essa tarefa.',856,308,359,181,{size:19.5});
band(s,'Ocupação, espera e fila apontam para a cozinha. Os entregadores ficaram\nem 37,18% porque menos pedidos ficaram prontos dentro do turno.',554,91,'pico',20);

s=slide(17,'TO-BE: aumentar a capacidade da cozinha','TO-BE é a situação futura proposta para melhorar o processo.',REP);
copy(s,'A proposta disponibiliza um segundo chapista no pico. Assim, até dois pedidos podem\nocupar unidades de trabalho da cozinha simultaneamente.',64,152,1152,80,{size:22});
[['AS-IS no pico','1 chapista','5,71 pedidos/h',C.warm,C.peakInk],['TO-BE no pico','2 chapistas','11,43 pedidos/h',C.pale,C.accent]].forEach(([h,e,v,bg,ink],i)=>{
 const x=64+i*590;rect(s,x,262,560,226,bg,h);
 copy(s,h,x+23,276,512,58,{size:24,bold:true,color:ink});
 copy(s,e,x+23,334,512,49,{size:26,bold:true});
 copy(s,v+' de capacidade',x+23,392,512,66,{size:23});
});
copy(s,'A demanda esperada continua em 8,55 pedidos/h. Mantivemos um atendente, dois\nentregadores, as durações, as probabilidades e a sequência de tarefas do BPMN.',64,529,1152,92,{size:21});

s=slide(18,'O efeito do segundo chapista','Ambos os cenários iniciaram 41 pedidos por replicação.',SIM);
table(s,[
 ['Indicador','Pico','Operação otimizada'],
 ['Entregas por turno',fmt('Pico','entregues'),fmt('Otimizada','entregues')],
 ['Ciclo médio das instâncias concluídas',fmt('Pico','ciclo_medio_min')+' min',fmt('Otimizada','ciclo_medio_min')+' min'],
 ['Pedidos em andamento ao final',fmt('Pico','em_andamento'),fmt('Otimizada','em_andamento')],
 ['Aguardando na cozinha ao final',fmt('Pico','aguardando_cozinha_no_corte'),fmt('Otimizada','aguardando_cozinha_no_corte')],
 ['Espera média no preparo',fmt('Pico','espera_media_preparar_min')+' min',fmt('Otimizada','espera_media_preparar_min')+' min']
],64,154,[590,219,343],51,{size:20});
copy(s,'O tempo de ciclo mede do início ao fim de uma instância, incluindo esperas.\nA média considera somente as concluídas por entrega, recusa ou pagamento inválido.',64,479,1152,76,{size:20});
band(s,'Com o reforço, foram 16 entregas a mais por turno (+110,34%) e o ciclo médio\ndas concluídas caiu 60,31%. O resultado é operacional e vale para o modelo.',567,78,'verde',20);

s=slide(19,'A melhoria desloca a pressão para a entrega','Utilização simulada conjunta por função, em % do tempo disponível.',SIM);
chart(s,util,functions,['Pico','Otimizada'],{top:154,width:765,height:385,max:1.13,step:.25,percent:true});
copy(s,'Com mais pedidos prontos,\na entrega chegou a 78,16%,\na maior utilização da operação\notimizada, sem espera\nregistrada pelo recurso.',850,167,365,143,{size:20});
copy(s,'Os 4,47 pedidos em andamento\nno fim da operação otimizada\nincluem trabalho em execução.\nO retorno do entregador ficou\nfora do modelo.',850,334,365,172,{size:19});
band(s,'A maior ocupação da entrega merece acompanhamento. O ciclo geral varia conforme\nos desfechos e o fim do turno. Ele não mede o ciclo exclusivo dos pedidos entregues.',552,94,'verde',19);

s=slide(20,'Como o atendimento poderia ser informatizado?','Arquitetura conceitual de uma aplicação web futura.',REP);
const entry=[
 mid(s,'Cliente escolhe e\nacompanha o pedido',64,174,298,79,19),
 mid(s,'Serviço autoriza\no pagamento',64,312,298,79,19),
 mid(s,'Banco registra pedidos,\nperfis, status e horários',64,450,298,79,18.5),
];
const api=mid(s,'API de pedidos\n\nRegistra e aplica regras.\nIntegra pagamentos.\nAtende aos painéis.',471,171,309,362,19,C.dark,C.white);
const panes=['Atendimento decide o aceite','Cozinha informa a produção','Entrega registra a conclusão','Indicadores mostram as filas'];
const endpanes=panes.map((x,i)=>mid(s,x,886,167+i*97,330,65,17.5));
entry.forEach((e,i)=>connect(s,e,api,'right','left',{twoWay:i>0}));
endpanes.forEach(e=>connect(s,e,api,'left','right',{twoWay:true}));
copy(s,'Os painéis consultam a API. Cada perfil acessa seus dados e registra status e horários.\nO histórico permite acompanhar filas, tempos e capacidade da operação.',64,554,1152,83,{size:20,bold:true,color:C.accent});

s=slide(21,'O que falta para aplicar a proposta?','',REP);
table(s,[
 ['Limitação','Consequência no estudo'],['Tempos e probabilidades estimados','O resultado depende das premissas escolhidas.'],
 ['Chegadas fixas e durações constantes','A variabilidade de uma operação real está simplificada.'],
 ['Retorno de entregadores fora do modelo','A disponibilidade logística pode estar superestimada.'],
 ['Horizonte de quatro horas','Parte dos pedidos permanece ativa no encerramento.'],
 ['Custos e validação em campo ausentes','Viabilidade e representatividade seguem em aberto.']
],64,128,[505,647],64,{size:19});
copy(s,'O modelo não mede o ciclo exclusivo das entregas nem a série de filas nas 90 replicações.\nA independência estatística ficou sem comprovação e os resultados são descritivos.',64,534,1152,70,{size:19});
copy(s,'Antes de adotar: medir a operação, incorporar o retorno e avaliar os custos do reforço.',64,611,1152,38,{size:18,bold:true,color:C.accent});

s=slide(22,'Conclusão: reforçar a cozinha melhora o pico','',REP);
copy(s,'No pico, a chegada de pedidos aumentou com a mesma equipe. Um chapista\nnão acompanhou a demanda. Os pedidos se acumularam na cozinha.\nA fila e a espera no preparo sustentam esse diagnóstico.',64,138,1152,139,{size:24});
rect(s,64,314,1152,137,C.pale,'Efeito do reforço');
copy(s,'Sob a mesma demanda de pico, o segundo chapista elevou as entregas\nem 110,34% e reduziu em 60,31% o ciclo médio das instâncias concluídas.\nO reforço melhorou o desempenho nas condições simuladas.',85,320,1106,123,{size:23,bold:true,color:C.accent});
copy(s,'A decisão de aplicar a proposta depende de medições em campo, avaliação\neconômica e acompanhamento da capacidade de entrega.',64,489,1152,91,{size:23});

s=slide(23,'Referências');
const refs=[
 ['Enunciado acadêmico','FIGUEIREDO, Herysson Rodrigues. Modelagem e Análise de Processos de Negócio. UFN.'],
 ['Documentação do Bizagi Modeler','BIZAGI. What if analysis.','https://help.bizagi.com/platform/en/what_if_analysis.htm'],
 ['Especificação da notação','OBJECT MANAGEMENT GROUP. Business Process Model and Notation, versão 2.0.2, 2014.','https://www.omg.org/spec/BPMN/2.0.2/'],
 ['Materiais do grupo','BPMN revisado, exportação nativa rodada-definitiva.xlsx e relatório acadêmico.']
];
refs.forEach(([h,d,url],i)=>{
 const y=128+i*129;
 copy(s,h,64,y,1152,40,{size:22,bold:true});
 copy(s,d,64,y+44,1152,37,{size:18.5,color:C.muted});
 if(url)copy(s,url,64,y+84,1152,33,{size:16,color:C.accent});
});

s=slide(24,'Apoio: resultados consolidados','Médias de 30 replicações por cenário, em turnos de quatro horas.',SIM);
const indicators=[
 ['Pedidos iniciados','iniciadas',''],['Pedidos concluídos','concluidas',''],['Pedidos entregues','entregues',''],
 ['Entregues sobre iniciados','entregas_pct','%'],['Pedidos em andamento ao final','em_andamento',''],
 ['Aguardando na cozinha ao final','aguardando_cozinha_no_corte',''],
 ['Ciclo médio das instâncias concluídas','ciclo_medio_min',' min'],['Espera média no preparo','espera_media_preparar_min',' min'],
 ['Utilização do atendente','atendente_pct','%'],['Utilização conjunta dos chapistas','chapista_pct','%'],['Utilização conjunta dos entregadores','entregador_pct','%']
];
headerColors(table(s,[['Indicador',...SC],...indicators.map(([h,k,u])=>row(h,k,u))],64,152,[490,188,188,286],40,{size:16.5}));

s=slide(25,'Apoio: tempos e consumo de recursos','As 16 tarefas usam as mesmas durações nos três cenários.',REP);
table(s,[['Raia e recurso','Tarefas e durações nominais'],
 ['Cliente / próprio pedido','Escolher itens (3 min), enviar (30 s), receber (15 s)'],
 ['Plataforma / automatizado','Registrar (0 s), verificar autorização (30 s), avisar inválido (0 s), enviar (0 s)'],
 ['Atendente / 1 por tarefa','Consultar (15 s), analisar (1 min), avisar recusa (30 s), enviar à cozinha (15 s)'],
 ['Cozinha / 1 chapista por tarefa','Conferir (15 s), preparar (8 min), embalar (2 min), disponibilizar (15 s)'],
 ['1 entregador por execução','Realizar entrega (12 min): retirada (1 min), deslocamento (10 min), entrega (1 min)']
],64,161,[315,837],69,{size:16});
copy(s,'O caminho de entrega, sem esperas, dura 28,25 min. Consumo por tarefa é distinto da equipe disponível.',64,596,1152,43,{size:17,color:C.muted});

s=slide(26,'Apoio: cálculo da capacidade por cenário','Demanda aceita esperada = taxa de chegadas × 0,95 × 0,90.',REP);
headerColors(table(s,[['Indicador',...SC],['Demanda aceita esperada','5,13/h','8,55/h','8,55/h'],
 ['Capacidade nominal da cozinha','5,71/h','5,71/h','11,43/h'],['Carga teórica da cozinha','89,78%','149,63%','74,81%'],
 row('Utilização simulada dos chapistas','chapista_pct','%')],64,182,[490,188,188,286],59,{size:20}));
copy(s,'C = (60 ÷ 10,5) × n, em pedidos por hora, com n igual à quantidade de chapistas.\nA carga é demanda aceita esperada ÷ C. A utilização mede tempo ocupado ÷ disponível.',64,521,1152,95,{size:21});

s=slide(27,'Apoio: exportação nativa do processo','Amostra das replicações da Operação normal, visualizada no Excel.',SIM);
await pic(s,'processo-xlsx.jpg',64,152,1152,485,'Captura da planilha original da exportação do Bizagi aberta no Excel');

s=slide(28,'Apoio: recursos e espera por replicação','A tela à esquerda mostra o Bizagi. À direita, leitura do XLSX nativo.',SIM);
await pic(s,'recursos-bizagi.jpg',63,168,699,424,'Tabela de utilização das replicações da Operação normal no Bizagi');
copy(s,'Preparo: Pico, replicação 30',788,170,424,51,{size:23,bold:true});
copy(s,n(data.exemplo_preparo.espera_media_min,4)+' min de média\n'+n(data.exemplo_preparo.espera_maxima_min)+' min de máxima',788,258,424,100,{size:24,bold:true,color:C.peakInk});
copy(s,'A precisão de quatro casas\nreproduz o registro nativo.\nA média das 30 replicações\ndo Pico é 17,57 min.',788,385,424,139,{size:20});

const target=process.argv[2]??path.join(out,'Apresentacao_Modelagem_Processos_Xis_Didatica.pptx');
await (await PresentationFile.exportPptx(p)).save(target);
console.log(target);
