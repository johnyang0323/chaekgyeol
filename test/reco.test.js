const {CATALOG,GENRES,THEMES,MOODS}=require('../books.js');const {recommend}=require('../reco.js');
const assert=require('assert');const seen=new Set;
for(const b of CATALOG){assert(GENRES.includes(b.genre),b.title);b.themes.forEach(t=>assert(THEMES.includes(t),b.title+t));assert([...b.moods].every(m=>MOODS[m]));assert('sml'.includes(b.len)&&b.desc&&[0,1,2].includes(b.lvl),b.title);assert(!seen.has(b.title));seen.add(b.title)}
console.log(CATALOG.length);
const show=(n,...a)=>{const r=recommend(...a);console.log('\n'+n,r.length);r.slice(0,6).forEach(x=>console.log(' ',x.title,'|',x.genre,'|',x.why.join(' / ')))};
show('cold',[],{});
show('kid',[],{age:'k'});
const h=[{title:'아몬드',status:'done',rating:4.5},{title:'우리가 빛의 속도로 갈 수 없다면',status:'done',rating:5},{title:'원씽',status:'dropped',rating:1.5,genre:'자기계발'}];
show('sf 30',h,{age:'3',like:['과학'],avoid:['경제·경영']});
show('light short',h,{age:'3'},{mood:'L',len:'s'});
const r=recommend(h,{age:'3',avoid:['경제·경영'],nope:['코스모스']});assert(!r.some(x=>x.genre==='경제·경영'||x.title==='아몬드'||x.title==='코스모스'));
assert(recommend([],{age:'k'}).every(x=>x.lvl===0));assert(recommend([],{age:'t'}).every(x=>x.lvl<2));
for(const m of 'LICTK')for(const l of 'sml')for(const a of 'kt3')process.stdout.write(m+l+a+recommend([],{age:a},{mood:m,len:l}).length+' ');
