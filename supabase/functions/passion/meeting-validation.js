const event=/^(arrival|departure|tour:(orange|dolphin|safari|louxor|caire|prive|mahmya|giftun|abu|ozirea|speedboat|quad|buggy|montgolfiere|ville|spa|taxi|arrivee))$/;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
export function validateMeeting(b){
 const invalid=()=>{throw Error('invalid_meeting')};
 if(!b||!uuid.test(b.id||'')||!event.test(b.event||'')||!validDate(b.day)||!Number.isInteger(b.revision)||b.revision<0||b.revision>2147483646||typeof b.confirmed!=='boolean')invalid();
 const clean={confirmed:b.confirmed};
 for(const [key,max] of Object.entries({meeting_time:5,meeting_point:180,flight_number:24,flight_time:5,instructions:400})){
  if(typeof b[key]!=='string'||b[key].trim().length>max)invalid();clean[key]=b[key].trim();
 }
 for(const key of ['meeting_time','flight_time'])if(clean[key]&&!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(clean[key]))invalid();
 if(b.event.startsWith('tour:')&&(clean.flight_number||clean.flight_time))invalid();
 if(clean.confirmed&&(!clean.meeting_time||!clean.meeting_point))invalid();
 return {p_request_id:b.id,p_event:b.event,p_day:b.day,p_revision:b.revision,p_details:clean};
}
