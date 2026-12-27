const text=(value,n)=>typeof value==='string'?value.trim().slice(0,n):'';
export function validateDraft(b){
 if(!b||!['instagram','facebook','story','reel'].includes(b.platform)||!['fr','en'].includes(b.language)||!['draft','ready','published','archived'].includes(b.status))throw Error('Format ou statut invalide.');
 const title=text(b.title,120),caption=text(b.caption,4000),visual_brief=text(b.visual_brief,1500),theme=text(b.theme,60)||'custom';
 if(title.length<2||!caption)throw Error('Titre et contenu requis.');
 const planned_date=b.planned_date||null;
 if(planned_date!==null&&(typeof planned_date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(planned_date)||!Number.isFinite(Date.parse(planned_date))||new Date(planned_date).toISOString().slice(0,10)!==planned_date))throw Error('Date invalide.');
 return {title,platform:b.platform,language:b.language,theme,caption,visual_brief,planned_date,status:b.status,updated_at:new Date().toISOString()};
}
