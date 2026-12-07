// Disposal guides, one per item type.
//
// These exist because the query data shows a large cluster of "how to dispose of X"
// searches with impressions and no clicks: 60 TV queries alone, plus batteries,
// fridges, printers and monitors. One page per item, each with the hazards and the
// route that actually differ between them — not the same paragraph with the noun
// swapped.
export interface DisposalItem {
  slug: string;
  name: string;
  /** 50-60 word direct answer. */
  answer: string;
  lede: string;
  hazards: string[];
  route: string[];
  /** Search phrasings this page is written to answer. */
  queries: string[];
  related: { label: string; path: string }[];
}

export const DISPOSAL_ITEMS: DisposalItem[] = [
  {
    slug: "old-tv",
    name: "Old TV",
    lede: "The bulkiest thing most households ever try to get rid of, and the one most likely to end up on a roadside.",
    answer:
      "To dispose of an old TV in Kochi, book a collection rather than leaving it out: LED and LCD sets are dismantled for panels, boards and metals, while CRT sets need advance notice because of leaded glass and weight. Pickup covers Kochi and Ernakulam, and a working set may carry a small buyback value.",
    hazards: [
      "CRT tubes contain leaded glass — never break one to make it fit somewhere.",
      "Capacitors inside a set can hold charge after it is unplugged.",
      "Panels crack into sharp fragments; tape a shattered screen before moving it.",
    ],
    route: [
      "Back cover off, boards and cables removed.",
      "Panel and glass separated from the casing.",
      "Plastics, metals and boards go to their own streams; CRT glass to a processor equipped for it.",
    ],
    queries: [
      "how to dispose of old tv", "how to dispose of tv", "how to dispose of a broken tv",
      "how to dispose of my old tv", "old tv free pickup", "tv disposal near me",
      "how to recycle old tv", "how to recycle tv", "how to recycle led tv",
      "how to dispose of old led tv", "how to dispose of old lcd tv", "how to dispose of a flat screen tv",
      "old tv collection near me", "dump tv", "tv recycle",
    ],
    related: [
      { label: "TV recycling service", path: "/tv-recycling-kochi/" },
      { label: "Old TV scrap value", path: "/old-tv-scrap-value/" },
      { label: "Sell an old TV", path: "/sell-old-tv/" },
    ],
  },
  {
    slug: "crt-tv",
    name: "CRT / Tube TV",
    lede: "The heaviest, least wanted object in household e-waste — and the one with the most specific handling rules.",
    answer:
      "A CRT or tube TV has to be collected, not binned: the funnel glass contains lead, the set weighs 25–40 kg, and the copper yoke is the only part with scrap value. In Kochi, give two to three working days' notice, do not break the tube, and expect a two-person lift rather than a doorstep handover.",
    hazards: [
      "Leaded glass in the funnel section — a landfill and health problem if crushed.",
      "Phosphor coating inside the screen.",
      "A charged capacitor and a heavy tube that can implode if struck.",
    ],
    route: [
      "Casing opened, boards and copper yoke removed.",
      "Tube separated and sent to a leaded-glass processor.",
      "Metals and plastics recovered; the tube is a cost, not a value.",
    ],
    queries: [
      "old tube tv recycling", "old crt tv disposal", "recycle crt tv", "dispose of old tube tv",
      "how to dispose of crt tv", "how to dispose of tube tv", "how to recycle tube tv",
      "how to dispose of old box tv", "are old crt tvs hazardous waste", "plasma tv disposal",
    ],
    related: [
      { label: "Old TV disposal", path: "/disposal/old-tv/" },
      { label: "TV recycling service", path: "/tv-recycling-kochi/" },
      { label: "Old TV scrap value", path: "/old-tv-scrap-value/" },
    ],
  },
  {
    slug: "crt-monitor",
    name: "CRT Monitor",
    lede: "An office relic that is heavier than it looks and carries the same leaded glass as a CRT television.",
    answer:
      "CRT monitors are collected as a separate stream from flat panels because the tube is leaded glass. In Kochi they are accepted with advance notice, they carry no buyback value, and an office with a stack of them should state the count and the floor before the visit — the weight decides the vehicle.",
    hazards: [
      "Leaded glass in the tube.",
      "Stored charge in the high-voltage section.",
      "Weight: a 17-inch CRT is around 15–20 kg and awkward to carry alone.",
    ],
    route: [
      "Housing opened and boards removed.",
      "Tube separated for leaded-glass processing.",
      "Copper and steel recovered from the chassis.",
    ],
    queries: ["crt monitor recycling", "crt monitor disposal", "crt monitor disposal dangerous", "crt monitor scrap value"],
    related: [
      { label: "Monitor recycling", path: "/monitor-recycling/" },
      { label: "Old TV disposal", path: "/disposal/old-tv/" },
      { label: "Office pickup", path: "/office-e-waste-pickup/" },
    ],
  },
  {
    slug: "fridge",
    name: "Refrigerator",
    lede: "An appliance with refrigerant in it, which makes degassing the first step and scrap value the second.",
    answer:
      "To dispose of a fridge in Kochi, have the refrigerant recovered by a technician first, then book a collection: the compressor, copper and steel carry scrap value, the insulation foam and refrigerant do not. A unit that has not been degassed should not be punctured or crushed, and pickup needs the size and the floor stated.",
    hazards: [
      "Refrigerant must be recovered, not vented.",
      "Insulation foam can contain blowing agents that must not be shredded casually.",
      "Compressor oil is a hazardous residue.",
    ],
    route: [
      "Refrigerant recovered by a technician.",
      "Compressor and copper lines removed for metal recovery.",
      "Steel shell and plastics separated; foam handled as a separate fraction.",
    ],
    queries: ["how to dispose of a fridge", "fridge disposal", "refrigerator scrap", "old fridge pickup"],
    related: [
      { label: "Air conditioner scrap", path: "/air-conditioner-recycling/" },
      { label: "Electronic scrap buyers", path: "/electronic-scrap-buyers/" },
      { label: "Home pickup", path: "/home-e-waste-pickup/" },
    ],
  },
  {
    slug: "washing-machine",
    name: "Washing Machine",
    lede: "Mostly steel and a motor, with a control board that makes it electronics rather than plain scrap.",
    answer:
      "A washing machine is collected as an appliance: the motor, the drum and the steel carry scrap value, the control board goes into the electronics stream, and the unit has to be disconnected and drained before it is moved. State the size and the floor — a front-loader is heavier than it looks and will not go down a narrow stair easily.",
    hazards: [
      "Water left in the drum or pump.",
      "A mains-powered control board even when the machine is 'dead'.",
      "Weight and bulk on stairs.",
    ],
    route: [
      "Drained and disconnected by the owner.",
      "Motor and wiring removed.",
      "Steel drum and casing to metal recovery; board to electronics.",
    ],
    queries: ["how to dispose of a washing machine", "washing machine scrap", "old washing machine pickup"],
    related: [
      { label: "Home pickup", path: "/home-e-waste-pickup/" },
      { label: "Electronic scrap buyers", path: "/electronic-scrap-buyers/" },
      { label: "Bulk pickup", path: "/bulk-e-waste-pickup/" },
    ],
  },
  {
    slug: "air-conditioner",
    name: "Air Conditioner",
    lede: "Two units in two places, refrigerant in the circuit, and copper that is worth recovering.",
    answer:
      "Disposing of an air conditioner starts with a technician: the refrigerant has to be recovered before the unit moves, and the indoor and outdoor units are collected as one job. Copper coils, the compressor and the aluminium fins carry scrap value; the circuit boards go to electronics recovery. Tell us the floor and whether the outdoor unit is on a bracket.",
    hazards: [
      "Refrigerant — must be recovered, never vented.",
      "Capacitors that hold charge after isolation.",
      "An outdoor unit on a bracket three floors up.",
    ],
    route: [
      "Degassed and removed by a technician.",
      "Copper coils and compressor to metal recovery.",
      "Boards to electronics; casing to metal and plastic streams.",
    ],
    queries: ["how to dispose of an air conditioner", "ac disposal", "old ac scrap", "split ac disposal"],
    related: [
      { label: "AC scrap & recycling", path: "/air-conditioner-recycling/" },
      { label: "Electronic scrap buyers", path: "/electronic-scrap-buyers/" },
      { label: "Bulk pickup", path: "/bulk-e-waste-pickup/" },
    ],
  },
  {
    slug: "microwave",
    name: "Microwave Oven",
    lede: "A magnetron, a capacitor that can bite, and a steel box — not something to open on a kitchen table.",
    answer:
      "A microwave is collected whole and dismantled by someone who knows what is inside: the magnetron and the high-voltage capacitor are the two parts that injure people who open one. In Kochi it is accepted as an appliance, needs no special notice, and the steel, transformer and wiring carry the recovery value.",
    hazards: [
      "The high-voltage capacitor can hold a lethal charge after unplugging.",
      "The magnetron is a sealed component and should not be broken open.",
      "Damaged door seals mean the unit should not be run again.",
    ],
    route: [
      "Collected whole — never opened by the owner.",
      "Capacitor discharged, magnetron and transformer removed.",
      "Steel casing and wiring to metal recovery.",
    ],
    queries: ["how to dispose of a microwave", "microwave scrap", "old microwave disposal"],
    related: [
      { label: "Home pickup", path: "/home-e-waste-pickup/" },
      { label: "Small appliances", path: "/disposal/small-appliances/" },
      { label: "Electronic scrap buyers", path: "/electronic-scrap-buyers/" },
    ],
  },
  {
    slug: "small-appliances",
    name: "Small Appliances",
    lede: "Mixers, rice cookers, kettles, irons, induction plates — the category most often given to a scrap buyer and least often documented.",
    answer:
      "Small appliances in Kochi are collected as part of a household pickup: mixers, kettles, rice cookers, induction plates, irons and fans all go into the same stream. They carry little individual value, so they are recycled rather than bought, and the motor and wiring are the parts recovered.",
    hazards: [
      "Damaged mains leads and cracked plugs.",
      "Heating elements that stay hot long after use.",
      "Blades and sharp internal parts in mixers and food processors.",
    ],
    route: [
      "Collected with the household load.",
      "Motors, wiring and heating elements separated.",
      "Plastics and metals recovered; the rest to residual.",
    ],
    queries: ["how to dispose of small appliances", "mixer grinder scrap", "old fan disposal"],
    related: [
      { label: "Home pickup", path: "/home-e-waste-pickup/" },
      { label: "Electronic scrap buyers", path: "/electronic-scrap-buyers/" },
      { label: "What is e-waste", path: "/e-waste/" },
    ],
  },
  {
    slug: "bulbs-and-tubes",
    name: "Bulbs & Tube Lights",
    lede: "The one electrical item in the house that should not be put in a glass recycling bin either.",
    answer:
      "Fluorescent tubes and compact lamps contain a small amount of mercury, so they are not glass recycling and not household waste. In Kochi they are collected with a household load, kept intact, and routed separately from ordinary glass; broken tubes should be swept up carefully and not handled bare-handed.",
    hazards: [
      "Mercury vapour in fluorescent tubes and CFLs.",
      "Broken glass with a phosphor coating.",
      "LED bulbs are safer but still electronic waste, not glass.",
    ],
    route: [
      "Collected intact where possible.",
      "Separated from ordinary glass and from other e-waste.",
      "Sent to a lamp processor for mercury recovery.",
    ],
    queries: ["how to dispose of tube lights", "cfl bulb disposal", "bulb disposal"],
    related: [
      { label: "What is e-waste", path: "/e-waste/" },
      { label: "Home pickup", path: "/home-e-waste-pickup/" },
      { label: "Recycling", path: "/recycling/" },
    ],
  },
  {
    slug: "laptop",
    name: "Laptop",
    lede: "The most valuable thing in household e-waste, and the one with the most personal data on it.",
    answer:
      "To dispose of a laptop in Kochi, wipe it first — sign out of the account, reset, remove any company enrolment — then either sell it if it works or recycle it if it does not. Working machines carry a buyback value; the drive is destroyed or sanitised before anything is resold, and the battery is removed before dismantling.",
    hazards: [
      "A swollen battery is a fire risk — do not charge it.",
      "Personal data survives a delete; it needs a wipe.",
      "Account locks make a device unsellable and unverifiable.",
    ],
    route: [
      "Drive removed and destroyed or sanitised.",
      "Battery removed for the battery stream.",
      "Board, screen, metals and plastics separated.",
    ],
    queries: ["how to dispose of a laptop", "old laptop disposal", "laptop scrap"],
    related: [
      { label: "Laptop recycling", path: "/laptop-recycling/" },
      { label: "Sell old laptop", path: "/sell-old-laptop/" },
      { label: "Data destruction", path: "/data-destruction/" },
    ],
  },
  {
    slug: "mobile-phone",
    name: "Mobile Phone",
    lede: "A lithium cell, a screen and a copy of your messages, all in a drawer.",
    answer:
      "To dispose of an old phone in Kochi, sign out of the account, disable Find My or the equivalent, factory reset, and then either sell it or recycle it. Working unlocked phones carry value; locked, water-damaged or swollen-battery handsets are recycled, and the battery is removed and handled separately.",
    hazards: [
      "Swollen lithium cells ignite if punctured.",
      "Account locks prevent resale and verification.",
      "Water damage can leave a cell unstable.",
    ],
    route: [
      "Reset and verified, or destroyed if locked.",
      "Battery removed for the lithium stream.",
      "Board to a refiner for precious-metal recovery; screen and casing separated.",
    ],
    queries: ["how to dispose of old mobile", "old phone disposal", "mobile scrap"],
    related: [
      { label: "Mobile phone recycling", path: "/mobile-phone-recycling/" },
      { label: "Sell old mobile", path: "/sell-old-mobile/" },
      { label: "Mobile data wiping", path: "/mobile-data-wiping/" },
    ],
  },
  {
    slug: "printer",
    name: "Printer",
    lede: "The device most often forgotten in an office clearance, and the one most likely to hold a copy of everything.",
    answer:
      "Printers and multifunction devices are collected as e-waste, and any model with an internal disk is treated as data-bearing: the drive is removed and destroyed or sanitised before the chassis is dismantled. Cartridges are separated from the machine, and floor-standing copiers need access details before the visit.",
    hazards: [
      "Toner dust is a respiratory irritant.",
      "A hard disk with stored scans in most multifunction models.",
      "Heavy floor-standing copiers and narrow doorways.",
    ],
    route: [
      "Drive located and removed first.",
      "Cartridges separated into the consumables stream.",
      "Chassis dismantled into metal, plastic and boards.",
    ],
    queries: ["how to dispose of a printer", "old printer disposal", "printer scrap"],
    related: [
      { label: "Printer recycling", path: "/printer-recycling/" },
      { label: "Office pickup", path: "/office-e-waste-pickup/" },
      { label: "Data destruction", path: "/data-destruction/" },
    ],
  },
  {
    slug: "monitor",
    name: "Monitor",
    lede: "A display, not a computer — unless it is an all-in-one, in which case it is a computer with a screen.",
    answer:
      "Monitors are collected with other e-waste and dismantled into panel, boards and casing. They carry no data of their own, with one exception: an all-in-one desktop is a computer and its drive needs wiping first. Cracked panels are recycling only, and an office floor of monitors is a single planned visit.",
    hazards: [
      "Cracked panels shed sharp fragments.",
      "Backlights and boards carry the recoverable materials.",
      "All-in-one units hold a drive.",
    ],
    route: [
      "Panel separated from the chassis.",
      "Boards and power supply removed.",
      "Plastics and metals recovered.",
    ],
    queries: ["how to dispose of a monitor", "old monitor disposal", "monitor scrap"],
    related: [
      { label: "Monitor recycling", path: "/monitor-recycling/" },
      { label: "CRT monitor", path: "/disposal/crt-monitor/" },
      { label: "Office pickup", path: "/office-e-waste-pickup/" },
    ],
  },
  {
    slug: "ups-battery",
    name: "UPS & Inverter Battery",
    lede: "Lead, acid and weight in a sealed box — the most common household battery and the most commonly mishandled.",
    answer:
      "A UPS or inverter battery is collected separately from general e-waste: the lead-acid block goes to lead recovery, the casing and electronics to their own streams. In Kochi it is part of a household pickup, but tell us the size and whether there are stairs, and never let a leaking unit sit indoors.",
    hazards: [
      "Sulphuric acid leaks from a cracked casing.",
      "Lead content — a landfill and health problem.",
      "Weight: a 150 Ah block is around 50 kg.",
    ],
    route: [
      "Battery removed from the UPS or inverter.",
      "Lead plates and plastic casing separated at a lead recovery facility.",
      "Acid neutralised; electronics to e-waste recovery.",
    ],
    queries: ["how to dispose of ups battery", "inverter battery disposal", "old battery disposal"],
    related: [
      { label: "UPS recycling", path: "/ups-recycling/" },
      { label: "Battery recycling", path: "/battery-recycling/" },
      { label: "Lithium battery disposal", path: "/battery-disposal/" },
    ],
  },
  {
    slug: "cables-and-chargers",
    name: "Cables & Chargers",
    lede: "The drawer of mystery cables — copper inside, and worth more as a stream than as a bag of rubbish.",
    answer:
      "Cables, chargers and adapters are collected with a household load and go into the copper recovery stream. They carry small individual value, so they are recycled rather than bought, and they should never be burned to recover the copper — that releases dioxins and is illegal.",
    hazards: [
      "Damaged insulation on a live charger.",
      "Burning cable is toxic and illegal.",
      "Cheap adapters can fail dangerously if reused.",
    ],
    route: [
      "Sorted by type: copper cable, adapters, connectors.",
      "Insulation stripped mechanically, copper baled.",
      "Plastic insulation to its own recovery stream.",
    ],
    queries: ["how to dispose of cables", "old charger disposal", "cable scrap"],
    related: [
      { label: "Electronic scrap buyers", path: "/electronic-scrap-buyers/" },
      { label: "Recycling", path: "/recycling/" },
      { label: "What is e-waste", path: "/e-waste/" },
    ],
  },
  {
    slug: "router",
    name: "Router & Set-Top Box",
    lede: "Small, plastic, and full of a configuration nobody remembers setting.",
    answer:
      "Routers, modems and set-top boxes are collected as small electronics. They hold configuration and sometimes credentials rather than personal files, but they are still wiped or the flash destroyed before resale. Most carry little value; working units are occasionally bought.",
    hazards: [
      "Configuration and credentials stored in flash.",
      "Power adapters of mixed voltage.",
      "Plastic housings that crack and shed.",
    ],
    route: [
      "Config wiped or flash destroyed.",
      "Boards removed; plastics and metals separated.",
      "Working units tested for resale first.",
    ],
    queries: ["how to dispose of a router", "set top box disposal", "old modem disposal"],
    related: [
      { label: "Network equipment recycling", path: "/network-equipment-recycling/" },
      { label: "Home pickup", path: "/home-e-waste-pickup/" },
      { label: "Data destruction", path: "/data-destruction/" },
    ],
  },
  {
    slug: "desktop-computer",
    name: "Desktop Computer",
    lede: "Worth more in parts than as a box, and holding a drive that has to be dealt with first.",
    answer:
      "A desktop is disposed of by removing the drive first — wiped or destroyed — then selling the machine if it works or recycling it if it does not. RAM, the graphics card and the storage hold value separately, which is why a per-kilo price is the wrong measure for a tower.",
    hazards: [
      "The drive holds everything that was ever on the machine.",
      "Dust and a power supply that can hold charge.",
      "Heavy and awkward; do not lift by the front panel.",
    ],
    route: [
      "Drive removed and destroyed or sanitised.",
      "Components priced individually where they have resale value.",
      "Case, power supply and boards to their streams.",
    ],
    queries: ["how to dispose of a desktop", "old computer disposal", "desktop scrap"],
    related: [
      { label: "Computer recycling", path: "/computer-recycling/" },
      { label: "Sell old computer", path: "/sell-old-computer/" },
      { label: "Data destruction", path: "/data-destruction/" },
    ],
  },
  {
    slug: "server",
    name: "Server",
    lede: "A storage problem wearing a hardware costume — arrays, hot spares and a controller cache.",
    answer:
      "Disposing of a server means mapping every drive first: members, hot spares, boot devices and controller cache. Each disk is sanitised or destroyed and recorded by serial, and the chassis goes for metal recovery. A single missed drive in a rack is the most common failure in a server decommission.",
    hazards: [
      "Data spread across an array, not just the visible disks.",
      "Configuration and credentials in flash and on the BMC.",
      "Weight and access: a rack is a maintenance-window job.",
    ],
    route: [
      "Drive map written before anything is removed.",
      "Each drive sanitised and verified, or shredded.",
      "Chassis, PSUs and rails to metal recovery.",
    ],
    queries: ["how to dispose of a server", "server disposal", "old server scrap"],
    related: [
      { label: "Server data erasure", path: "/server-data-erasure/" },
      { label: "Server recycling", path: "/server-recycling-kochi/" },
      { label: "ITAD", path: "/itad/" },
    ],
  },
  {
    slug: "hard-drive",
    name: "Hard Drive & SSD",
    lede: "The one component where disposal is a data decision before it is a recycling decision.",
    answer:
      "A hard drive or SSD should never be resold or recycled with data on it. In Kochi, drives are wiped with a controller-level command where they work, degaussed if magnetic and unreadable, or physically shredded if they cannot be verified — and the method is recorded against the serial.",
    hazards: [
      "A formatted drive is not a wiped drive.",
      "SSDs retain data in cells a software overwrite cannot reach.",
      "Degaussing has no effect on flash.",
    ],
    route: [
      "Serial recorded at handover.",
      "Sanitised and verified, or shredded.",
      "Aluminium and boards recovered from shredded media.",
    ],
    queries: ["how to dispose of a hard drive", "hard drive disposal", "old hard disk disposal"],
    related: [
      { label: "Hard drive shredding", path: "/hard-drive-shredding/" },
      { label: "SSD destruction", path: "/ssd-destruction/" },
      { label: "Data destruction", path: "/data-destruction/" },
    ],
  },
];
