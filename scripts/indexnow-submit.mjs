import { readFileSync } from "node:fs";
const host = "www.ewastekochi.com";
const key = process.env.INDEXNOW_KEY || "";
const args = process.argv.slice(2);
const send = args.includes("--submit");
const file = args.find(a => !a.startsWith("--"));
if (!file) throw Error("Provide a file of changed canonical URLs");
const urls = [...new Set(readFileSync(file,"utf8").split(/\r?\n/).map(s=>s.trim()).filter(Boolean))];
for (const value of urls) {
 const u = new URL(value);
 if (u.origin !== "https://"+host || u.search || u.hash || /^\/(api|admin)(\/|$)/.test(u.pathname)) throw Error("Invalid public canonical URL: "+value);
}
console.log("Changed URLs:",urls.length);
if (send) {
 if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) throw Error("Configure INDEXNOW_KEY and publish its verification file first");
 const keyLocation = "https://"+host+"/"+key+".txt";
 const check = await fetch(keyLocation,{signal:AbortSignal.timeout(15000)});
 if (!check.ok || (await check.text()).trim()!==key) throw Error("Live ownership verification failed");
 for(let i=0;i<urls.length;i+=10000){
 const res=await fetch("https://api.indexnow.org/indexnow",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({host,key,keyLocation,urlList:urls.slice(i,i+10000)}),signal:AbortSignal.timeout(30000)});
 if (![200,202].includes(res.status)) throw Error("IndexNow HTTP "+res.status);
 console.log("Accepted batch",res.status);
 }
} else console.log("Dry run only; no URLs submitted");
