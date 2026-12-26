// Lancer : node --test
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync,existsSync} from "node:fs";
import {R,Q,C,S,A,G,GL} from "../js/contenu.js";
import {lire} from "../js/suivi.js";
const lu=f=>readFileSync(new URL("../"+f,import.meta.url),"utf8");

test("chaque exemple a son extrait audio",()=>{
  const ids=[...R.keys()].map(String).concat([...Q.keys()].map(i=>"q"+i),R.flatMap(r=>r.p.map(x=>x[2])),Object.values(C).flatMap(c=>(c.x??[]).map(x=>x[2])),Object.values(S).map(s=>s.a),Object.values(A).map(a=>a[5]));
  for(const i of ids)assert.ok(existsSync(new URL(`../audio/${i}.mp3`,import.meta.url)),i);
});
test("chaque signe et chaque lettre à rôle a sa grammaire",()=>{
  for(const k in S)assert.ok(G[k],k);
  for(const k in GL)assert.ok(A[k],k);
});
test("la copie hors connexion contient tous les fichiers",()=>{
  const sw=lu("sw.js");
  for(const d of ["audio","polices","icones","js","css"])for(const f of readdirSync(new URL(`../${d}`,import.meta.url)))if(!f.endsWith(".txt"))assert.ok(sw.includes(`"${d}/${f}"`),`${d}/${f}`);
});
test("une progression abîmée repart de zéro",()=>{
  const vide={lecon:0,lues:[],record:null};
  for(const t of [null,"","{","null","[]",'{"lecon":9,"lues":"x","record":-1}'])assert.deepEqual(lire(t),vide);
  assert.deepEqual(lire('{"lecon":2,"lues":[0,0,1,7],"record":5}'),{lecon:2,lues:[0,1],record:5});
});
