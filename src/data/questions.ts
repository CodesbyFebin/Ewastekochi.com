// Questions people actually ask, and the answers we give on the phone.
//
// These are written in the customer's voice because they are the questions that
// arrive that way. No names, no dates, no ratings — nothing here is a review, and
// nothing is attributed to a person who does not exist.
//
// Page-specific sets win; everything else falls back to GENERIC_QUESTIONS, which
// are still specific to how collection works here rather than filler.

export interface QA {
  q: string;
  a: string;
}

export const PAGE_QUESTIONS: Record<string, QA[]> = {
  "/": [
    {
      q: "Do you actually come to my area, or is this one of those 'contact us for a quote' sites?",
      a: "Kochi city and Ernakulam district are standard coverage — a household collection is free for eligible items and gets a real slot. The other districts are feasibility checks, and the coverage page says which is which rather than pretending everywhere is the same.",
    },
    {
      q: "What if I only have one old laptop?",
      a: "That is a normal request. It joins a route that is already passing your area, so the slot depends on the day rather than on a dedicated trip. Send the area and a photo and you get a yes or a day.",
    },
    {
      q: "Will you tell me what it is worth before you come?",
      a: "Yes — send the model, condition and photos and you get an indicative band. The confirmed figure comes at the door, because a photo cannot show a battery that holds four minutes of charge.",
    },
    {
      q: "What happens to the hard drive?",
      a: "It is removed and either wiped with verification or physically destroyed, and the method is recorded. Nothing with storage is resold intact.",
    },
    {
      q: "Is there a charge for a home pickup?",
      a: "No, for eligible household items inside Kochi and Ernakulam district. Business batches start at ₹499, and out-of-district work is quoted before anyone drives out.",
    },
    {
      q: "Can I hand over a TV and an inverter battery at the same time?",
      a: "Yes, but say so when booking. A CRT television needs a two-person lift and a different vehicle, and a battery is handled as a separate stream — both change the plan.",
    },
    {
      q: "Do I need to be home?",
      a: "Yes. Items are counted at handover and anything with storage has its destruction method agreed on the spot, so somebody has to be there to confirm.",
    },
    {
      q: "What if I don't like the price you offer?",
      a: "You keep the option to decline and still have the items recycled at no cost. The pickup does not depend on the sale.",
    },
  ],

  "/home-e-waste-pickup/": [
    {
      q: "How soon can you come?",
      a: "A small item can sometimes join a route within a working day. A planned slot is usually one to three days, and bulky items or clearouts need two to three days because the vehicle changes.",
    },
    {
      q: "Do you collect from apartments?",
      a: "Yes. Tell us the floor, whether there is a lift, and where a vehicle can stop. A residents' association can book one collection for the whole building if each household is counted separately at handover.",
    },
    {
      q: "What exactly is 'eligible'?",
      a: "Items that can be handled in a normal collection: laptops, phones, cables, small appliances, printers, monitors, flat-panel televisions and batteries. CRT sets and large appliances are collected too, with notice.",
    },
    {
      q: "Can someone else hand over on my behalf?",
      a: "Yes, if they have the item list and can confirm the data question. The count is done in front of whoever hands it over, so the record matches reality.",
    },
    {
      q: "Do you take broken items?",
      a: "Yes — a dead device is a normal recycling item. It simply carries no buyback value.",
    },
    {
      q: "Will you take the packaging too?",
      a: "Cardboard and foam are not e-waste and are not part of the collection. Hand over the device, its charger and any cables.",
    },
    {
      q: "What if I am not ready when you arrive?",
      a: "Say so before the slot. A route is built around timing, and a missed stop usually means the next available day rather than a wait at your gate.",
    },
    {
      q: "Is the pickup really free, or is there a catch at the door?",
      a: "It is free for eligible household items in the district. The only thing that changes the price is a business batch, an out-of-district trip, or an item that needs a different vehicle — and all three are confirmed before the visit.",
    },
  ],

  "/data-destruction/": [
    {
      q: "How do I know the data is actually gone?",
      a: "Because the method is named per device and the result is recorded. A drive is either sanitised with verification or physically destroyed — not 'wiped' with a vague promise.",
    },
    {
      q: "Is formatting enough?",
      a: "No. A format removes the index, not the data. Recovering files from a formatted drive is routine.",
    },
    {
      q: "Do you degauss SSDs?",
      a: "No — degaussing has no effect on flash memory. SSDs are either sanitised with a controller-level command where the drive supports it, or physically destroyed.",
    },
    {
      q: "Can you destroy drives on site?",
      a: "For a business batch, physical destruction can be arranged at your premises where the volume justifies it. Otherwise drives are removed, sealed and destroyed with the serials recorded.",
    },
    {
      q: "What do I get as proof?",
      a: "A destruction record naming each serial and the method used, issued with the collection inventory so the two documents reconcile.",
    },
    {
      q: "My drive is dead and won't spin — can it still be destroyed?",
      a: "Yes, and that is the usual case. A dead drive cannot be wiped, so it is destroyed physically and the record says destroyed rather than sanitised.",
    },
    {
      q: "How long does it take?",
      a: "A handful of drives in a single visit are handled at handover. A server's worth of disks is processed after collection, with the record following within a day.",
    },
    {
      q: "Can you sign an NDA?",
      a: "Yes, before the first pickup. Agreeing the record format and the NDA up front is cheaper than retro-fitting them to a batch already processed.",
    },
  ],

  "/itad/": [
    {
      q: "We have 40 laptops and no asset register. Can you still take them?",
      a: "Yes, and building the list becomes part of the job. The inventory is created at handover from the serials on the machines, which is usually more accurate than a register nobody updated.",
    },
    {
      q: "Do you buy the equipment or charge for disposal?",
      a: "Both, on the same job. Working units are quoted individually and that value comes off the cost; dead units are recycled. The reconciliation set shows which was which.",
    },
    {
      q: "What about devices still enrolled in MDM?",
      a: "Release them before pickup. A device that is still managed cannot be verified as wiped, so it is destroyed rather than resold — which costs you the residual value.",
    },
    {
      q: "Can you work to our data policy rather than yours?",
      a: "Within reason, yes. If your policy names a standard or a destruction method, send it before the first batch and the record is built to match.",
    },
    {
      q: "How is the value of a mixed batch worked out?",
      a: "Per item where the model and condition allow, as a lot where they do not. You see the basis before agreeing, not a single number with no workings.",
    },
    {
      q: "Can you collect from multiple branches?",
      a: "Yes, as a scheduled programme rather than one trip. Each branch gets its own list so the records match departmental registers.",
    },
    {
      q: "What happens to the data on a device you resell?",
      a: "It is wiped with verification before resale, and the wipe is recorded against the serial. Devices that cannot be verified are dismantled instead.",
    },
    {
      q: "Do you provide certificates of destruction?",
      a: "Yes — serial-level, issued with the inventory. If your compliance team needs a specific format, send the template before the first pickup.",
    },
  ],

  "/sell-old-mobile/": [
    {
      q: "How much will I actually get for my phone?",
      a: "Model, storage, screen condition and battery health decide it. Send photos and those details for an indicative figure; the confirmed one is set at inspection because a photo cannot show a tired battery.",
    },
    {
      q: "Do you buy phones that are locked?",
      a: "No. Sign out of the account and disable Find My or the equivalent first — a locked device cannot be verified, so it cannot be resold.",
    },
    {
      q: "What about a phone with a cracked screen?",
      a: "Usually recycled rather than bought, unless the model is recent and the rest is sound. The panel is the most expensive part to replace.",
    },
    {
      q: "Is it safe to hand over my phone?",
      a: "Back up, sign out, factory reset, remove the SIM and memory card before handover. If you would rather not do that yourself, it can be wiped as part of the collection with the method recorded.",
    },
    {
      q: "Can you pay on the spot?",
      a: "Yes, at handover once the device is inspected and the figure is agreed.",
    },
    {
      q: "Do you take a batch of office handsets?",
      a: "Yes. Send the model list and count; released working devices are quoted per unit and the rest are recycled, with the record covering the batch.",
    },
    {
      q: "What if the phone has a swollen battery?",
      a: "It is a safety item, not a sale. Do not charge it, keep it outside on a non-flammable surface, and tell us before collection so it is handled separately.",
    },
    {
      q: "Do you buy tablets too?",
      a: "Yes, on the same basis: model, screen condition, battery health, and whether the account is released.",
    },
  ],

  "/scrap-price/": [
    {
      q: "Why is the price a range and not a fixed number?",
      a: "Because condition decides most of it and a photo cannot show a failing keyboard, a tired battery or a dead drive. The range narrows to a figure at inspection, and that figure is what gets paid.",
    },
    {
      q: "Is the price per kilo?",
      a: "No. Weight tells us transport cost, not value. A desktop tower is mostly steel by weight and mostly circuit board by value, so per-kilo pricing flattens a working machine and a dead one into one number.",
    },
    {
      q: "What is worth the most?",
      a: "Working business laptops and recent servers, because they can be resold. Loose components — RAM, SSDs, graphics cards — hold value even when the machine they came from is dead.",
    },
    {
      q: "Do you buy broken devices?",
      a: "Sometimes, at material value. Usually they are recycled at no cost instead, and the pickup still happens.",
    },
    {
      q: "Can I keep the hard drive and still sell the laptop?",
      a: "Yes, at a lower price. For a business that is often the right trade — the data stays with you and the machine still has value.",
    },
    {
      q: "Are these prices current?",
      a: "They are the bands published for this service and are reviewed periodically. Market movement means the figure at inspection is the one that counts.",
    },
    {
      q: "What if I disagree with the figure at the door?",
      a: "Decline it. The items are recycled at no cost instead and the pickup still happens. Nobody is obliged to sell.",
    },
    {
      q: "Do you pay for televisions?",
      a: "A working flat panel may carry a small value; a CRT is scrap only, and the leaded glass makes it a cost rather than a payment.",
    },
  ],

  "/recycling/": [
    {
      q: "Where do I take old electronics if I don't want a pickup?",
      a: "There is no walk-in counter that takes everything. Drop-off is by prior arrangement at the Thrippunithura office, and for anything bulky a collection is the practical route.",
    },
    {
      q: "Can I put cables and chargers in with the rest?",
      a: "Yes. They go into the copper recovery stream and are worth more as a sorted stream than as a bag of rubbish.",
    },
    {
      q: "What can't you take?",
      a: "Furniture, files, stationery, construction debris, and biomedical or chemical waste. Those are different streams, and mixing them creates a problem for whoever collects the batch.",
    },
    {
      q: "What happens to a device that still works?",
      a: "It is tested, wiped and resold where possible — which is also where a buyback value comes from. Dead devices are dismantled for material recovery.",
    },
    {
      q: "Is burning cable to get the copper still a thing?",
      a: "Yes, and it is illegal and dangerous. It releases dioxins, and it is one reason the formal channel exists.",
    },
    {
      q: "Do you recycle batteries with the rest?",
      a: "No — batteries are separated. A punctured lithium cell in a mixed load is a fire risk, and a lead-acid block leaks acid.",
    },
    {
      q: "How do I know it isn't just going to a landfill?",
      a: "Ask what happens to the material and who processes each fraction. A recycler can answer; a per-kilo buyer usually cannot.",
    },
    {
      q: "Do you take small appliances like mixers and kettles?",
      a: "Yes, as part of a household load. They carry little individual value but the motors and wiring are recovered.",
    },
  ],

  "/disposal/old-tv/": [
    {
      q: "Can I put an old TV out with the household waste?",
      a: "No. A television is a display assembly, a board and a casing that each go to a different stream, and a CRT tube contains leaded glass that should never be crushed.",
    },
    {
      q: "How heavy is a CRT?",
      a: "A 29-inch set is around 35 kg of glass and metal in a case never designed to be carried by one person. That is why CRT collection is planned rather than same-day.",
    },
    {
      q: "The screen is cracked — will you still take it?",
      a: "Yes, as recycling. Tape the panel so glass does not spread, and expect no buyback value.",
    },
    {
      q: "Do I need to take it off the wall bracket?",
      a: "Yes. We do not remove wall-mounted sets — the television needs to be down and ready before the visit.",
    },
    {
      q: "What about the remote and the set-top box?",
      a: "Send them with the set. Cables, remotes and set-top boxes are all part of the same electronics stream.",
    },
    {
      q: "Will you take it from an upstairs flat?",
      a: "Yes, with the floor and lift details agreed first. A CRT from the third floor is a two-person job and a different slot.",
    },
    {
      q: "Is a working TV worth anything?",
      a: "Sometimes a small amount, for a recent working set. Most televisions are recycled rather than bought.",
    },
    {
      q: "How quickly can you collect?",
      a: "A flat panel can usually join a route within a day or two. A CRT needs two to three days' notice because of the vehicle and the lift.",
    },
  ],
};

