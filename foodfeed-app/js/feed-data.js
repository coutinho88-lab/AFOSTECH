/**
 * AFOSTECH Food Science Feed - Seed Data
 * Archived standalone dataset extracted from AFOSTECH platform.
 */
const FEED_DATA = {
  feedPosts: [
    {
      id: "post-1",
      authorName: "Faith Wanjiru",
      authorAdmissionNo: "AG211-0452/2022",
      authorDegree: "B.Sc. Food Science & Postharvest Tech",
      authorRole: "Student Innovator / Food Technologist",
      authorAvatar: "FW",
      authorColor: "#15803d",
      universityId: "jkuat",
      universityName: "JKUAT (Kenya)",
      timeAgo: "2 hours ago",
      datePosted: "Nov 22, 2026",
      topicTag: "#FoodChemistry",
      topicLabel: "Food Chemistry & Kitchen Science",
      title: "Why Cut Apples & Avocados Turn Brown — And How Lemon Juice Actually Stops It! 🥑🍎",
      content: `Have you ever wondered why slicing an apple or scooping an avocado turns it unappetizingly dark within 20 minutes? 🥑

It's NOT rot or bacterial decay! It's an enzymatic biochemical reaction called Enzymatic Browning.

When you cut plant tissue, you rupture cell vacuoles. An intracellular enzyme called Polyphenol Oxidase (PPO) is suddenly exposed to atmospheric oxygen (O₂). PPO oxidizes phenolic compounds into ortho-quinones, which quickly cross-link and polymerize into melanin—the same dark pigment found in human skin and hair!

💡 The Food Scientist's Hack:
When you squeeze fresh lemon juice over your avocado, two distinct chemical defenses occur simultaneously:
1. Low pH Deactivation: Citric acid drops surface pH below 3.0. PPO's active catalytic copper-binding sites denature and become completely inactive.
2. Ascorbic Acid Reduction: Vitamin C acts as a sacrificial electron donor, reducing ortho-quinones back to colorless diphenols before any melanin pigment can form!

What everyday kitchen chemistry puzzles do you encounter when cooking? Drop your questions below or message me! 👇`,
      mediaType: "image",
      mediaUrl: "assets/feed_avocado.svg",
      mediaCaption: "Microscopic visualization of Polyphenol Oxidase (PPO) enzymatic oxidation vs citric acid chelation in avocado tissue.",
      likesCount: 142,
      repostsCount: 29,
      isLiked: false,
      isReposted: false,
      comments: [
        {
          id: "c1-1",
          authorName: "Marcus Vance",
          authorRole: "Home Cook & Food Blogger",
          authorAvatar: "MV",
          timeAgo: "1 hour ago",
          text: "Fascinating! Does quick blanching in boiling water achieve the same thing by denaturing the enzymes?"
        },
        {
          id: "c1-2",
          authorName: "Faith Wanjiru",
          authorRole: "Innovator / Food Technologist (JKUAT)",
          authorAvatar: "FW",
          timeAgo: "45 mins ago",
          text: "Spot on Marcus! Heating above 85°C for 30–60 seconds irreversibly unravels the tertiary polypeptide chains of PPO. That's why commercial frozen apple slices and canned peaches stay permanently bright!"
        },
        {
          id: "c1-3",
          authorName: "Dr. Willis Owino",
          authorRole: "Senior Lecturer in Post-Harvest Tech",
          authorAvatar: "WO",
          timeAgo: "20 mins ago",
          text: "Great public communication Faith! You can also mention that vacuum packaging or submerging in cold water starves the reaction of atmospheric O₂."
        }
      ]
    },
    {
      id: "post-2",
      authorName: "Amina Hassan",
      authorAdmissionNo: "A22/45102/2021",
      authorDegree: "M.Sc. Food Microbiology & Dairy Science",
      authorRole: "Postgrad Innovator / Dairy Chemist",
      authorAvatar: "AH",
      authorColor: "#1d4ed8",
      universityId: "uon",
      universityName: "University of Nairobi (Kenya)",
      timeAgo: "5 hours ago",
      datePosted: "Nov 22, 2026",
      topicTag: "#FoodProcessingTech",
      topicLabel: "Pilot Plant Unit Operations",
      title: "Live Pilot Plant Demo: High-Shear Microfluidization for 0% Oil Mayonnaise! 🥛⚡",
      content: `Commercial mayonnaise is typically 65% to 80% vegetable oil by weight—the oil droplets pack tightly together to produce that rich, scoopable spread texture.

How do food engineers achieve the same velvety mouthfeel with ZERO fat? 

Here in the UoN food engineering pilot plant, we feed baobab fruit pectin and camel milk whey protein through a high-pressure microfluidizer operating at 1,800 bar (over 26,000 PSI!). 

When the stream collides in the diamond Y-shaped micro-channels, intense shear and acoustic cavitation shatter macro-droplets down into uniform sub-150 nanometer spheres. These nano-droplets refract light identically to fat globules and fool our tongue's mechanoreceptors into perceiving rich creaminess!

Watch the live demo clip below showing the Y-channel collision zone! 🎥`,
      mediaType: "video",
      mediaUrl: "assets/feed_microfluidizer.svg",
      mediaCaption: "Pilot plant high-pressure interaction chamber operating at 1,800 bar. Sub-150nm nano-emulsion collision zone.",
      videoDuration: "03:15",
      likesCount: 218,
      repostsCount: 47,
      isLiked: false,
      isReposted: false,
      comments: [
        {
          id: "c2-1",
          authorName: "Chef Roland Dubois",
          authorRole: "Executive Pastry Chef",
          authorAvatar: "RD",
          timeAgo: "3 hours ago",
          text: "Is the mouth-coating sensation really indistinguishable from egg-yolk mayonnaise? Does it break when heated?"
        },
        {
          id: "c2-2",
          authorName: "Amina Hassan",
          authorRole: "Innovator / Dairy Chemist (UoN)",
          authorAvatar: "AH",
          timeAgo: "2 hours ago",
          text: "Chef Roland: Because camel milk whey proteins contain heat-stable immunoglobulins, the nano-gel network doesn't synerese (weep) up to 78°C! Feel free to click 'Message Innovator' above if you'd like a sample batch dispatched to your kitchen!"
        }
      ]
    },
    {
      id: "post-3",
      authorName: "Grace Nabirye",
      authorAdmissionNo: "20/U/5120/EVE",
      authorDegree: "B.Sc. Food Processing Technology",
      authorRole: "Biopolymer Packaging Researcher",
      authorAvatar: "GN",
      authorColor: "#0f766e",
      universityId: "makerere",
      universityName: "Makerere University (Uganda)",
      timeAgo: "8 hours ago",
      datePosted: "Nov 22, 2026",
      topicTag: "#WasteUpcycling",
      topicLabel: "Circular Bio-Economy",
      title: "Bio-Active Mango Peel Packaging in Action: 3x Longer Strawberry Freshness! 🥭🍓",
      content: `Plastic cling wrap (polyethylene) creates an anaerobic sweatbox that traps condensation and accelerates mold proliferation within 4 days.

Our student research team at Makerere took discarded Nile Perch fish processing waste and mango cannery peels to solve this.

By blending extracted marine chitosan with polyphenolic mango-wax, we synthesized BioChito-Wrap:
✅ 100% Edible & Marine Biodegradable (dissolves in garden compost in 18 days)
✅ Active Antimicrobial Action: Positively charged chitosan amino groups puncture bacterial cell membranes of E. coli and Listeria
✅ Selective Gas Permeability: Allows ethylene gas to escape while maintaining moisture equilibrium!

Check out the side-by-side trial photo below after 14 days in ambient 24°C storage. The cling wrap strawberries succumbed to gray mold on Day 4, while the bio-wrapped berries remain firm and mold-free!`,
      mediaType: "image",
      mediaUrl: "assets/feed_bioplastic.svg",
      mediaCaption: "Day 14 ambient shelf-life trial: Standard synthetic polyethylene vs Makerere Chitosan-Mango biopolymer film.",
      likesCount: 312,
      repostsCount: 84,
      isLiked: false,
      isReposted: false,
      comments: [
        {
          id: "c3-1",
          authorName: "Linda K.",
          authorRole: "Supermarket Produce Buyer",
          authorAvatar: "LK",
          timeAgo: "6 hours ago",
          text: "Can this film be heat-sealed on standard automated tray flow-wrappers?"
        },
        {
          id: "c3-2",
          authorName: "Grace Nabirye",
          authorRole: "Innovator / Bio-Packaging (Makerere)",
          authorAvatar: "GN",
          timeAgo: "4 hours ago",
          text: "Yes Linda! Its tensile thermal seal window is 115°C–125°C, making it a drop-in replacement for conventional polyolefin roll-stock without retrofitting packing line jaws."
        }
      ]
    },
    {
      id: "post-4",
      authorName: "Kofi Boateng",
      authorAdmissionNo: "KNUST/FT/2021/088",
      authorDegree: "B.Sc. Food Technology",
      authorRole: "Extrusion & Alternative Protein Lead",
      authorAvatar: "KB",
      authorColor: "#d97706",
      universityId: "knust",
      universityName: "KNUST (Ghana)",
      timeAgo: "12 hours ago",
      datePosted: "Nov 22, 2026",
      topicTag: "#AlternativeProtein",
      topicLabel: "Next-Gen Protein Systems",
      title: "Why Black Soldier Fly Larvae are the Ultimate Protein Generator (And No, It Doesn't Taste Like Bugs!) 🦗🥩",
      content: `Let's talk about the uncomfortable truth of animal agriculture: Beef requires 15,400 liters of fresh water per single kilogram of protein and produces significant greenhouse gas emissions.

Meet Hermetia illucens (Black Soldier Fly larvae). 

In our KNUST pilot lab:
1. They grow on spent brewer's spent grain and cocoa pod husks that breweries and plantations pay to dispose of.
2. They consume 98% less water and 93% less arable land than cattle.
3. Protein Quality: A complete amino acid profile with a PDCAAS of 0.94 (competing toe-to-toe with egg albumen and casein).

🍽️ The Food Science Magic:
People ask: 'Doesn't it taste insect-like?' 
Answer: No! In raw form, insect oils carry nutty, earthy aromas. We defat the flour via supercritical CO₂ extraction and twin-screw extrude it at 145°C with jackfruit resistant starch fibers. The heat cross-links disulfide bonds, generating the exact fibrous, tearable chew of deli sausage!

What are your thoughts on entomophagy and sustainable protein? Ask me anything!`,
      mediaType: "image",
      mediaUrl: "assets/feed_bsf_protein.svg",
      mediaCaption: "Life Cycle Assessment (LCA) comparison: Water footprint, PDCAAS essential amino score, and Feed Conversion Ratio.",
      likesCount: 189,
      repostsCount: 36,
      isLiked: false,
      isReposted: false,
      comments: [
        {
          id: "c4-1",
          authorName: "Prof. Joseph Mensah",
          authorRole: "Dean, School of Agriculture (UCC)",
          authorAvatar: "JM",
          timeAgo: "9 hours ago",
          text: "Brilliant research Kofi. What is the allergenicity profile regarding tropomyosin cross-reactivity with crustacean allergies?"
        },
        {
          id: "c4-2",
          authorName: "Kofi Boateng",
          authorRole: "Innovator (KNUST)",
          authorAvatar: "KB",
          timeAgo: "7 hours ago",
          text: "Excellent inquiry Dean Mensah. Because insects and crustaceans share the pan-allergen tropomyosin, our consumer packaging carries a clear allergen warning for individuals allergic to shrimp or crab."
        }
      ]
    },
    {
      id: "post-5",
      authorName: "Collins Kipkorir",
      authorAdmissionNo: "ED11/04918/2021",
      authorDegree: "B.Sc. Food Science & Technology",
      authorRole: "Cereal Chemist & Fermentation Lead",
      authorAvatar: "CK",
      authorColor: "#047857",
      universityId: "egerton",
      universityName: "Egerton University (Kenya)",
      timeAgo: "1 day ago",
      datePosted: "Nov 21, 2026",
      topicTag: "#KitchenScience",
      topicLabel: "Food Physics & Daily Science",
      title: "Why Stale Bread Goes Rock Hard, But Stale Potato Chips Go Soft! 🍞🥔",
      content: `Here is a fun kitchen riddle that puzzles almost everyone:
Leave a slice of fresh bread on the counter for 48 hours: It turns as hard as a brick.
Leave a bowl of crispy potato chips on the counter for 48 hours: They turn completely limp and soft!

Why the opposite behavior? 

It all comes down to Water Activity (Aw) and Starch Retrogradation!

🥖 Why Bread Goes Hard:
Fresh bread is approx 35–40% water. As bread sits, water does NOT simply evaporate away. Instead, gelatinized starch molecules (specifically amylose and amylopectin) slowly recrystallize into tightly aligned crystalline lattices. This process—called retrogradation—traps water inside the crystals, creating a rigid crumb matrix. 
Pro-Tip: Popping stale bread into a toaster or oven at 60°C melts those crystals and makes the bread soft again!

🥔 Why Chips Go Soft:
Potato chips have an extremely low water activity (Aw < 0.2, only 1.5% moisture). Ambient room humidity (Aw ~0.5–0.7) is much higher. Due to chemical vapor pressure gradients, the thirsty starch matrix absorbs water molecules from the air, transitioning past the glass transition temperature (Tg) into a rubbery, soggy state!

Food physics is at play in every meal! Any other kitchen science mysteries you want unpacked?`,
      mediaType: "text",
      mediaUrl: "",
      mediaCaption: "",
      likesCount: 274,
      repostsCount: 65,
      isLiked: false,
      isReposted: false,
      comments: [
        {
          id: "c5-1",
          authorName: "Sarah Jenkins",
          authorRole: "Culinary Student",
          authorAvatar: "SJ",
          timeAgo: "18 hours ago",
          text: "I always wondered this! Does keeping bread in the refrigerator prevent this or make it worse?"
        },
        {
          id: "c5-2",
          authorName: "Collins Kipkorir",
          authorRole: "Innovator (Egerton)",
          authorAvatar: "CK",
          timeAgo: "16 hours ago",
          text: "Great question Sarah! The refrigerator actually ACCELERATES bread staling by up to 6x! Amylose retrogradation occurs fastest at 4°C (standard fridge temperature). For long storage, always freeze bread below -18°C, which halts molecular migration entirely!"
        }
      ]
    }
  ]
};
