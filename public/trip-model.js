// Local, non-sensitive holiday planning. No customer data, payments or booking confirmation.
export const draftKey='hp-trip-draft-v1', selectionKey='hp-trip-selection';
export const checklistIds=['documents','insurance','sun','sea','comfortable','details'];
export const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
export function daysBetween(a,d){return validDate(a)&&validDate(d)&&d>a?Math.round((Date.parse(d+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000):0}
export function normalizeDraft(value,allowed){
 const s=value&&typeof value==='object'?value:{};
 const ids=Array.isArray(s.ids)?[...new Set(s.ids.filter(id=>allowed.includes(id)))]:[];
 const arrival=validDate(s.arrival)?s.arrival:'',departure=daysBetween(arrival,s.departure)>0?s.departure:'';
 const schedule={};
 if(arrival&&departure&&s.schedule&&typeof s.schedule==='object')for(const id of ids){const date=s.schedule[id];if(id!=='conseil'&&validDate(date)&&date>=arrival&&date<departure)schedule[id]=date}
 const checked=Array.isArray(s.checked)?[...new Set(s.checked.filter(k=>checklistIds.includes(k)))]:[];
 return {ids,arrival,departure,schedule,checked};
}
export function mergeSelection(draft,selection,allowed){return normalizeDraft({...draft,ids:[...draft.ids,...(Array.isArray(selection)?selection:[])]},allowed)}
export function demoTrip(now=new Date()){
 const day=n=>new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+n)).toISOString().slice(0,10);
 return {ids:['orange','safari','louxor'],arrival:day(30),departure:day(37),schedule:{orange:day(31),safari:day(33),louxor:day(35)},checked:[]};
}