export const GENERIC_QUESTIONS: QA[] = [
  {
    q: "Do you cover my area?",
    a: "Kochi city and Ernakulam district are standard coverage, with free household collection for eligible items. The other districts are feasibility checks — volume, access and route are reviewed before a date is agreed.",
  },
  {
    q: "What do I need to send to book?",
    a: "The item list with rough counts, your area, a photo of the pile, and whether anything holds data. That is enough to confirm a slot or say plainly that a different plan is needed.",
  },
  {
    q: "How is the price decided?",
    a: "Item type, model, condition and whether it powers on. A working device is priced against what it can be resold for; a dead one is priced as material, or recycled at no cost.",
  },
  {
    q: "What happens to anything with storage?",
    a: "The drive is removed and either wiped with verification or physically destroyed, and the method is recorded against the serial. Nothing with storage is resold intact.",
  },
  {
    q: "Is there a charge?",
    a: "Household collection is free for eligible items inside Kochi and Ernakulam district. Business batches start at ₹499 depending on volume and access, and out-of-district work is quoted before the visit.",
  },
  {
    q: "Can I decline the offer and still have it collected?",
    a: "Yes. The items are recycled at no cost instead and the pickup still happens — the collection does not depend on the sale.",
  },
  {
    q: "How much notice do you need?",
    a: "A small item may fit a passing route within a working day. Clearouts, CRT televisions and large appliances usually need two to three days.",
  },
  {
    q: "Do I need to be present?",
    a: "Yes. Items are counted at handover and the destruction method for anything with storage is agreed on the spot.",
  },
];

