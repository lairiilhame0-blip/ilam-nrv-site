// Crée le PDF d'une facture ou d'un avoir, dans le téléphone. Partagé par la vue coach et « Mes séances ».
{
const charge=()=>window.jspdf?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement('script');s.src='/jspdf-2.5.1.min.js';s.onload=ok;s.onerror=ko;document.head.append(s)});
const t=x=>String(x??'').replace(/[’‘]/g,"'").replace(/[\u202f\u00a0]/g,' '),j=s=>s?s.split('-').reverse().join('/'):'',e=n=>Number(n).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' €';
const MODE={especes:' en espèces',virement:' par virement',autre:''};
window.facturePDF=async f=>{
  await charge();const c=f.contenu,v=c.vendeur,d=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),av=f.genre==='avoir';
  const w=(x,X,Y,o={})=>{d.setFont('helvetica',o.b?'bold':'normal');d.setFontSize(o.s||10.5);const L=d.splitTextToSize(t(x),o.l||80);d.text(L,X,Y,{align:o.a||'left'});return Y+L.length*(o.s||10.5)*.42};
  w(av?'AVOIR':'FACTURE',20,26,{b:1,s:24});w('N° '+f.numero,190,20,{a:'right',b:1});w('Date : '+j(c.date),190,26,{a:'right'});
  let y=w(v.nom+(/\b(EI|entrepreneur individuel)\b/i.test(v.nom)?'':', Entrepreneur individuel (EI)'),20,44,{b:1});y=w(v.adresse,20,y+1);y=w('SIRET : '+v.siret.replace(/(\d{3})(\d{3})(\d{3})(\d{5})/,'$1 $2 $3 $4'),20,y+1);if(v.contact)y=w(v.contact,20,y+1);
  let z=w(av?'Client':'Facturé à',120,44,{b:1,l:70});z=w(c.client,120,z+1,{l:70});z=w(c.client_adresse,120,z+1,{l:70});
  y=Math.max(y,z)+12;if(av)y=w('Annule la facture n° '+c.annule+' du '+j(c.annule_date),20,y,{l:170})+5;
  d.setFillColor(43,46,31);d.rect(20,y-5,170,8,'F');d.setTextColor(244,241,232);w('Prestation',23,y,{b:1});w('Qté',128,y,{a:'right',b:1});w('Prix unitaire',160,y,{a:'right',b:1});w('Total',187,y,{a:'right',b:1});d.setTextColor(0);y+=9;
  let k=w(c.objet,23,y,{l:88});if(c.prestation)k=w('Date de la prestation : '+c.prestation,23,k+.5,{s:9.5,l:88});w(String(c.qte),128,y,{a:'right'});w(e(c.prix),160,y,{a:'right'});w(e(c.total),187,y,{a:'right'});
  y=k+4;d.setDrawColor(180);d.line(20,y,190,y);y+=8;w(av?'Total à déduire':'Total à payer',160,y,{a:'right',b:1,s:12});w(e(c.total),187,y,{a:'right',b:1,s:12});y+=6;y=w(v.tva,187,y+1,{a:'right',s:9.5,l:120});
  y+=10;if(!av){y=w(c.paye_le?'Payée le '+j(c.paye_le)+(MODE[c.mode]||'')+'.':'À payer à réception de la facture.',20,y,{l:170,b:1});y=w('Escompte pour paiement anticipé : néant.',20,y+2,{s:9,l:170})}
  return new File([d.output('blob')],f.numero+'.pdf',{type:'application/pdf'});
};
window.contratPDF=async c=>{
  await charge();const k=c.contenu,d=new window.jspdf.jsPDF({unit:'mm',format:'a4'});let y=24;
  const w=(x,o={})=>{d.setFont('helvetica',o.b?'bold':'normal');d.setFontSize(o.s||10.5);const h=(o.s||10.5)*.42;for(const l of d.splitTextToSize(t(x),170)){if(y>280){d.addPage();y=22}d.text(l,20,y);y+=h}y+=o.g??1.5};
  const q=s=>new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',dateStyle:'long',timeStyle:'short'}).format(new Date(s));
  w('CONTRAT DE COACHING SPORTIF',{b:1,s:18,g:2});w('Carnet de '+k.seances+' séances, '+e(k.prix),{b:1,s:12,g:6});
  w('La coach',{b:1});w(k.coach.nom+(/\b(EI|entrepreneur individuel)\b/i.test(k.coach.nom)?'':', Entrepreneur individuel (EI)'));w(k.coach.adresse);w('SIRET : '+k.coach.siret);w(k.coach.contact,{g:5});
  w("L'élève",{b:1});w(c.nom);w(c.adresse,{g:6});
  for(const a of k.articles){if(y>262){d.addPage();y=22}w(a.t,{b:1});w(a.x,{g:4})}
  if(y>205){d.addPage();y=22}y+=3;
  w('Signature',{b:1});w("Signé électroniquement par "+c.nom+" le "+q(c.signe_le)+" (heure de Paris).");
  w(c.commence_avant?"L'élève demande à commencer avant la fin des 14 jours. Si elle se rétracte ensuite, les séances déjà faites restent dues.":"L'élève n'a pas demandé à commencer avant la fin des 14 jours.");
  d.addImage(c.signature,'PNG',20,y,66,24.2);y+=30;
  if(c.retracte_le)w('Contrat rétracté par l\'élève le '+q(c.retracte_le)+'.',{b:1});
  w('Empreinte du contrat : '+c.empreinte,{s:8});
  return new File([d.output('blob')],'contrat-'+k.seances+'-seances.pdf',{type:'application/pdf'});
};
window.donnerPDF=async F=>{
  if(/iPhone|iPad|Android/i.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[F]})){try{await navigator.share({files:[F]});return}catch(x){if(x.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(F);a.download=F.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
}
