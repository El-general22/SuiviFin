// Uploads content.json to Firestore. Usage: TOKEN=$(gcloud auth print-access-token) node tools/seed.js
const C=JSON.parse(require("fs").readFileSync(require("path").join(__dirname,"..","content.json"),"utf8"));
const emu=process.env.FIRESTORE_EMULATOR_HOST,base=(emu?`http://${emu}`:"https://firestore.googleapis.com")+"/v1/projects/suivi-financier-695df/databases/(default)/documents/content/";
(async()=>{if(C.navigator?.DIMS?.length!==8||C.assessment?.ITEMS?.length!==16)throw Error("content.json is incomplete");
 for(const n of["navigator","assessment"]){const r=await fetch(base+n,{method:"PATCH",headers:{authorization:"Bearer "+(emu?"owner":process.env.TOKEN),"content-type":"application/json"},body:JSON.stringify({fields:{json:{stringValue:JSON.stringify(C[n])}}})});
  if(!r.ok)throw Error(n+": "+r.status+" "+await r.text());console.log("Uploaded "+n)}
})().catch(e=>{console.error(e.message);process.exit(1)});
