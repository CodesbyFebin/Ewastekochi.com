# Verification — run on the delivered build

```
$ npm run qa
pages checked: 143
unique titles: 143 | unique descriptions: 143

no structural issues found

$ npm run coverage:check
pages built:            143
noindex pages:          0 
canonical mismatches:   0
missing description:    0
thin pages (<250 words): 0
median words:           1150

$ npm run smoke
PASS  GET / returns 200 — status 200
PASS  home has one h1
PASS  home emits JSON-LD @graph
PASS  GET /services/ 200
PASS  services hub links to children
PASS  GET /best/ 200 — status 200
PASS  GET /process/ 200 — status 200
PASS  GET /sustainability/ 200 — status 200
PASS  GET /donate-electronics/ 200 — status 200
PASS  GET /industries/schools/ 200 — status 200
PASS  GET /industries/hospitals/ 200 — status 200
PASS  GET /industries/it-companies/ 200 — status 200
PASS  GET /industries/retail/ 200 — status 200
PASS  GET /industries/government/ 200 — status 200
PASS  GET /locations/infopark-kochi/ 200 — status 200
PASS  sitemap includes /best/
PASS  sitemap includes /industries/schools/
PASS  GET /itad/ 200 — status 200
PASS  GET /corporate/ 200 — status 200
PASS  GET /industries/ 200 — status 200
PASS  GET /coverage/ 200 — status 200
PASS  GET /ssd-destruction/ 200 — status 200
PASS  GET /server-data-erasure/ 200 — status 200
PASS  GET /mobile-data-wiping/ 200 — status 200
PASS  GET /chain-of-custody/ 200 — status 200
PASS  GET /industries/banks/ 200 — status 200
PASS  GET /industries/clinics/ 200 — status 200
PASS  GET /locations/wayanad/ 200 — status 200
PASS  GET /locations/idukki/ 200 — status 200
PASS  GET /epr/ 200 — status 200
PASS  GET /epr/e-waste-epr-registration/ 200 — status 200
PASS  GET /epr/e-waste-epr-compliance/ 200 — status 200
PASS  GET /wiki/ 200 — status 200
PASS  EPR page shows last-reviewed date
PASS  service page has Service schema
PASS  service page has breadcrumbs
PASS  service page has booking form
PASS  wiki article 200
PASS  wiki article renders markdown
PASS  admin redirects when signed out — status 303
PASS  wrong password rejected
PASS  correct password sets session
PASS  admin dashboard 200 with session
PASS  admin routes page 200
PASS  booking validation rejects incomplete payload — status 422
PASS  honeypot rejected — status 400
PASS  booking created — {"ok":true,"reference":"BK-MXCLHIWS-458D","lead_ref":"EK-MXCLHIWY-282D"}
PASS  health reports db up and a lead — {"ok":true,"db":"up","leads":35,"pendingApprovals":1,"slaBreaches":3,"openCallbacks":0,"images":0,"model":"rules-only"}
PASS  booking visible in admin
PASS  sitemap index 200
PASS  sitemap index lists services group
PASS  services sitemap has ssd-destruction
PASS  sitemap excludes admin
PASS  llms.txt lists services
PASS  content-index.json is valid JSON — 142 urls
PASS  admin route override accepted
PASS  override removes route from sitemap (indexable unchecked)
PASS  override reset accepted
PASS  route restored after reset

59/59 checks passed

$ npm run funnel
PASS  chat opens a lead — EK-MXCLHKH2-E110
PASS  first question asks for name
PASS  quick replies offered — ["Book a pickup","What do you accept?","Rates","Talk to a human"]
PASS  interview completes — "schedule_proposed"
PASS  quick replies clear once complete — []
PASS  lead queued for approval — schedule_proposed
PASS  whatsapp handoff offered
PASS  photo upload accepted — {"ok":true,"filename":"EK-MXCLHKH2-E110-a7224253.png","count":1}
PASS  photo is not public — status 401
PASS  admin signs in
PASS  admin can view photo — status 200
PASS  lead board lists the lead
PASS  lead detail id resolved — 1
PASS  detail shows item list
PASS  detail shows transcript
PASS  detail shows audit trail
PASS  approval queue holds the proposal
PASS  admin approves schedule
PASS  lead moved to approved
PASS  approval recorded
PASS  whatsapp inbound opens a lead — {"ok":true,"ref":"EK-MXCLHL0E-F715","status":"new","replies":[{"agent":"megha","body":"Thanks — I've noted that. What's 
PASS  cloud-api shape parses — EK-MXCLHL0E-F715
PASS  sweep needs auth — status 401
PASS  sweep runs — 0 examined
PASS  declined consent closes the lead — rejected
PASS  post-closure message is routed to a callback — aditya
(node:3150) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
PASS  sweep nudges first — [{"leadRef":"EK-MXCLHL0E-F715","action":"nudge","detail":"state qualifying"}]
PASS  sweep nudges a second time — [{"leadRef":"EK-MXCLHL0E-F715","action":"nudge","detail":"state qualifying"}]
PASS  sweep escalates after two nudges — EK-MXCLHL0E-F715: escalated, nudges 2
PASS  sweep reports the escalation — [{"leadRef":"EK-MXCLHL0E-F715","action":"escalate","detail":"state qualifying after nudges"}]
PASS  sweep is idempotent — 0 repeat actions
PASS  escalation is logged once — 1 escalation events
PASS  ops dashboard renders
PASS  crew roster renders
PASS  crew shows pipeline ownership
PASS  question submitted — status 201
PASS  short question rejected — status 422
PASS  pending questions are not published
PASS  admin questions page loads — status 200
PASS  health reports the funnel — {"ok":true,"db":"up","leads":3,"pendingApprovals":0,"slaBreaches":0,"openCallbacks":0,"images":1,"model":"rules-only"}

40/40 funnel checks passed
```
