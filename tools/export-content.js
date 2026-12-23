// Writes content.json (the website's protected content) from the private data.js. Leaves Hofstede out.
const fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");
const C=new Function(fs.readFileSync(path.join(root,"data.js"),"utf8")+";return CONTENT")();
fs.writeFileSync(path.join(root,"content.json"),JSON.stringify({navigator:C.navigator,assessment:C.assessment}));
console.log(`content.json: ${C.navigator.DIMS.length} dimensions, ${Object.keys(C.navigator.COUNTRIES).length} countries, ${C.assessment.ITEMS.length} questions`);
