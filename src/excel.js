// Browser-side XLSX export. All worksheet formulas come from the calculation model.
function makeXlsx(model){
 const enc=new TextEncoder(),doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rns='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const sheets=['Сводка','Данные','Дождь','Снег','ВСН','Трубы','Итерации'],files={};
 const rel=(id,kind,target)=>'<Relationship Id="rId'+id+'" Type="'+rns+'/'+kind+'" Target="'+target+'"/>';
 const rels=xml=>doc+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+xml+'</Relationships>';
 const override=(name,type)=>'<Override PartName="/xl/'+name+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+type+'+xml"/>';
 files['[Content_Types].xml']=doc+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+override('workbook','sheet.main')+override('styles','styles')+sheets.map((s,i)=>override('worksheets/sheet'+(i+1),'worksheet')).join('')+'</Types>';
 files['_rels/.rels']=rels(rel(1,'officeDocument','xl/workbook.xml'));
 files['xl/_rels/workbook.xml.rels']=rels(sheets.map((s,i)=>rel(i+1,'worksheet','worksheets/sheet'+(i+1)+'.xml')).join('')+rel(8,'styles','styles.xml'));
 files['xl/workbook.xml']=doc+'<workbook xmlns="'+ns+'" xmlns:r="'+rns+'"><sheets>'+sheets.map((s,i)=>'<sheet name="'+s+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets><calcPr calcId="191029" calcMode="auto" fullCalcOnLoad="1"/></workbook>';
 const fonts=['203550','FFFFFF','105AC0','076456','637387'].map((c,i)=>'<font>'+(i===1||i===3?'<b/>':'')+'<sz val="'+(i===1?13:10)+'"/><color rgb="FF'+c+'"/><name val="Calibri"/></font>').join('');
 const fills=['1B3450','E7F1FF','E1F4F0','EFF3F7'].map(c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>').join('');
 const xf=[[0,0,0],[1,2,0],[2,3,164],[3,4,164],[0,0,164],[4,0,0],[0,5,0],[3,4,0]].map(([font,fill,num])=>'<xf numFmtId="'+num+'" fontId="'+font+'" fillId="'+fill+'" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1" horizontal="'+(num?'right':'left')+'"/></xf>').join('');
 files['xl/styles.xml']=doc+'<styleSheet xmlns="'+ns+'"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.0000"/></numFmts><fonts count="5">'+fonts+'</fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+fills+'</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8">'+xf+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
 const str=(addr,s,v)=>'<c r="'+addr+'" s="'+s+'" t="inlineStr"><is><t>'+esc(v)+'</t></is></c>';
 const row=(n,ht,c)=>'<row r="'+n+'" ht="'+ht+'" customHeight="1">'+c+'</row>';
 const notes=['Учебный прототип. Сверяйте номограммы вручную. D водосбора ≤ 5 км, без муссонов и аккумуляции.','Голубые ячейки — ввод. После смены варианта обновите ручные отсчёты, a₁ и φ.','Б. Ф. Перевозников • рис. 3.9 и табл. 3.3. Автоматический отсчёт приближённый.','Б. Ф. Перевозников • рис. 3.7 и формула 3.14. Проверьте применимость для района.','ВСН 63-76 • a₁ и φ вводятся по точке C отдельно для данной вероятности.','Проверка коротких круглых труб. Нули при выходе θ за таблицу не являются расчётными напорами.','32 шага бисекции для каждого диаметра. Угол в радианах.'];
 sheets.forEach((s,i)=>{
  let data=row(1,30,str('A1',1,'ВПТ    /    '+s))+row(2,31,str('A2',5,notes[i]))+row(3,26,str('A3',5,'Оцифровка 0.1    •    Для сопоставления расчётов. Не использовать для автоматической оценки.'))+row(4,24,['Характеристика','Единица','Значение','Основание или условие'].map((t,j)=>str('ABCD'[j]+'4',6,t)).join(''));
  model.rows[s].forEach(({title,unit,val,formula,info,style},j)=>{
   const n=j+5;
   data+=row(n,Math.max(31,15*Math.ceil(info.length/47),16*Math.ceil(title.length/32)),str('A'+n,style===2?7:0,title)+str('B'+n,5,unit)+'<c r="C'+n+'" s="'+(style===1?2:style===2?3:4)+'">'+(formula?'<f>'+esc(formula)+'</f>':'')+'<v>'+val+'</v></c>'+str('D'+n,5,info));
  });
  const validations=s==='Данные'?'<dataValidations count="'+fields.length+'">'+fields.map(([k,t,u,v,lo,hi,opts],j)=>'<dataValidation showErrorMessage="1" errorTitle="Недопустимый ввод" error="Проверьте диапазон в столбце D" sqref="C'+(j+5)+'" '+(opts?'type="list"><formula1>"'+opts.map(x=>x[0]).join(',')+'"</formula1>':'type="decimal" operator="between"><formula1>'+lo+'</formula1><formula2>'+hi+'</formula2>')+'</dataValidation>').join('')+'</dataValidations>':'';
  files['xl/worksheets/sheet'+(i+1)+'.xml']=doc+'<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+[39,14,18,61].map((w,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+data+'</sheetData><mergeCells count="3">'+[1,2,3].map(n=>'<mergeCell ref="A'+n+':D'+n+'"/>').join('')+'</mergeCells>'+validations+'<pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup orientation="landscape" paperSize="9" scale="80"/></worksheet>';
 });
 // ZIP stored entries, no remote libraries or macros.
 const u16=n=>[n&255,(n>>>8)&255],u32=n=>[...u16(n),...u16(n>>>16)],parts=[],central=[];let offset=0;
 for(const [name,xml] of Object.entries(files)){
  const path=enc.encode(name),data=enc.encode(xml);let crc=-1;
  for(const b of data){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const common=[20,0,0,0,0,0,0,0,33,0,...u32(~crc),...u32(data.length),...u32(data.length),...u16(path.length),0,0];
  const head=Uint8Array.from([80,75,3,4,...common,...path]);
  central.push(80,75,1,2,20,0,...common,...new Array(10).fill(0),...u32(offset),...path);
  parts.push(head,data);offset+=head.length+data.length;
 }
 const count=Object.keys(files).length;
 return new Blob([...parts,Uint8Array.from(central),Uint8Array.from([80,75,5,6,0,0,0,0,...u16(count),...u16(count),...u32(central.length),...u32(offset),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