// Team tips. Written by the team, labelled as team tips — not customer reviews.
export const COMMUNITY_NOTES: Record<string, string[]> = {
  default: [
    "Take the SIM and memory cards out before the phone leaves your hands — they are the two things people most often forget, and neither is recyclable.",
    "A swollen battery is not a recycling decision for later. Put it outside on a non-flammable surface and say so when booking.",
    "Photograph the pile before collection. It settles any later question about what was handed over, and it takes ten seconds.",
    "If a device still powers on, say so at booking — it may carry a buyback value instead of going straight to dismantling.",
  ],
  data: [
    "Formatting is not wiping. A format removes the index; recovery tools do not care about the index.",
    "On a server, the controller cache and the boot device are storage too, and they are the two most often missed.",
    "A dead drive cannot be wiped, so it is destroyed physically — the record says destroyed, not sanitised, and that distinction matters in an audit.",
    "Release MDM enrolment before pickup. A managed device cannot be verified as wiped, so it loses its resale value.",
  ],
  buyback: [
    "Battery health decides more of a phone's price than its age does.",
    "A missing hard drive halves a server's value — keep it if the data matters, expect a lower figure if you do.",
    "Original charger and box help a little; they do not rescue a failing hinge.",
    "Declining a figure is normal. The pickup still happens and the items are recycled at no cost.",
  ],
  locations: [
    "Outside Ernakulam district, consolidate at one address before booking — a single collection point turns a marginal trip into a workable one.",
    "For institutions, departments are listed separately so the record reconciles against their own registers.",
    "A feasibility check is a real answer, not a soft no: it comes back as a date or a reason.",
    "State the floor and the vehicle access up front. Those two details decide whether a slot is possible at all.",
  ],
};

