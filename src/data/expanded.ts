// Page-specific structured blocks: steps, price factors, what is accepted,
// comparisons and worked situations.
//
// Everything here is operational fact — what the team actually does, what it
// actually costs, what it actually refuses. No invented customers, no figures
// presented as quotes rather than bands.

export interface ExpandedContent {
  accepts?: string[];
  doesNotAccept?: string[];
  steps?: { name: string; text: string }[];
  priceFactors?: { factor: string; effect: string }[];
  comparison?: { caption: string; head: string[]; rows: string[][] };
  scenarios?: { title: string; body: string }[];
}

export const EXPANDED: Record<string, ExpandedContent> = {
  "/home-e-waste-pickup/": {
    steps: [
      { name: "Send the list", text: "Item types with rough counts, your area, and a photo of the pile. A photo answers five questions at once and saves a round trip." },
      { name: "Answer the data question", text: "Does anything hold data — a laptop, phone, printer, CCTV recorder, billing machine? It changes how the items are handled at handover, so it is asked early." },
      { name: "Get a slot", text: "The team checks the route, confirms the window, and tells you what the vehicle needs: a gate pass, a service lift, or a stopping point." },
      { name: "Handover and count", text: "Items are counted in front of you, data-bearing devices are separated, and you get a receipt. The collection takes minutes once the list is agreed." },
      { name: "Record follows", text: "For a business, an inventory and a destruction record for anything with a drive. For a household, the receipt is usually enough — ask if you need a device-specific record." },
    ],
    accepts: [
      "Laptops, desktops and monitors",
      "Phones, tablets and chargers",
      "Printers and scanners",
      "Televisions — flat panel on the normal route, CRT with notice",
      "Cables, adapters and power supplies",
      "Small kitchen appliances — mixers, kettles, irons",
      "Routers, set-top boxes and modems",
      "UPS units and inverter batteries",
    ],
    doesNotAccept: [
      "Furniture, mattresses and construction debris",
      "Paper, files and general household waste",
      "Biomedical, chemical or paint waste",
      "Gas cylinders and fire extinguishers",
      "Solar panels on the same trip as a household load",
      "Anything leaking without prior arrangement",
    ],
    scenarios: [
      { title: "Flat in Kakkanad — two laptops and a printer", body: "A standard single-visit job. The laptops are checked for data, the printer is separated for its cartridge, and the whole thing fits a morning window. The drives are wiped with the method recorded, because a laptop that held family photos is still a laptop that held data." },
      { title: "Apartment in Thrippunithura — an old TV and a UPS battery", body: "Two items, two streams. The television goes on the display route and the battery on the lead-acid route, so the visit is planned rather than combined into one bag. A CRT set needs two people and a day's notice." },
      { title: "House clearance in Aluva — mixed load, no list", body: "The list gets built at the door: count the items, separate anything with storage or a battery, and price the working devices separately from the dead ones. Nobody is expected to know model numbers in advance." },
    ],
  },

  "/computer-recycling/": {
    steps: [
      { name: "Inventory", text: "Count the machines and note which are working, which boot, and which are dead. That split decides the buyback figure and the destruction method." },
      { name: "Pull the storage", text: "Every drive is removed and its serial recorded before anything else happens. A machine that cannot be verified as wiped is dismantled, not resold." },
      { name: "Test and grade", text: "Working machines are tested and graded against what they can be resold for. Dead boards and incomplete units become a parts lot." },
      { name: "Dismantle", text: "Cases, power supplies, boards, cabling and plastics are separated into recovery streams. Steel, aluminium, copper and boards each go to a different buyer." },
      { name: "Reconcile", text: "The count out matches the count in, and the destruction record covers every serial that held storage." },
    ],
    priceFactors: [
      { factor: "Processor generation", effect: "The single largest driver — a two-generation gap can halve a desktop's value." },
      { factor: "RAM and storage", effect: "An SSD and 8 GB of RAM lift a machine more than a newer case does." },
      { factor: "Whether it boots", effect: "A machine that does not POST becomes a parts lot, not a working unit." },
      { factor: "Missing drive", effect: "Removing the drive for data reasons lowers the figure; it is often still the right call." },
      { factor: "Cosmetic condition", effect: "Matters less than people expect — a scuffed case with good internals sells." },
      { factor: "Quantity", effect: "A lab of twenty identical machines is easier to place than twenty singles." },
    ],
    comparison: {
      caption: "Resell, parts or scrap — how a computer is valued",
      head: ["Route", "When it applies", "What you get"],
      rows: [
        ["Resale as a working unit", "Boots, complete, account-free, recent enough to sell", "The highest figure — priced against the resale market"],
        ["Sold as parts", "Dead board or missing components, but RAM, storage or card are sound", "A lower figure, priced on the components that survive"],
        ["Recycled for material", "Failed, damaged or too old to place", "No payment; free collection and a destruction record"],
      ],
    },
    scenarios: [
      { title: "School lab in Edappally — 20 desktops", body: "One visit, one inventory, twenty serials. Working units are quoted individually and the dead ones are recycled; the school gets a list it can tick against its register. Machines still holding student data have their drives destroyed before anything leaves the room." },
      { title: "Office in Infopark — 40 laptops", body: "A scheduled collection rather than a pickup. MDM enrolment is released first, drives are wiped with verification, and the reconciliation set names every serial. Value from the working units comes off the cost of the dead ones." },
      { title: "Home in Vyttila — one desktop that will not start", body: "The drive comes out and is destroyed, the RAM and card are priced separately, and the rest is recycled at no cost. A single machine is a route stop, not a dedicated trip." },
    ],
  },

  "/laptop-recycling/": {
    steps: [
      { name: "Identify the model", text: "Model, year and whether it boots. That is enough for an indicative band, and it decides whether the machine is a resale candidate or a parts lot." },
      { name: "Remove the drive", text: "The drive is the only part that matters for data. It is removed, recorded by serial, and either wiped with verification or destroyed." },
      { name: "Assess the battery", text: "A swollen cell is a safety item and is handled separately. A healthy battery is recovered; a tired one is recycled." },
      { name: "Recover the parts", text: "RAM, SSD, screen assembly, keyboard and chassis are separated. The screen is usually the second most valuable part after the drive." },
      { name: "Record and return value", text: "Working machines are quoted, dead ones are recycled, and the record names the serials that held storage." },
    ],
    accepts: ["Business laptops of any age", "Consumer laptops, working or dead", "MacBooks — account released", "Chromebooks", "Laptops with a swollen battery (flagged first)", "Loose components — RAM, SSDs, chargers"],
    doesNotAccept: ["Machines still enrolled in device management", "Devices locked to an account you cannot release", "Laptops with a leaking cell packed with other items"],
    scenarios: [
      { title: "Family laptop with photos on it", body: "The drive is removed and destroyed, and the destruction is recorded. The rest of the machine is recycled. If the photos matter, they are copied off first — that is a five-minute job at handover, not a reason to keep the laptop." },
      { title: "Ten-year-old ThinkPad", body: "Still boots and holds a charge, so it is a resale candidate at a modest figure. The drive is wiped with verification before it goes anywhere." },
      { title: "Bulk office refresh, 30 units", body: "Collected as one job with an inventory. Released from management, drives wiped, working units quoted and the rest recycled — with one record covering the batch." },
    ],
  },

  "/data-destruction/": {
    accepts: [
      "Laptops, desktops and servers with storage",
      "SSDs, NVMe and spinning disks",
      "RAID arrays, including hot spares and the controller cache",
      "Phones, tablets and memory cards",
      "CCTV recorders and billing machines",
      "Tape media and optical discs",
    ],
    doesNotAccept: [
      "Devices you need returned with the drive intact",
      "Media from a live system still in use",
      "Drives with hazardous contamination",
      "Witnessed destruction without a booked slot",
    ],
    steps: [
      { name: "Map the storage", text: "Every device that holds data is listed by serial: drives, SSDs, controller caches, boot devices. The map is written before anything is touched." },
      { name: "Choose the method", text: "Working drive: sanitise with verification. Failed, encrypted-unknown or policy-mandated: physical destruction. The method is agreed per device, not per batch." },
      { name: "Carry it out", text: "Wiping runs to a recognised standard; destruction is by shredding or crushing, with the serial recorded before and after." },
      { name: "Record the outcome", text: "A serial-level record naming the method and the date. It reconciles against the collection inventory, which is what closes an audit." },
    ],
    priceFactors: [
      { factor: "Number of devices", effect: "Per-device cost falls sharply with volume; a single drive is a minimum charge." },
      { factor: "Method", effect: "Sanitising a working drive is cheaper than physically destroying it." },
      { factor: "Drive type", effect: "SSDs and NVMe need different handling from spinning disks, and cannot be degaussed." },
      { factor: "On-site vs off-site", effect: "Witnessed destruction at your premises costs more and removes the transport question." },
      { factor: "Documentation", effect: "Serial-level records and NDA handling are part of the service, not an add-on." },
    ],
    comparison: {
      caption: "Three ways to make data unrecoverable",
      head: ["Method", "How it works", "Best for"],
      rows: [
        ["Sanitise (wipe)", "Overwrite or a controller-level erase command, then verify the result", "Working drives that will be resold or reused"],
        ["Degauss", "Magnetic field destroys the platters", "Spinning disks only — no effect on flash"],
        ["Destroy", "Shred or crush the media itself", "Failed drives, encrypted-unknown drives, policy mandates"],
      ],
    },
    scenarios: [
      { title: "Finance team, 12 laptops", body: "All working, all released from management. Drives are sanitised with verification and the machines go to resale; the record names twelve serials and the method used for each." },
      { title: "Failed RAID array", body: "The array is dead but the disks are not. Every member is mapped — including hot spares and the controller cache — and destroyed physically, because a drive that will not spin cannot be wiped." },
      { title: "CCTV recorder from a shop", body: "A single device with a spinning disk. The drive is removed and destroyed on the same visit, and the record covers the one serial that mattered." },
    ],
  },

  "/hard-drive-shredding/": {
    steps: [
      { name: "Count and serialise", text: "Every drive is counted and its serial written down before shredding. The list is what the certificate is built from." },
      { name: "Remove from devices", text: "Drives are pulled from laptops, desktops, servers and arrays. Caddies and trays are separated from the media." },
      { name: "Shred", text: "Media is physically destroyed to a particle size that makes recovery impossible — the platters and the controller board both go." },
      { name: "Certificate", text: "A serial-level destruction record is issued, reconciling against the collection inventory." },
    ],
    accepts: ["3.5-inch and 2.5-inch hard drives", "SSDs and NVMe drives", "SAS, SATA and IDE drives", "Server drive caddies with the media", "Tape media and optical discs"],
    doesNotAccept: ["Drives you want returned intact", "Devices still under a live support contract without release", "Media with hazardous contamination"],
    scenarios: [
      { title: "Accountancy firm, 8 drives", body: "Eight spinning disks from retired desktops, all holding client records. Shredded as one batch, one certificate, eight serials — no question later about which drive went where." },
      { title: "Server decommission, 24 drives", body: "Pulled from an array with hot spares and a controller cache nobody had documented. The count came to 24, not 20, and the certificate names all of them." },
      { title: "Single drive, urgent", body: "A failed drive that will not spin and cannot be wiped. Destroyed on the visit, with the record issued the same day." },
    ],
  },

  "/itad/": {
    steps: [
      { name: "Scope the estate", text: "Count the devices by type and site, note which hold data, and identify what is still under lease or support." },
      { name: "Build the inventory", text: "Serials, models and condition — from your register where it exists, from the machines where it does not." },
      { name: "Destroy or wipe", text: "Data-bearing devices are sanitised or destroyed before anything moves to resale. The method is agreed per device type." },
      { name: "Recover value", text: "Working units are quoted and that value comes off the disposal cost. Dead units are recycled." },
      { name: "Reconcile", text: "One set: inventory, destruction records, value note. It is written to reconcile against your asset register, not to look tidy." },
    ],
    priceFactors: [
      { factor: "Mix of working and dead", effect: "The working share offsets the disposal cost; an all-dead batch is a cost." },
      { factor: "Data-bearing count", effect: "More drives means more destruction work, which is priced separately from transport." },
      { factor: "Sites and access", effect: "Multi-floor, multi-site and after-hours work carries a logistics cost." },
      { factor: "Documentation depth", effect: "A serial-level record per site costs more than one batch summary." },
    ],
    comparison: {
      caption: "What ITAD includes that a scrap pickup does not",
      head: ["", "Scrap pickup", "ITAD"],
      rows: [
        ["Inventory by serial", "No", "Yes, reconcilable to your register"],
        ["Data destruction", "Sometimes, undocumented", "Method per device, recorded"],
        ["Value recovery", "Per-kilo", "Per-unit quote where the market exists"],
        ["Reconciliation set", "No", "Inventory + destruction + value note"],
      ],
    },
    scenarios: [
      { title: "Startup closing an office, 25 mixed devices", body: "Laptops, monitors, a switch and two printers. The laptops are wiped and resold, monitors recycled, and the value from the laptops offsets the rest. One set of documents closes the office." },
      { title: "Hospital IT refresh, 60 devices across 3 floors", body: "Collected department by department so each register reconciles separately. Patient-data devices are destroyed rather than wiped, and the record names them individually." },
      { title: "Factory office, equipment with no register", body: "The inventory is built from the machines at handover. It is usually more accurate than the register nobody updated, and it still reconciles to a count." },
    ],
  },

  "/sell-old-mobile/": {
    steps: [
      { name: "Send the details", text: "Model, storage, screen condition, battery health, and whether the account is released. Photos of the front, back and screen-on state." },
      { name: "Get a band", text: "An indicative figure before anyone travels. It narrows at inspection because a photo cannot show a tired battery." },
      { name: "Release the account", text: "Sign out, disable Find My or the equivalent, remove the SIM and memory card. A locked phone cannot be verified, so it cannot be bought." },
      { name: "Inspect and agree", text: "The device is checked against what was described. The figure is agreed at the door, and you can decline it." },
      { name: "Get paid", text: "Payment at handover. If you decline, the phone is still recycled at no cost." },
    ],
    priceFactors: [
      { factor: "Model and storage", effect: "The biggest driver — a 256 GB model can be worth materially more than the 64 GB of the same phone." },
      { factor: "Screen condition", effect: "A cracked or heavily scratched panel is the most expensive thing to put right." },
      { factor: "Battery health", effect: "Below about 80% capacity, buyers price in a replacement." },
      { factor: "Account status", effect: "Locked devices are not bought at all — release first, or the value is zero." },
      { factor: "Accessories", effect: "Original box and charger help a little; they do not rescue a failing hinge or a dead panel." },
    ],
    comparison: {
      caption: "What a phone is worth, by condition",
      head: ["Condition", "Outcome", "Why"],
      rows: [
        ["Working, unlocked, good screen", "Bought at a condition-based figure", "It can be resold"],
        ["Working, cracked screen", "Usually recycled, occasionally bought at a low figure", "The panel costs more than the phone is worth"],
        ["Locked to an account", "Not bought", "It cannot be verified or resold"],
        ["Dead, swollen or water-damaged", "Recycled at no cost", "Battery and board are the only recoverable parts"],
      ],
    },
    scenarios: [
      { title: "Two-year-old phone, good condition", body: "Released from the account, battery above 85%, screen clean. Quoted against the resale market and paid at handover." },
      { title: "Cracked screen, still works", body: "Recycled rather than bought, because the panel replacement costs more than the device would sell for. The pickup still happens." },
      { title: "Drawer of five old phones", body: "One or two carry value; the rest are recycled. They are collected together, and the working ones are quoted individually so nothing is flattened into a single number." },
    ],
  },

  "/scrap-price/": {
    priceFactors: [
      { factor: "Item type", effect: "A server is worth more than a router because of what is inside it, not because it is bigger." },
      { factor: "Working condition", effect: "A working device is priced against resale; a dead one against material." },
      { factor: "Age and generation", effect: "Two generations can halve a desktop's figure." },
      { factor: "Completeness", effect: "Missing drive, RAM or charger drops the figure — sometimes more than the part is worth." },
      { factor: "Quantity", effect: "Batches are easier to place and are priced per unit, not per kilo." },
      { factor: "Access", effect: "A third-floor walk-up with no lift costs more to collect, and that is stated up front." },
    ],
    comparison: {
      caption: "Why per-kilo pricing loses you money",
      head: ["Item", "Per-kilo approach", "Per-item approach"],
      rows: [
        ["Working laptop", "Priced as ~2 kg of mixed metal", "Priced against resale value — several times higher"],
        ["Dead laptop", "Same weight, same figure", "Priced as a parts lot, or recycled free"],
        ["Server", "Heavy, so it looks valuable", "Priced on CPUs, RAM and drives — usually far more"],
        ["Cables", "Priced as copper, correctly", "Same, but sorted so the copper is not lost in a bag"],
      ],
    },
    scenarios: [
      { title: "One desktop and a monitor", body: "The desktop is priced on its specs, the monitor on its panel condition. Two different numbers, one visit." },
      { title: "Office clearout, 15 items", body: "Each item quoted, a total given, and the dead ones recycled free within the same collection." },
      { title: "Bag of cables and chargers", body: "Priced as copper by weight — the one case where weight is the right measure." },
    ],
  },

  "/recycling/": {
    steps: [
      { name: "Sort by stream", text: "Displays, large appliances, IT equipment, small appliances, cables, batteries. Each has a different downstream route." },
      { name: "Pull the data", text: "Anything with storage is separated before dismantling, and the drive is wiped or destroyed with the method recorded." },
      { name: "Dismantle", text: "Items are broken down into fractions: ferrous, aluminium, copper, boards, plastics, glass, batteries." },
      { name: "Send each fraction on", text: "Boards to a refiner, metals to a mill, CRT glass to a processor equipped for leaded glass, batteries on their own route." },
      { name: "Account for it", text: "The batch is weighed in and out. Nothing is landfilled and nothing is burned." },
    ],
    accepts: ["IT equipment of every kind", "Displays — flat panel and CRT", "Large appliances — fridges, washing machines, AC units", "Small appliances and power tools", "Cables, chargers and adapters", "Batteries, separated by chemistry"],
    doesNotAccept: ["General household waste", "Furniture and mattresses", "Construction debris", "Biomedical and chemical waste", "Pressurised cylinders"],
    scenarios: [
      { title: "Household with a bit of everything", body: "A laptop, a mixer, a set-top box and a bag of cables. Four streams in one collection, sorted at the door rather than at the yard." },
      { title: "Shop refit — counters, displays, a fridge", body: "The fridge goes on the large-appliance route, the displays on the panel route, and the cabling to copper. Three routes, one visit." },
      { title: "Institution clearing a storeroom", body: "A mixed load with no inventory. The count is built at the door, data-bearing items are separated first, and the rest is weighed and recorded." },
    ],
  },

  "/battery-recycling/": {
    steps: [
      { name: "Identify the chemistry", text: "Lead-acid, lithium-ion, or alkaline and coin cells. Each has a different route and a different risk." },
      { name: "Isolate the damaged ones", text: "A swollen or leaking cell is separated immediately and never packed with other batteries." },
      { name: "Tape the terminals", text: "On loose cells, tape the contacts so they cannot short against each other in transit." },
      { name: "Route to the right processor", text: "Lead plates to lead recovery, lithium to a processor equipped for it, alkaline to a dry-cell route." },
      { name: "Record the batch", text: "Weight and count, with the chemistry noted — that is what makes the downstream route verifiable." },
    ],
    comparison: {
      caption: "Three chemistries, three routes",
      head: ["Chemistry", "Typical source", "Route and risk"],
      rows: [
        ["Lead-acid", "UPS, inverter, vehicle", "Lead and plastic recovered, acid neutralised. Heavy; leaks acid if crushed"],
        ["Lithium-ion", "Phones, laptops, power banks, e-scooters", "Discharged, sorted, sent to a lithium processor. Fire risk if damaged"],
        ["Alkaline / coin", "Remotes, clocks, small devices", "Dry-cell route. Low value, low risk, still not household waste"],
      ],
    },
    scenarios: [
      { title: "Home with a dead UPS battery", body: "A single lead-acid block, heavy and worth something as material. Collected on the battery route, not with the household load." },
      { title: "Office with 20 UPS units", body: "Collected as one batch with the weight recorded. The lead value is real, and the record covers the count." },
      { title: "Swollen power bank", body: "A safety item. Kept outside on a non-flammable surface, flagged at booking, and handled separately — never packed with other batteries." },
    ],
  },

  "/corporate-e-waste-recycling/": {
    steps: [
      { name: "Scope and quote", text: "Device types, counts, sites, access and any deadline. That is enough to quote without a site visit in most cases." },
      { name: "Agree the method", text: "Which devices are wiped, which are destroyed, which are resold. Agreed before collection so nothing is decided in a corridor." },
      { name: "Collect on schedule", text: "One visit or a programme of visits, with an escort and a loading point agreed in advance." },
      { name: "Process and record", text: "Inventory, destruction records per serial, and a value note where equipment was resold." },
      { name: "Reconcile and close", text: "The set reconciles against your asset register. That is what closes the file, not the collection note." },
    ],
    priceFactors: [
      { factor: "Volume", effect: "Larger batches carry a lower per-unit cost; a single item is a minimum charge." },
      { factor: "Working share", effect: "Resaleable equipment offsets the disposal cost, sometimes to zero." },
      { factor: "Data-bearing devices", effect: "Destruction work is priced on the number of drives, not the number of boxes." },
      { factor: "Access and hours", effect: "After-hours, multi-floor and gated sites add logistics cost." },
      { factor: "Documentation", effect: "Per-site, per-department records cost more than one batch summary." },
    ],
    scenarios: [
      { title: "IT company, quarterly refresh", body: "A standing arrangement: a scheduled visit each quarter, one inventory per visit, and destruction records that match the serials on the machines." },
      { title: "Bank branch closure", body: "Everything with storage is destroyed rather than wiped, and the record names each serial. The branch file closes with a single set of documents." },
      { title: "Manufacturing plant, control-room upgrade", body: "Industrial PCs and HMIs with proprietary storage. Destroyed on site where policy requires it, with witnessed destruction and a per-serial record." },
    ],
  },
};

export function expandedFor(path: string): ExpandedContent | undefined {
  if (EXPANDED[path]) return EXPANDED[path];
  // nearest ancestor match, so a child page inherits its parent's blocks
  const segments = path.split("/").filter(Boolean);
  while (segments.length > 1) {
    segments.pop();
    const candidate = `/${segments.join("/")}/`;
    if (EXPANDED[candidate]) return EXPANDED[candidate];
  }
  return undefined;
}
