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
window.donnerPDF=async F=>{
  if(/iPhone|iPad|Android/i.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[F]})){try{await navigator.share({files:[F]});return}catch(x){if(x.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(F);a.download=F.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
}
