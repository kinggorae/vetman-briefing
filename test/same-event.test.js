import {sameEvent} from '../src/same-event.js';
import assert from 'node:assert/strict';
const a={ts:1000,id:1,cat:'news',title:'제주 유기동물 보호센터 구조 훈련 35명 참여'};
const b={...a,id:2,title:'제주 유기동물 보호센터 구조 훈련 35명 참석'};
assert(sameEvent(a,b));
assert(!sameEvent(a,{...b,ts:400000000}));
assert(!sameEvent(a,{...b,title:b.title.replace('35','45')}));
assert(!sameEvent(a,{...b,title:'제주 동물병원 강아지 연구 발표'}));
