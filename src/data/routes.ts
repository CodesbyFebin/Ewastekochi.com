// Single source of truth for every URL this site publishes.
//
// sitemap-index.xml, the per-group sitemaps, content-index.json and llms.txt are
// all generated from this array (plus the wiki collection scanned at build time),
// so none of them can ever claim a URL that is not really live in this build.
// Extend this array in the same commit as each new page template.

import { SITE_URL } from "./site";

export interface RouteEntry {
  path: string;
  changefreq: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
  title: string;
  description: string;
  type: "core" | "service" | "location" | "blog" | "trust" | "legal";
  sitemapGroup: "core" | "services" | "locations" | "legal" | "wiki" | "blog";
  lang: "en-IN" | "ml-IN";
  /** Parent hub this page links up to. Hubs render their children from this. */
  parent?: string;
  hreflangPair?: string;
  status?: "published" | "review" | "draft";
  indexable?: boolean;
  /** ISO date. Required on compliance pages (EPR silo). */
  lastReviewed?: string;
  /** Dated primary sources. Required on EPR / compliance pages. */
  sources?: string[];
}

const CORE_ROUTES: RouteEntry[] = [
  {
    path: "/",
    changefreq: "weekly",
    priority: 1.0,
    title: "E-Waste Recycling Kochi | Free Pickup for Electronics, Batteries & IT Scrap",
    description:
      "Book e-waste pickup in Kochi for old electronics, laptops, batteries, IT assets and data destruction. WhatsApp Ewaste Kochi for safe recycling and pickup support.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/services/",
    changefreq: "weekly",
    priority: 0.9,
    title: "E-Waste & IT Asset Services in Kochi | Ewaste Kochi",
    description:
      "Recycling, battery recycling, sell-your-device marketplace, pickup, data destruction, hard drive shredding and ITAD services across Kochi and Kerala.",
    type: "core",
    sitemapGroup: "services",
    lang: "en-IN",
  },
  {
    path: "/itad/",
    changefreq: "monthly",
    priority: 0.9,
    title: "ITAD Services in Kochi | Corporate IT Asset Disposal",
    description:
      "IT Asset Disposition (ITAD) for offices in Kochi — inventory, secure data destruction, resale and compliance reporting for corporate IT decommissioning.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
  },
  {
    path: "/corporate/",
    changefreq: "monthly",
    priority: 0.9,
    title: "Corporate & Bulk E-Waste in Kochi | Office IT Disposal",
    description:
      "Corporate and bulk e-waste disposal in Kochi: scheduled office collection, bulk pickup for cleanouts and apartments, asset tracking and documented data destruction.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
  },
  {
    path: "/industries/",
    changefreq: "monthly",
    priority: 0.8,
    title: "E-Waste Recycling by Industry in Kochi | Banks, Clinics, Factories",
    description:
      "E-waste disposal planned around how each sector buys, retires and records IT hardware: banks, startups, factories, clinics and offices across Kochi and Ernakulam.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
  },
  {
    path: "/coverage/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste Service Coverage in Kerala | Kochi, Ernakulam & Feasibility Areas",
    description:
      "Where Ewaste Kochi collects: Kochi and Ernakulam district as standard coverage, and outlying Kerala districts handled as feasibility checks case by case.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
  },
  {
    path: "/wiki/",
    changefreq: "weekly",
    priority: 0.7,
    title: "E-Waste Knowledge Base | Guides, Standards & Compliance",
    description:
      "Reference articles on e-waste handling, data destruction standards, ITAD process and Indian compliance — written for Kochi businesses and households.",
    type: "blog",
    sitemapGroup: "wiki",
    lang: "en-IN",
  },
  {
    path: "/epr/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste EPR in India | Registration, Certificates & Compliance",
    description:
      "Extended Producer Responsibility for e-waste under the E-Waste (Management) Rules, 2022: who must register on the CPCB portal, how targets are met with EPR certificates.",
    type: "legal",
    sitemapGroup: "legal",
    lang: "en-IN",
    lastReviewed: "2026-12-01",
    sources: [
      "https://cpcb.nic.in/",
      "https://eprewaste.cpcb.nic.in/",
    ],
  },
  {
    path: "/epr/e-waste-epr-registration/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste EPR Registration | CPCB Portal Steps for Producers",
    description:
      "How e-waste EPR registration works for producers, importers and brand owners: stakeholder category, CPCB portal, documents, and what registration does not give you.",
    type: "legal",
    sitemapGroup: "legal",
    lang: "en-IN",
    parent: "/epr/",
    lastReviewed: "2026-12-01",
    sources: [
      "https://eprewaste.cpcb.nic.in/",
      "https://cpcb.nic.in/",
    ],
  },
  {
    path: "/epr/e-waste-epr-compliance/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste EPR Compliance | Targets, Records & Returns",
    description:
      "Ongoing e-waste EPR obligations after registration: annual recycling targets, EPR certificate purchase from registered recyclers, record keeping and returns.",
    type: "legal",
    sitemapGroup: "legal",
    lang: "en-IN",
    parent: "/epr/",
    lastReviewed: "2026-12-01",
    sources: [
      "https://eprewaste.cpcb.nic.in/",
      "https://cpcb.nic.in/",
    ],
  },
  {
    path: "/faq/",
    changefreq: "monthly",
    priority: 0.7,
    title: "E-Waste FAQ | Pickup, Data Destruction & Coverage in Kochi",
    description:
      "Straight answers on e-waste pickup in Kochi: booking, cost, notice periods, what happens to your data, business collections and which areas are covered.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/best/",
    changefreq: "monthly",
    priority: 0.7,
    title: "How to Choose the Best E-Waste Recycler in Kochi | Vetting Checklist",
    description:
      "How to vet an e-waste recycler in Kochi and Kerala: the five documents to ask for, what a CPCB authorisation number actually proves, and the red flags worth acting on.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/sustainability/",
    changefreq: "monthly",
    priority: 0.6,
    title: "What Happens to E-Waste Material | Recovery and Routing",
    description:
      "Where e-waste material goes after collection: sorting, dismantling, metal and board recovery, battery handling, and the recovery claims we will not make.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/process/",
    changefreq: "monthly",
    priority: 0.6,
    title: "How E-Waste Recycling Works, Step by Step | Kochi",
    description:
      "The full e-waste process in Kochi: feasibility check, data destruction decision, collection and handover, sorting and dismantling, and the record you keep afterwards.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/donate-electronics/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Donate Old Computers & Phones in Kochi | Working Devices",
    description:
      "Donating electronics in Kochi: which devices qualify for refurbishment and donation, why account release comes first, and what happens to anything that cannot be passed on.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/about/",
    changefreq: "yearly",
    priority: 0.5,
    title: "About Ewaste Kochi | E-Waste Recycling & ITAD in Kerala",
    description:
      "Ewaste Kochi collects, recycles and securely destroys data on old electronics across Kochi and Kerala, serving households, offices and IT parks.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/contact/",
    changefreq: "yearly",
    priority: 0.7,
    title: "Contact Ewaste Kochi | Pickup, ITAD & Data Destruction Enquiries",
    description:
      "Contact Ewaste Kochi in Thrippunithura, Ernakulam: WhatsApp or call for pickup requests, corporate ITAD enquiries and data destruction documentation.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/e-waste/",
    changefreq: "monthly",
    priority: 0.7,
    title: "What Is E-Waste? Types, Examples & Kochi Disposal Guide",
    description:
      "What counts as e-waste, the five families of equipment, why it cannot go in household waste, and how collection works across Kochi and Ernakulam district.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/what-is-form-6/",
    changefreq: "monthly",
    priority: 0.6,
    title: "What Is Form 6? The E-Waste Handover Record, Explained",
    description:
      "Form 6 is the handover record under India's e-waste rules: who handed over what, when, and where it went. What belongs on it, and why an invoice is not a substitute.",
    type: "legal",
    sitemapGroup: "legal",
    lang: "en-IN",
    lastReviewed: "2026-12-07",
    sources: ["https://cpcb.nic.in/"],
  },
  {
    path: "/blog/",
    changefreq: "weekly",
    priority: 0.7,
    title: "E-Waste Blog | Handling, Data Destruction & Compliance Guides",
    description:
      "Guides on e-waste handling, data destruction and Indian compliance for Kochi businesses and households, each linked to the service that acts on it.",
    type: "blog",
    sitemapGroup: "blog",
    lang: "en-IN",
  },
  {
    path: "/disposal/",
    changefreq: "monthly",
    priority: 0.7,
    title: "How to Dispose of Anything Electronic in Kochi | Item Guides",
    description:
      "One guide per item type: old TVs, CRT monitors, fridges, washing machines, ACs, laptops, phones, printers, UPS batteries, servers and hard drives, and what each needs.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/epr/what-is-epr/",
    changefreq: "monthly",
    priority: 0.6,
    title: "What Is EPR? Extended Producer Responsibility Explained",
    description:
      "EPR stands for Extended Producer Responsibility: who it applies to under India's e-waste rules, how registration differs from an EPR certificate, and what a bulk consumer owes.",
    type: "legal",
    sitemapGroup: "legal",
    lang: "en-IN",
    parent: "/epr/",
    lastReviewed: "2026-12-07",
    sources: ["https://eprewaste.cpcb.nic.in/"],
  },
  {
    path: "/locations/kochi/",
    changefreq: "monthly",
    priority: 0.8,
    title: "E-Waste Collection in Kochi | Standard Service Area",
    description:
      "E-waste collection across Kochi city: free household pickup for eligible items, scheduled office batches, and the neighbourhood pages with local access details.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/ernakulam/",
    changefreq: "monthly",
    priority: 0.8,
    title: "E-Waste Collection in Ernakulam District | Standard Coverage",
    description:
      "Ernakulam district is the standard service area for e-waste collection: free household pickup, scheduled office batches, and every place covered listed in one page.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/kerala/",
    changefreq: "monthly",
    priority: 0.7,
    title: "E-Waste Collection Across Kerala | Standard & Feasibility Areas",
    description:
      "E-waste collection across Kerala in two tiers: standard coverage in Kochi and Ernakulam district, feasibility checks in the other twelve districts.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/kannur/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste Collection in Kannur | Institutional Batch Pickup",
    description:
      "E-waste collection for Kannur: college labs, hospital departments and office clearances collected as planned batches, with serial lists and destruction records.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/malappuram/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste Collection in Malappuram | Schools, Hospitals & Offices",
    description:
      "E-waste collection for Malappuram: school and college clearances, hospital departments and office batches planned around a date, with records that reconcile.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/trending/",
    changefreq: "weekly",
    priority: 0.4,
    title: "Which Pages Grew, and By How Much | Ewaste Kochi",
    description:
      "Click and impression figures for the Ewaste Kochi pages that grew most between 5 September and 4 December 2026, with the previous period shown alongside.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/indexing/",
    changefreq: "monthly",
    priority: 0.4,
    title: "Why Some Pages Are Not Indexed | Ewaste Kochi",
    description:
      "What each Search Console coverage reason means for this site, which URLs were retired on purpose, and how old links are handled now.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
];

const LEGAL_ROUTES: RouteEntry[] = [
  {
    path: "/privacy/",
    changefreq: "yearly",
    priority: 0.3,
    title: "Privacy Policy | Ewaste Kochi",
    description:
      "What this site collects through its pickup and enquiry forms, where submissions are stored, how long they are kept, and how to have them removed.",
    type: "legal",
    sitemapGroup: "legal",
    lang: "en-IN",
  },
  {
    path: "/terms/",
    changefreq: "yearly",
    priority: 0.3,
    title: "Terms of Service | Ewaste Kochi",
    description:
      "How e-waste collection, buyback quotes and destruction records work at Ewaste Kochi: what is confirmed when, and what each side is responsible for.",
    type: "legal",
    sitemapGroup: "legal",
    lang: "en-IN",
  },
];

const SERVICE_ROUTES: RouteEntry[] = [
  {
    path: "/home-e-waste-pickup/",
    changefreq: "monthly",
    priority: 0.9,
    title: "Home E-Waste Pickup in Kochi | Free Doorstep Collection",
    description:
      "Home e-waste pickup in Kochi — free doorstep collection for old laptops, phones, cables, batteries, TVs and appliances from your house or apartment.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/computer-recycling/",
    changefreq: "monthly",
    priority: 0.9,
    title: "Where to Recycle Computers in Kochi | Desktop, Laptop & Server Pickup",
    description:
      "Where to recycle old computers in Kochi — desktops, laptops, workstations, all-in-ones and servers. Free doorstep pickup, condition-based buyback and data destruction.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/laptop-recycling/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Where to Recycle Laptops in Kochi | Free Pickup + Buyback Quote",
    description:
      "Where to recycle old laptops in Kochi — free doorstep pickup, condition-based buyback quote and certified data destruction. Send photos on WhatsApp for a slot.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/it-asset-disposal/",
    changefreq: "monthly",
    priority: 0.9,
    title: "IT Asset Disposal in Kochi | Secure Decommissioning for Businesses",
    description:
      "IT asset disposal in Kochi — secure decommissioning for laptops, servers, storage and networking equipment. Data destruction, asset tracking, disposal documentation.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/itad/",
  },
  {
    path: "/data-destruction/",
    changefreq: "monthly",
    priority: 0.9,
    title: "Data Destruction Services in Kochi | Wiping & Drive Shredding",
    description:
      "Data destruction in Kochi for laptops, servers and drives: wiping, degaussing, hard drive shredding and documentation options agreed before service.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/itad/",
  },
  {
    path: "/hard-drive-shredding/",
    changefreq: "monthly",
    priority: 0.9,
    title: "Hard Drive Shredding in Kochi | Physical Data Destruction",
    description:
      "Physical hard drive shredding in Kochi for failed, damaged or end-of-life drives. Certificate of destruction available. Pickup across Ernakulam district.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/itad/",
  },
  {
    path: "/server-recycling-kochi/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Server Recycling in Kochi | Racks, Drives & Network Equipment",
    description:
      "B2B server and data centre hardware recycling in Kochi — racks, drives, networking equipment, secure data destruction and asset inventory for decommissioning.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/itad/",
  },
  {
    path: "/corporate-e-waste-recycling/",
    changefreq: "monthly",
    priority: 0.9,
    title: "Corporate E-Waste Recycling in Kochi | Scheduled Pickup + ITAD",
    description:
      "Corporate e-waste recycling in Kochi — scheduled pickup for offices, IT refresh cycles, per-device asset tracking and documented data destruction.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/corporate/",
  },
  {
    path: "/bulk-e-waste-pickup/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Bulk E-Waste Pickup in Kochi | Scheduled Collection",
    description:
      "Bulk e-waste pickup in Kochi for offices, apartments and cleanouts — scheduled collection for large batches of laptops, monitors, appliances and batteries.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/corporate/",
  },
  {
    path: "/office-e-waste-pickup/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Office E-Waste Pickup in Kochi | Scheduled Doorstep Collection",
    description:
      "Office e-waste pickup in Kochi — scheduled doorstep collection for laptops, desktops, monitors, printers, phones, UPS batteries and IT hardware.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/corporate/",
  },
  {
    path: "/ssd-destruction/",
    changefreq: "monthly",
    priority: 0.8,
    title: "SSD Destruction in Kochi | Flash Storage Sanitisation & Shredding",
    description:
      "SSD and flash storage destruction in Kochi: NIST 800-88 style sanitisation where supported, or physical shredding where it is not, with documented output.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/itad/",
  },
  {
    path: "/server-data-erasure/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Server Data Erasure in Kochi | Rack, Array & SAN Sanitisation",
    description:
      "Server data erasure in Kochi before rack or array retirement: per-drive sanitisation, RAID and SAN handling, serial-level records and verification steps.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/itad/",
  },
  {
    path: "/mobile-data-wiping/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Mobile Data Wiping in Kochi | Phone & Tablet Erasure Before Resale",
    description:
      "Mobile data wiping in Kochi for phones and tablets going to resale or recycling: account removal, factory reset verification and device-level records.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/itad/",
  },
  {
    path: "/chain-of-custody/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Chain of Custody for IT Disposal in Kochi | Serial-Level Records",
    description:
      "Chain-of-custody for IT disposal in Kochi: collection receipts, serial-level inventory, transfer records and destruction documentation for each batch.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/itad/",
  },
  {
    path: "/recycling/",
    changefreq: "monthly",
    priority: 0.9,
    title: "Where to Recycle Old Electronics in Kochi | Free Pickup",
    description:
      "Where to recycle old electronics in Kochi: laptops, phones, printers, TVs and batteries collected from your door, with data wiped before anything is resold or dismantled.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/battery-recycling/",
    changefreq: "monthly",
    priority: 0.9,
    title: "Where to Recycle Batteries in Kochi | UPS, Inverter & Lithium",
    description:
      "Where to recycle batteries in Kochi: UPS and inverter lead-acid units, laptop and phone lithium cells, collected separately from general e-waste with safe handling.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/tv-recycling-kochi/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Old TV Pickup & Recycling in Kochi | CRT, LCD & LED",
    description:
      "Old TV pickup in Kochi for CRT, LCD and LED sets: screen and board separation, advance notice for heavy CRT units, and collection from homes, hotels and hostels.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/sell-electronics/",
    changefreq: "weekly",
    priority: 0.9,
    title: "Sell Old Electronics in Kochi | Quote Before Pickup",
    description:
      "Sell old electronics in Kochi: send photos and the model for a condition-based estimate, confirmed at your door. Working, unlocked laptops, desktops and phones carry value.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/sell-old-mobile/",
    changefreq: "weekly",
    priority: 0.8,
    title: "Sell Old Mobile Phone in Kochi | Instant Quote at Your Door",
    description:
      "Sell an old mobile in Kochi: model, storage and screen condition decide the price, the estimate is confirmed at inspection, and payment is made at handover after the reset.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/marketplace/",
    changefreq: "weekly",
    priority: 0.9,
    title: "Refurbished Laptops & Phones in Kochi | Tested, Data-Wiped",
    description:
      "Buy refurbished laptops, desktops, monitors and phones in Kochi: business-grade machines, data-wiped and tested, with the current stock list sent on WhatsApp.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/scrap-price/",
    changefreq: "weekly",
    priority: 0.9,
    title: "E-Waste Scrap Price in Kochi | Indicative Buyback Bands",
    description:
      "What old electronics are worth in Kochi: indicative bands for laptops, desktops, servers, drives, phones and batteries, and the four things that decide where a device lands.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/pricing/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Pickup & Recycling Pricing in Kochi | Free Household Pickup",
    description:
      "What e-waste collection costs in Kochi: free household pickup, business collection from ₹499, ITAD and bulk quoted per project, and what changes the figure.",
    type: "core",
    sitemapGroup: "core",
    lang: "en-IN",
  },
  {
    path: "/electronic-scrap-buyers/",
    changefreq: "monthly",
    priority: 0.9,
    title: "Electronic Scrap Buyers in Kochi | Per-Device Pricing",
    description:
      "Electronic scrap buyers in Kochi who price per device rather than per kilo: working laptops, desktops, servers and components bought, dead units recycled at no cost.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/certificate-of-destruction/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Certificate of Destruction in Kochi | Serial-Level Records",
    description:
      "A certificate of destruction that names each serial and the method used per device, issued with the collection inventory so the two documents reconcile.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/itad/",
  },
  {
    path: "/printer-recycling/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Printer Recycling in Kochi | Copiers & Multifunction Devices",
    description:
      "Printer and copier recycling in Kochi: multifunction devices treated as data-bearing because of their internal disks, cartridges separated, and floor-standing units planned for access.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/monitor-recycling/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Monitor Recycling in Kochi | LCD, LED & CRT Displays",
    description:
      "Monitor recycling in Kochi for LCD, LED, plasma and CRT displays: panels separated from boards and casings, leaded CRT glass handled separately, office floors cleared in one visit.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/ups-recycling/",
    changefreq: "monthly",
    priority: 0.8,
    title: "UPS & Inverter Recycling in Kochi | Battery Separated First",
    description:
      "UPS and inverter recycling in Kochi: the lead-acid battery is removed first and routed to lead recovery, the electronics go to material recovery, and UPS banks are planned for weight.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/network-equipment-recycling/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Network Equipment Recycling in Kochi | Switches & Routers",
    description:
      "Switch, router and firewall recycling in Kochi: configurations and credentials cleared or flash destroyed before resale, serials captured, and rack teardown planned as a maintenance window.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/mobile-phone-recycling/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Mobile Phone Recycling in Kochi | Working, Damaged & Locked",
    description:
      "Mobile phone recycling in Kochi: working handsets bought, damaged and locked ones recycled, accounts released before reset, and lithium batteries removed and handled separately.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/air-conditioner-recycling/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Air Conditioner Scrap & Recycling in Kochi | Split & Window",
    description:
      "Air conditioner disposal in Kochi: units degassed by a technician first, copper and compressor recovered as metal, boards routed to electronics recovery, and access planned for outdoor units.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/sell-old-laptop/",
    changefreq: "weekly",
    priority: 0.9,
    title: "Sell Your Old Laptop in Kochi | Quote Before Pickup",
    description:
      "Sell an old laptop in Kochi: SSD, RAM and battery health decide the price, a condition-based estimate comes first, and the confirmed figure is paid at your door after inspection.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/sell-old-computer/",
    changefreq: "weekly",
    priority: 0.8,
    title: "Sell Your Old Computer in Kochi | Desktop & Parts Buyback",
    description:
      "Sell an old desktop in Kochi: working machines priced per unit, parts priced separately when the board is dead, and data destroyed before anything is resold.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/services/electronics-recycling-near-me/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Electronics Recycling Near Me in Kochi | Doorstep Collection",
    description:
      "Electronics recycling near you in Kochi: doorstep collection across the city and Ernakulam district, free for eligible household items, with data-bearing devices destroyed first.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/e-waste-scrap-prices-kochi/",
    changefreq: "weekly",
    priority: 0.8,
    title: "E-Waste Scrap Prices in Kochi | What Devices Are Worth",
    description:
      "E-waste scrap prices in Kochi: indicative bands from ₹150 for a hard drive to ₹25,000 for a server, and the four factors that decide where a device lands.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/sell-old-tv/",
    changefreq: "weekly",
    priority: 0.8,
    title: "Sell or Scrap an Old TV in Kochi | Working vs Broken",
    description:
      "Selling an old TV in Kochi: working LED and LCD sets carry a small buyback value, cracked panels do not, and CRT sets are scrap value only. Figure confirmed at inspection.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/old-tv-scrap-value/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Old TV Scrap Value in Kochi | What a TV Is Actually Worth",
    description:
      "What an old TV is worth as scrap in Kochi: ₹100–400 for a flat panel, a copper yoke in a CRT offset by glass handling, and why a working set is worth more sold than scrapped.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/battery-disposal/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Battery Disposal in Kochi | Lithium, Lead-Acid & Dry Cells",
    description:
      "Battery disposal in Kochi: lithium cells, UPS and inverter lead-acid blocks and alkaline cells each follow a different route, and swollen cells need to be flagged before collection.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/recycling-centres-near-me/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Recycling Centres Near Me in Kochi | Collection vs Drop-Off",
    description:
      "What a search for a recycling centre near you in Kochi actually returns, which of those options accept electronics, and when a doorstep collection is the better answer.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/solar-panel-recycling/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Solar Panel Recycling & Disposal in Kochi | Modules & Inverters",
    description:
      "Solar panel disposal in Kochi: modules collected intact with frames and junction boxes separated, inverters handled as e-waste and batteries as a separate stream.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/data-centre-recycling/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Data Centre Decommissioning in Kochi | Racks, Arrays & Drives",
    description:
      "Data centre decommissioning in Kochi: drive mapping before unracking, serial-level destruction records, rack teardown in a maintenance window and asset-register reconciliation.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/itad/",
  },
  {
    path: "/pickup/",
    changefreq: "monthly",
    priority: 0.8,
    title: "Book an E-Waste Pickup in Kochi | Free Household Collection",
    description:
      "Book an e-waste pickup in Kochi: send the item list, area, photo and data question. Free for eligible households in Kochi and Ernakulam; business batches from ₹499.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
  {
    path: "/computer-scrap-price/",
    changefreq: "weekly",
    priority: 0.8,
    title: "Computer Scrap Price in Kochi | Desktops, Parts & Servers",
    description:
      "Computer scrap prices in Kochi: what a working desktop, a server, RAM, an SSD or a motherboard is worth, and why parts can outvalue the machine.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/services/",
  },
];

const INDUSTRY_ROUTES: RouteEntry[] = [
  {
    path: "/industries/banks/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Bank & NBFC E-Waste Disposal in Kochi | Branch IT Retirement",
    description:
      "E-waste disposal for banks and NBFCs in Kochi: branch-level device retirement, data-bearing hardware handling, serial records and branch-wise documentation.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/industries/",
  },
  {
    path: "/industries/startups/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Startup E-Waste Disposal in Kochi | Office IT Clearance",
    description:
      "E-waste disposal for startups and small teams in Kochi: laptop and monitor retirement, buyback on working devices, and a simple record of what left the office.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/industries/",
  },
  {
    path: "/industries/factories/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Factory & Industrial E-Waste Disposal in Kochi | Plant Electronics",
    description:
      "Industrial electronics disposal in Kochi: drives, control units, panels and plant IT retired during upgrades, with separate handling for batteries and heavy units.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/industries/",
  },
  {
    path: "/industries/clinics/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Clinic & Diagnostic Centre E-Waste Disposal in Kochi",
    description:
      "E-waste disposal for clinics and diagnostic centres in Kochi: imaging workstations, PCs and peripherals retired with data-bearing storage handled separately.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/industries/",
  },

  {
    path: "/industries/schools/",
    changefreq: "monthly",
    priority: 0.7,
    title: "School & College E-Waste Collection in Kochi | Lab Clearance",
    description:
      "Computer lab and office IT clearance for schools and colleges in Kochi: term-calendar scheduling, serial lists for the asset register, and data wiped before anything leaves.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/industries/",
  },
  {
    path: "/industries/hospitals/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Hospital E-Waste Disposal in Kochi | Patient Data Handled First",
    description:
      "E-waste disposal for hospitals in Kochi: imaging consoles, workstations and multifunction printers treated as patient-data hardware, scheduled around clinical hours.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/industries/",
  },
  {
    path: "/industries/it-companies/",
    changefreq: "monthly",
    priority: 0.7,
    title: "IT Company E-Waste Disposal in Kochi | Hardware Refresh & ITAD",
    description:
      "Hardware refresh disposal for IT companies in Kochi: collection against the asset register, MDM release before pickup, per-drive destruction and a reconcilable record.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/industries/",
  },
  {
    path: "/industries/retail/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Retail & Shop E-Waste Disposal in Kochi | POS, CCTV & Back Office",
    description:
      "Retail e-waste disposal in Kochi: POS terminals, billing machines, barcode scanners, CCTV recorders and back-office IT, with transaction and video data destroyed.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/industries/",
  },
  {
    path: "/industries/government/",
    changefreq: "monthly",
    priority: 0.7,
    title: "Government Office E-Waste Disposal in Kochi | Bulk Consumer Records",
    description:
      "E-waste disposal for government offices and PSUs in Kochi: serial-level asset lists, an authorised officer at handover, and disposal records that satisfy a bulk consumer file.",
    type: "service",
    sitemapGroup: "services",
    lang: "en-IN",
    parent: "/industries/",
  },
  {
    path: "/locations/kottayam/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste Collection in Kottayam | Institutional Batch Pickup",
    description:
      "E-waste collection for Kottayam: college labs, hospital departments and press offices collected as planned batches, with serial lists and destruction records.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/kozhikode/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste Collection in Kozhikode | Office & Hospital Batches",
    description:
      "E-waste collection for Kozhikode: Cyberpark offices, hospitals and colleges collected as planned batches with asset-register reconciliation and destruction records.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/thrissur/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste Collection in Thrissur | Hospitals, Colleges & Shops",
    description:
      "E-waste collection for Thrissur: hospital departments, college labs and commercial refits collected as planned batches, with records for every data-bearing device.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/thiruvananthapuram/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste Collection in Thiruvananthapuram | Government & Technopark",
    description:
      "E-waste collection for Thiruvananthapuram: departmental clearances and Technopark office batches, collected against an approved asset list with a disposal record for the file.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/palakkad/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste Collection in Palakkad | Plant & Institutional Electronics",
    description:
      "E-waste collection for Palakkad: factory offices, plant electronics and school labs collected as planned batches, with weight, access and safety agreed before the trip.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/kollam/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste Collection in Kollam | School & College Lab Clearance",
    description:
      "E-waste collection for Kollam: school and college lab clearances, hospital and office batches, planned around the academic calendar with records for every device.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/kakkanad/",
    changefreq: "monthly",
    priority: 0.7,
    title: "E-Waste Collection in Kakkanad | Infopark & Apartment Pickup",
    description:
      "E-waste collection in Kakkanad: Infopark and SmartCity offices with gate passes and service lifts arranged, plus free household pickup for eligible items.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/aluva/",
    changefreq: "monthly",
    priority: 0.7,
    title: "E-Waste Collection in Aluva | Household & Shop Pickup",
    description:
      "E-waste collection in Aluva: inverter batteries, televisions and appliances from households, plus shop and small-office batches with an inventory and destruction record.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/ernakulam-south/",
    changefreq: "monthly",
    priority: 0.7,
    title: "E-Waste Pickup in Ernakulam South | Offices, Clinics & Shops",
    description:
      "E-waste pickup in Ernakulam South: small office, clinic and shop batches planned around city-centre loading constraints, with records for recorders and billing machines.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
];

const LOCATION_ROUTES: RouteEntry[] = [
  {
    path: "/locations/infopark-kochi/",
    changefreq: "monthly",
    priority: 0.6,
    title: "E-Waste Collection at Infopark Kochi | Gate Pass & IT Clearance",
    description:
      "E-waste collection at Infopark and SmartCity Kochi: gate passes, service lifts and loading bays arranged in advance, with MDM release and per-drive destruction on record.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/wayanad/",
    changefreq: "monthly",
    priority: 0.5,
    title: "E-Waste Collection in Wayanad | Feasibility Check & Pickup",
    description:
      "E-waste collection for Wayanad enquiries: pickup is not a standard doorstep area, so each request is checked for volume, access and route before a slot is agreed.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/kasaragod/",
    changefreq: "monthly",
    priority: 0.5,
    title: "E-Waste Collection in Kasaragod | Feasibility Check & Pickup",
    description:
      "E-waste collection for Kasaragod enquiries: not a standard doorstep area, so collection is confirmed case by case after volume, access and route are reviewed.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/alappuzha/",
    changefreq: "monthly",
    priority: 0.5,
    title: "E-Waste Collection in Alappuzha | Feasibility Check & Pickup",
    description:
      "E-waste collection for Alappuzha enquiries: household and office batches are checked for volume, access and route before a collection slot is confirmed.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/pathanamthitta/",
    changefreq: "monthly",
    priority: 0.5,
    title: "E-Waste Collection in Pathanamthitta | Feasibility Check",
    description:
      "E-waste collection for Pathanamthitta enquiries: pickup is arranged case by case, with volume and access reviewed before a collection date is agreed.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
  {
    path: "/locations/idukki/",
    changefreq: "monthly",
    priority: 0.5,
    title: "E-Waste Collection in Idukki | Feasibility Check & Pickup",
    description:
      "E-waste collection for Idukki enquiries: high-range access and travel time are checked first, then volume and item type, before any collection is confirmed.",
    type: "location",
    sitemapGroup: "locations",
    lang: "en-IN",
    parent: "/coverage/",
  },
];

const seen = new Set<string>();
export const ROUTES: RouteEntry[] = [
  ...CORE_ROUTES,
  ...LEGAL_ROUTES,
  ...SERVICE_ROUTES,
  ...INDUSTRY_ROUTES,
  ...LOCATION_ROUTES,
].filter((route) => {
  if (seen.has(route.path)) return false;
  seen.add(route.path);
  return true;
});

export function getRoute(path: string): RouteEntry | undefined {
  return ROUTES.find((route) => route.path === path);
}

/** Children of a hub, sorted by priority — hubs render their own link lists. */
export function childrenOf(parent: string): RouteEntry[] {
  return ROUTES.filter((route) => route.parent === parent).sort((a, b) => b.priority - a.priority);
}

export function getHreflang(path: string): { lang: string; href: string }[] | undefined {
  const route = getRoute(path);
  if (!route?.hreflangPair) return undefined;
  const pair = getRoute(route.hreflangPair);
  if (!pair) return undefined;
  const enRoute = route.lang === "en-IN" ? route : pair;
  const mlRoute = route.lang === "ml-IN" ? route : pair;
  return [
    { lang: "en-IN", href: new URL(enRoute.path, SITE_URL).toString() },
    { lang: "ml-IN", href: new URL(mlRoute.path, SITE_URL).toString() },
    { lang: "x-default", href: new URL(enRoute.path, SITE_URL).toString() },
  ];
}
