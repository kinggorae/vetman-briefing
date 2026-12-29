// Conservative editorial grouping. Don't infer the same event from a topic alone.
const ignore=new Set("관련 국내 해외 동물병원 반려동물 강아지 고양이 수의사 반려견 반려묘 대한 위한 발표 연구 결과 신규 확인 공개 보도".split(" "));
function words(title){
 return new Set((String(title||"").normalize("NFKC").toLowerCase().match(/[가-힣a-z0-9]{2,}/gu)||[]).map(t=>t.length>3?t.replace(/(에서|으로|에게|은|는|이|가|을|를|의)$/u,""):t).filter(t=>!ignore.has(t)));
}
export function sameEvent(a,b){
 if(!a.ts||!b.ts||Math.abs(a.ts-b.ts)>3*86400000||a.id===b.id)return false;
 if(a.doi&&b.doi)return a.doi.toLowerCase()===b.doi.toLowerCase();
 if(a.cat!==b.cat)return false;
 const left=words(a.title),right=words(b.title);
 const numbers=s=>[...s].filter(w=>/\d/.test(w)).sort().join();
 if(numbers(left)&&numbers(right)&&numbers(left)!==numbers(right))return false;
 const shared=[...left].filter(w=>right.has(w)).length;
 return shared>=4&&shared/(left.size+right.size-shared)>=0.56;
}
