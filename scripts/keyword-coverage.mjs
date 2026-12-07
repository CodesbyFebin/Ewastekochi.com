// Maps the 100-term matrix onto the site's routes and reports coverage.
// Output: data/keyword-coverage.json + /scratch/output/keyword-coverage.csv
import { readFileSync, writeFileSync } from "node:fs";

const matrix = JSON.parse(readFileSync("data/keyword-matrix.json", "utf8"));

// Cluster → route. "blocked" means the term asks for a certification or claim
// this business cannot substantiate, so no page is built for it.
const MAP = {
  "Best E-Waste Recycler Overall": { route: "/", note: "homepage carries the primary commercial term" },
  "Best Certified E-Waste": { route: "/best/", note: "answered as a vetting guide — no certification claimed" },
  "Best Corporate E-Waste": { route: "/corporate/" },
  "Best Data Destruction": { route: "/data-destruction/" },
  "Best Pickup Service": { route: "/home-e-waste-pickup/" },
  "Best IT Asset Disposition": { route: "/itad/" },
  "Best Government Compliance": { route: "/epr/" },
  "Best Environmental Impact": { route: "/sustainability/" },
  "Best Recycling Technology": { route: "/sustainability/" },
  "Best Customer Service": { route: "/best/" },
  "Kochi E-Waste Services": { route: "/" },
  "Kerala E-Waste Network": { route: "/coverage/" },
  "South India E-Waste": { route: "blocked", note: "service area is Kochi/Ernakulam; a national page would be a false claim" },
  "Kochi IT Park E-Waste": { route: "/locations/infopark-kochi/" },
  "Kerala Corporate E-Waste": { route: "/corporate-e-waste-recycling/" },
  "Kochi Residential Pickup": { route: "/home-e-waste-pickup/" },
  "Kerala Educational Institutions": { route: "/industries/schools/" },
  "Kochi Healthcare E-Waste": { route: "/industries/hospitals/" },
  "Kerala Government E-Waste": { route: "/industries/government/" },
  "Kochi Neighborhood Services": { route: "/coverage/" },
  "How to Recycle E-Waste": { route: "/recycling/" },
  "How Recycling Works": { route: "/process/" },
  "How to Identify E-Waste": { route: "/recycling/" },
  "How Data Destruction Works": { route: "/data-destruction/" },
  "How to Get Pickup": { route: "/home-e-waste-pickup/" },
  "How Certification Works": { route: "/best/" },
  "How Material Recovery Works": { route: "/sustainability/" },
  "How Environmental Impact": { route: "/sustainability/" },
  "How Compliance Works": { route: "/epr/" },
  "How to Donate E-Waste": { route: "/donate-electronics/" },
  "Donate E-Waste Computers": { route: "/donate-electronics/" },
  "Donate E-Waste Mobiles": { route: "/donate-electronics/" },
  "E-Waste for Businesses": { route: "/corporate/" },
  "E-Waste for Individuals": { route: "/home-e-waste-pickup/" },
  "E-Waste for Schools": { route: "/industries/schools/" },
  "E-Waste for Hospitals": { route: "/industries/hospitals/" },
  "E-Waste for IT Companies": { route: "/industries/it-companies/" },
  "E-Waste for Banks": { route: "/industries/banks/" },
  "E-Waste for Retail": { route: "/industries/retail/" },
  "E-Waste for Manufacturing": { route: "/industries/factories/" },
  "CPCB Authorized Recycler": { route: "/best/", note: "explains what to verify; does not claim authorisation" },
  "KSPCB Compliance": { route: "/best/" },
  "ISO Certified Recycling": { route: "blocked", note: "no ISO certificate on file — claiming one is a manual-action risk" },
  "Data Security Certified": { route: "blocked", note: "no NAID/ISO 27001 certificate on file" },
  "Extended Producer Responsibility": { route: "/epr/" },
  "Green Certification": { route: "blocked", note: "no green certification on file" },
  "Transparent Documentation": { route: "/chain-of-custody/" },
  "Annual Compliance Reports": { route: "/epr/e-waste-epr-compliance/" },
  "Safe Handling Certification": { route: "blocked", note: "no hazardous-waste authorisation document supplied" },
  "Zero Landfill Commitment": { route: "/sustainability/", note: "stated as process, not as a certification" },
};

const rows = [];
for (const cluster of matrix.clusters) {
  const entry = MAP[cluster.name] ?? { route: "unmapped" };
  rows.push({
    bucket: cluster.bucket,
    bucketTitle: cluster.bucketTitle,
    cluster: cluster.name,
    terms: cluster.terms.join(" | "),
    route: entry.route,
    status:
      entry.route === "blocked" ? "blocked" : entry.route === "unmapped" ? "missing" : "covered",
    note: entry.note ?? "",
  });
}

const summary = rows.reduce((acc, row) => {
  acc[row.status] = (acc[row.status] ?? 0) + 1;
  return acc;
}, {});

writeFileSync("data/keyword-coverage.json", JSON.stringify({ summary, rows }, null, 1));

const header = "bucket,bucket_title,cluster,terms,route,status,note";
const csv = [header, ...rows.map((r) => [r.bucket, r.bucketTitle, r.cluster, r.terms, r.route, r.status, r.note].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
writeFileSync("/scratch/output/keyword-coverage.csv", csv);

console.log(`clusters: ${rows.length} | terms: ${matrix.clusters.reduce((n, c) => n + c.terms.length, 0)}`);
console.log("status:", summary);
console.log("blocked:", rows.filter((r) => r.status === "blocked").map((r) => r.cluster).join(", "));
