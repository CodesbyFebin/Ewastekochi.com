import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
const output=process.argv[2] || "content-freshness-report.json";
const previous=existsSync(output)?JSON.parse(readFileSync(output,"utf8")).files:{};
const files={};
function walk(dir){if(!existsSync(dir))return;for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())walk(p);else if(/\.(astro|md|mdx)$/.test(p)){const body=readFileSync(p,"utf8");const hash=createHash("sha256").update(body).digest("hex");const review=body.match(/(?:lastReviewed|lastUpdated|dateUpdated)\s*[:=]\s*["']?(\d{4}-\d{2}-\d{2})/)?.[1]||null;files[p]={hash,review,changed:previous[p]?previous[p].hash!==hash:null,reviewDue:review?Date.now()-Date.parse(review)>180*86400000:null};}}}
for(const dir of ["src/pages","src/content","content","src/data"])walk(dir);
writeFileSync(output,JSON.stringify({files,removed:Object.keys(previous).filter(p=>!files[p])},null,2)+"\n");
console.log("Tracked content files:",Object.keys(files).length,"changed:",Object.values(files).filter(f=>f.changed===true).length,"review due:",Object.values(files).filter(f=>f.reviewDue===true).length);