export function questionsFor(path: string): QA[] {
  if (PAGE_QUESTIONS[path]) return PAGE_QUESTIONS[path];
  // Fall back to a section-level match so a disposal guide still gets relevant answers.
  if (path.startsWith("/data-destruction") || path.startsWith("/hard-drive") || path.startsWith("/ssd") || path.startsWith("/server-data") || path.startsWith("/mobile-data"))
    return PAGE_QUESTIONS["/data-destruction/"];
  if (path.startsWith("/sell-") || path.startsWith("/marketplace") || path.startsWith("/scrap-price"))
    return PAGE_QUESTIONS["/sell-old-mobile/"];
  if (path.startsWith("/locations/")) return GENERIC_QUESTIONS;
  return GENERIC_QUESTIONS;
}

export function notesFor(path: string): string[] {
  if (path.startsWith("/data-destruction") || path.startsWith("/hard-drive") || path.startsWith("/ssd") || path.startsWith("/server-data") || path.startsWith("/itad") || path.startsWith("/chain-of-custody"))
    return COMMUNITY_NOTES.data;
  if (path.startsWith("/sell-") || path.startsWith("/marketplace") || path.startsWith("/scrap-price") || path.startsWith("/pricing"))
    return COMMUNITY_NOTES.buyback;
  if (path.startsWith("/locations/") || path.startsWith("/coverage"))
    return COMMUNITY_NOTES.locations;
  return COMMUNITY_NOTES.default;
}
