/**
 * AFOSTECH Marketplace & Commercialization - Data Store
 * Separated from main AFOSTECH platform into AFOSTECH-FoodFeed app folder.
 */
const MARKETPLACE_DATA = {
  products: [
  {
    "id": "proj-1",
    "title": "SpiroCracker™: Spirulina & OFSP High-Micronutrient Wafer",
    "tagline": "Combating Vitamin A deficiency and stunting in school-age children with microalgae-fortified crisps.",
    "universityName": "JKUAT",
    "categoryLabel": "Biofortification & Clinical Nutrition",
    "image": "assets/spirocracker.svg",
    "sensoryScore": 9.2,
    "sustainabilityScore": 4.9,
    "commercial": {
      "singleUnit": "Pack of 150g Spirulina & OFSP Wafers",
      "singlePriceUSD": 2,
      "singlePriceFormatted": "KES 260 ($2.00)",
      "wholesaleUnit": "Carton of 24 Packs (3.6kg Bulk Box)",
      "wholesalePriceUSD": 40,
      "wholesalePriceFormatted": "KES 5,200 ($40.00)",
      "wholesaleMinQuantity": 1,
      "originCountry": "Kenya",
      "originCity": "Juja / Nairobi",
      "leadInnovatorPayoutPct": 85,
      "organizationRevenuePct": 15,
      "inStock": true,
      "leadTimeDays": "1 - 2 Days Domestic / 4 - 6 Days Regional Freight",
      "stockists": [
        {
          "name": "JKUAT Food Processing Pilot Plant Outlet",
          "city": "Juja",
          "country": "Kenya",
          "address": "Gate B, Department of Food Science & Technology, JKUAT Main Campus",
          "phone": "+254 67 5870001",
          "hours": "Mon-Sat 8:00 AM - 5:00 PM",
          "status": "In Stock (Fresh Daily Batch)"
        },
        {
          "name": "HealthyU Organics Hub",
          "city": "Nairobi",
          "country": "Kenya",
          "address": "Sarit Centre, Lower Ground Level, Westlands, Nairobi",
          "phone": "+254 711 002300",
          "hours": "Daily 9:00 AM - 8:00 PM",
          "status": "In Stock"
        },
        {
          "name": "Chandani Supermarket Agro-Corner",
          "city": "Nairobi",
          "country": "Kenya",
          "address": "Diamond Plaza II, 4th Parklands Ave, Nairobi",
          "phone": "+254 722 450123",
          "hours": "Daily 8:30 AM - 9:00 PM",
          "status": "Limited Stock"
        }
      ]
    }
  },
  {
    "id": "proj-2",
    "title": "MobiYog: Synbiotic Baobab & Camel Milk Probiotic Ferment",
    "tagline": "Heat-stable synbiotic drink engineered for arid pastoralist communities.",
    "universityName": "University of Nairobi",
    "categoryLabel": "Fermentation & Probiotics",
    "image": "assets/mobiyog.svg",
    "sensoryScore": 9,
    "sustainabilityScore": 4.8,
    "commercial": {
      "singleUnit": "500ml Chilled Bottle",
      "singlePriceUSD": 2.5,
      "singlePriceFormatted": "KES 325 ($2.50)",
      "wholesaleUnit": "Crate of 12 Chilled Bottles (6 Litres)",
      "wholesalePriceUSD": 26,
      "wholesalePriceFormatted": "KES 3,380 ($26.00)",
      "wholesaleMinQuantity": 1,
      "originCountry": "Kenya",
      "originCity": "Nairobi",
      "leadInnovatorPayoutPct": 85,
      "organizationRevenuePct": 15,
      "inStock": true,
      "leadTimeDays": "Same-Day Cold Chain / 3 - 5 Days Chilled Freight",
      "stockists": [
        {
          "name": "UoN Upper Kabete Field Station Dairy Kiosk",
          "city": "Nairobi",
          "country": "Kenya",
          "address": "Faculty of Agriculture & Food Technology, Upper Kabete Campus",
          "phone": "+254 20 4916000",
          "hours": "Mon-Fri 7:30 AM - 4:30 PM",
          "status": "In Stock (Cold Storage)"
        },
        {
          "name": "Green Spoon Organic Grocer",
          "city": "Nairobi",
          "country": "Kenya",
          "address": "Karen Hub Mall, Nairobi",
          "phone": "+254 743 998811",
          "hours": "Daily 8:00 AM - 7:00 PM",
          "status": "In Stock"
        },
        {
          "name": "HealthyU Junction Mall",
          "city": "Nairobi",
          "country": "Kenya",
          "address": "Junction Mall, Ngong Road, Nairobi",
          "phone": "+254 722 890123",
          "hours": "Daily 9:00 AM - 8:30 PM",
          "status": "In Stock"
        }
      ]
    }
  },
  {
    "id": "proj-3",
    "title": "BioChitoWrap: Antimicrobial Chitosan-Mango Waste Food Film",
    "tagline": "Active biodegradable packaging synthesized from crustacean chitin and discarded mango peel extract.",
    "universityName": "Makerere University",
    "categoryLabel": "Eco-Packaging & Waste Upcycling",
    "image": "assets/biochitowrap.svg",
    "sensoryScore": 8.9,
    "sustainabilityScore": 5,
    "commercial": {
      "singleUnit": "Roll of 30m Biodegradable Food Film",
      "singlePriceUSD": 4.5,
      "singlePriceFormatted": "UGX 17,000 ($4.50)",
      "wholesaleUnit": "Master Box of 20 Commercial Rolls",
      "wholesalePriceUSD": 75,
      "wholesalePriceFormatted": "UGX 280,000 ($75.00)",
      "wholesaleMinQuantity": 1,
      "originCountry": "Uganda",
      "originCity": "Kampala",
      "leadInnovatorPayoutPct": 85,
      "organizationRevenuePct": 15,
      "inStock": true,
      "leadTimeDays": "1 - 2 Days Domestic / 3 - 6 Days Regional Freight",
      "stockists": [
        {
          "name": "Makerere Food Technology Incubation Centre (FTBIC)",
          "city": "Kampala",
          "country": "Uganda",
          "address": "School of Food Technology, Nutrition & Bio-engineering, Makerere Main Campus",
          "phone": "+256 414 533865",
          "hours": "Mon-Fri 8:30 AM - 5:00 PM",
          "status": "In Stock"
        },
        {
          "name": "Capital Shoppers Supermarket Eco-Aisle",
          "city": "Kampala",
          "country": "Uganda",
          "address": "Plot 1-3 Duster Street, Nakawa, Kampala",
          "phone": "+256 312 263100",
          "hours": "Mon-Sun 8:00 AM - 9:30 PM",
          "status": "In Stock"
        },
        {
          "name": "Quality Supermarket Naalya",
          "city": "Kampala",
          "country": "Uganda",
          "address": "Naalya Roundabout, Northern Bypass, Kampala",
          "phone": "+256 393 280011",
          "hours": "Daily 8:00 AM - 10:00 PM",
          "status": "In Stock"
        }
      ]
    }
  },
  {
    "id": "proj-4",
    "title": "ProGrub: Defatted Hermetia & Jackfruit Textured Meat Analog",
    "tagline": "High-protein, low-water-footprint cold-cut sausage analog engineered from black soldier fly larvae and jackfruit fiber.",
    "universityName": "KNUST",
    "categoryLabel": "Alternative Proteins & Future Foods",
    "image": "assets/progrub.svg",
    "sensoryScore": 8.8,
    "sustainabilityScore": 4.9,
    "commercial": {
      "singleUnit": "1kg Defatted Protein Flour Pouch",
      "singlePriceUSD": 5,
      "singlePriceFormatted": "GHS 65 ($5.00)",
      "wholesaleUnit": "Bale of 10 Flour Pouches (10kg Wholesale Sack)",
      "wholesalePriceUSD": 42,
      "wholesalePriceFormatted": "GHS 550 ($42.00)",
      "wholesaleMinQuantity": 1,
      "originCountry": "Ghana",
      "originCity": "Kumasi",
      "leadInnovatorPayoutPct": 85,
      "organizationRevenuePct": 15,
      "inStock": true,
      "leadTimeDays": "2 Days Domestic / 5 - 8 Days Air Cargo",
      "stockists": [
        {
          "name": "KNUST Agribusiness & Food Processing Centre",
          "city": "Kumasi",
          "country": "Ghana",
          "address": "Department of Food Science and Technology, KNUST Campus",
          "phone": "+233 322 060012",
          "hours": "Mon-Fri 8:00 AM - 4:30 PM",
          "status": "In Stock"
        },
        {
          "name": "MaxMart Family Mart Kumasi",
          "city": "Kumasi",
          "country": "Ghana",
          "address": "Ahodwo Roundabout, Kumasi",
          "phone": "+233 244 550011",
          "hours": "Daily 8:30 AM - 8:00 PM",
          "status": "In Stock"
        },
        {
          "name": "Koala Supermarket Osu",
          "city": "Accra",
          "country": "Ghana",
          "address": "Danquah Circle, Osu, Accra",
          "phone": "+233 302 774888",
          "hours": "Daily 8:00 AM - 9:00 PM",
          "status": "In Stock"
        }
      ]
    }
  },
  {
    "id": "proj-5",
    "title": "EnziBrew: Low-GI Sorghum & Finger Millet Functional Tonic",
    "tagline": "Naturally malted, enzyme-hydrolyzed non-alcoholic functional beverage rich in resistant starches.",
    "universityName": "Egerton University",
    "categoryLabel": "Functional Foods & Beverages",
    "image": "assets/enzibrew.svg",
    "sensoryScore": 9.1,
    "sustainabilityScore": 4.7,
    "commercial": {
      "singleUnit": "500ml Amber Bottle",
      "singlePriceUSD": 1.8,
      "singlePriceFormatted": "KES 235 ($1.80)",
      "wholesaleUnit": "Case of 24 Bottles (12 Litres)",
      "wholesalePriceUSD": 38,
      "wholesalePriceFormatted": "KES 4,950 ($38.00)",
      "wholesaleMinQuantity": 1,
      "originCountry": "Kenya",
      "originCity": "Njoro / Nakuru",
      "leadInnovatorPayoutPct": 85,
      "organizationRevenuePct": 15,
      "inStock": true,
      "leadTimeDays": "1 - 2 Days Rift Valley / 2 - 3 Days Nationwide",
      "stockists": [
        {
          "name": "Egerton Guildford Dairy & Beverage Pilot Plant",
          "city": "Njoro",
          "country": "Kenya",
          "address": "Egerton Main Campus, Njoro-Mau Narok Road",
          "phone": "+254 51 2217781",
          "hours": "Mon-Fri 8:00 AM - 5:00 PM",
          "status": "In Stock"
        },
        {
          "name": "Nakuru Farmers Market Agro-Hub",
          "city": "Nakuru",
          "country": "Kenya",
          "address": "Kenyatta Avenue, Nakuru CBD",
          "phone": "+254 721 992233",
          "hours": "Daily 7:00 AM - 6:30 PM",
          "status": "In Stock"
        },
        {
          "name": "Woolmart Supermarket Nakuru",
          "city": "Nakuru",
          "country": "Kenya",
          "address": "Club Road, Nakuru CBD",
          "phone": "+254 51 2214455",
          "hours": "Daily 8:00 AM - 8:30 PM",
          "status": "In Stock"
        }
      ]
    }
  },
  {
    "id": "proj-6",
    "title": "MoringaVita: Nano-Encapsulated Iron Fortification Seasoning",
    "tagline": "Thermostable, odor-masked bouillon cube addressing maternal anemia through daily cooking.",
    "universityName": "University of Ibadan",
    "categoryLabel": "Biofortification & Clinical Nutrition",
    "image": "assets/moringavita.svg",
    "sensoryScore": 8.7,
    "sustainabilityScore": 4.8,
    "commercial": {
      "singleUnit": "60ml Dropper Bottle (Concentrate)",
      "singlePriceUSD": 3.5,
      "singlePriceFormatted": "NGN 5,200 ($3.50)",
      "wholesaleUnit": "Pack of 12 Dropper Bottles (Wholesale Display Box)",
      "wholesalePriceUSD": 36,
      "wholesalePriceFormatted": "NGN 54,000 ($36.00)",
      "wholesaleMinQuantity": 1,
      "originCountry": "Nigeria",
      "originCity": "Ibadan",
      "leadInnovatorPayoutPct": 85,
      "organizationRevenuePct": 15,
      "inStock": true,
      "leadTimeDays": "2 Days Domestic / 5 - 7 Days Regional Air",
      "stockists": [
        {
          "name": "UI Food Science Pilot Formulation Centre",
          "city": "Ibadan",
          "country": "Nigeria",
          "address": "Faculty of Technology, University of Ibadan",
          "phone": "+234 803 123 4567",
          "hours": "Mon-Fri 8:30 AM - 4:00 PM",
          "status": "In Stock"
        },
        {
          "name": "HealthPlus Pharmacy & Wellness",
          "city": "Ibadan",
          "country": "Nigeria",
          "address": "Bodija Market Road, Ibadan",
          "phone": "+234 802 345 6789",
          "hours": "Daily 8:00 AM - 9:00 PM",
          "status": "In Stock"
        },
        {
          "name": "Prince Ebeano Supermarket",
          "city": "Lagos",
          "country": "Nigeria",
          "address": "Admiralty Way, Lekki Phase 1, Lagos",
          "phone": "+234 1 291 0022",
          "hours": "Daily 8:00 AM - 9:00 PM",
          "status": "In Stock"
        }
      ]
    }
  },
  {
    "id": "proj-7",
    "title": "AquaCrisp: Upcycled Tilapia Skin Marine Collagen Puffs",
    "tagline": "Crispy, puffed high-collagen snack transformed from fish filleting waste streams.",
    "universityName": "Stellenbosch University",
    "categoryLabel": "Eco-Packaging & Waste Upcycling",
    "image": "assets/aquacrisp.svg",
    "sensoryScore": 9,
    "sustainabilityScore": 5,
    "commercial": {
      "singleUnit": "100g Snack Pack",
      "singlePriceUSD": 2.2,
      "singlePriceFormatted": "ZAR 40 ($2.20)",
      "wholesaleUnit": "Carton of 20 Snack Packs (2kg Box)",
      "wholesalePriceUSD": 38,
      "wholesalePriceFormatted": "ZAR 700 ($38.00)",
      "wholesaleMinQuantity": 1,
      "originCountry": "South Africa",
      "originCity": "Stellenbosch",
      "leadInnovatorPayoutPct": 85,
      "organizationRevenuePct": 15,
      "inStock": true,
      "leadTimeDays": "1 - 2 Days Western Cape / 3 - 5 Days National",
      "stockists": [
        {
          "name": "Stellenbosch Food Science Sensory & Sales Shop",
          "city": "Stellenbosch",
          "country": "South Africa",
          "address": "Paul van der Bijl Laboratories, Hammanshand Road, Stellenbosch",
          "phone": "+27 21 808 3578",
          "hours": "Mon-Fri 8:30 AM - 4:30 PM",
          "status": "In Stock"
        },
        {
          "name": "Wellness Warehouse Waterfront",
          "city": "Cape Town",
          "country": "South Africa",
          "address": "Shop 6105, Victoria Wharf, V&A Waterfront, Cape Town",
          "phone": "+27 21 425 2400",
          "hours": "Daily 9:00 AM - 8:00 PM",
          "status": "In Stock"
        },
        {
          "name": "Checkers Hyper Stellenbosch Square",
          "city": "Stellenbosch",
          "country": "South Africa",
          "address": "Webbers Valley Rd, Stellenbosch",
          "phone": "+27 21 888 2300",
          "hours": "Daily 8:00 AM - 8:00 PM",
          "status": "In Stock"
        }
      ]
    }
  },
  {
    "id": "proj-8",
    "title": "PulseGel: Thermostable Bambara Groundnut Emulsion Stabilizer",
    "tagline": "Plant-based hydrocolloid egg & dairy yolk replacement for clean-label bakery applications.",
    "universityName": "KNUST",
    "categoryLabel": "Functional Foods & Beverages",
    "image": "assets/pulsegel.svg",
    "sensoryScore": 8.9,
    "sustainabilityScore": 4.9,
    "commercial": {
      "singleUnit": "500g Culinary Tub",
      "singlePriceUSD": 3,
      "singlePriceFormatted": "KES 390 ($3.00)",
      "wholesaleUnit": "Crate of 12 Tubs (6kg Catering Pail)",
      "wholesalePriceUSD": 32,
      "wholesalePriceFormatted": "KES 4,160 ($32.00)",
      "wholesaleMinQuantity": 1,
      "originCountry": "Kenya",
      "originCity": "Juja / Nairobi",
      "leadInnovatorPayoutPct": 85,
      "organizationRevenuePct": 15,
      "inStock": true,
      "leadTimeDays": "1 - 2 Days Domestic / 4 - 6 Days Freight",
      "stockists": [
        {
          "name": "JKUAT Enterprise Ltd (JKUATES) Showroom",
          "city": "Juja",
          "country": "Kenya",
          "address": "Technology House Ground Floor, JKUAT Main Campus",
          "phone": "+254 67 5870002",
          "hours": "Mon-Fri 8:00 AM - 5:00 PM",
          "status": "In Stock"
        },
        {
          "name": "Bakers World Ingredients Kenya",
          "city": "Nairobi",
          "country": "Kenya",
          "address": "Lusaka Road, Industrial Area, Nairobi",
          "phone": "+254 720 112233",
          "hours": "Mon-Sat 8:00 AM - 5:30 PM",
          "status": "In Stock"
        },
        {
          "name": "Naivas Supermarket Food Ingredients Hub",
          "city": "Nairobi",
          "country": "Kenya",
          "address": "Thika Road Mall (TRM), Roysambu, Nairobi",
          "phone": "+254 724 400112",
          "hours": "Daily 8:30 AM - 9:00 PM",
          "status": "In Stock"
        }
      ]
    }
  }
],
  productOrders: [
  {
    "id": "AFOST-ORD-2026-8841",
    "date": "2026-11-19 14:22",
    "projectId": "proj-1",
    "productName": "SpiroCracker™: Spirulina & OFSP High-Micronutrient Wafer",
    "universityName": "JKUAT",
    "buyerName": "Dr. Angela Omondi",
    "buyerEmail": "a.omondi@nutrinet.org",
    "buyerPhone": "+254 712 345678",
    "buyerCountry": "Kenya",
    "buyerCity": "Nairobi",
    "buyerAddress": "Kilimani, Argwings Kodhek Rd, Suite 4B",
    "originCountry": "Kenya",
    "isCrossBorder": false,
    "tier": "wholesale",
    "unitName": "Carton of 24 Packs (3.6kg Bulk Box)",
    "quantity": 1,
    "unitPriceUSD": 40,
    "subtotalUSD": 40,
    "shippingFeeUSD": 3,
    "totalUSD": 43,
    "studentPayoutUSD": 34,
    "afostechRevenueUSD": 6,
    "paymentMethod": "M-Pesa / Mobile Money",
    "paymentRef": "MPESA-QK894129X",
    "status": "Dispatched",
    "courier": "AFOSTECH Inter-Campus Courier (Tracking: AGY-KE-8841)"
  },
  {
    "id": "AFOST-ORD-2026-8854",
    "date": "2026-11-20 09:45",
    "projectId": "proj-3",
    "productName": "BioChitoWrap™: Chitosan-Enriched Biodegradable Cassava Film",
    "universityName": "Makerere University",
    "buyerName": "EcoPack Distributors Ltd",
    "buyerEmail": "procurement@ecopack.co.ke",
    "buyerPhone": "+254 733 987654",
    "buyerCountry": "Kenya",
    "buyerCity": "Mombasa",
    "buyerAddress": "Mombasa Port Logistics Hub, Bay 12",
    "originCountry": "Uganda",
    "isCrossBorder": true,
    "tier": "wholesale",
    "unitName": "Master Box of 20 Commercial Rolls",
    "quantity": 2,
    "unitPriceUSD": 75,
    "subtotalUSD": 150,
    "shippingFeeUSD": 24,
    "totalUSD": 174,
    "studentPayoutUSD": 127.5,
    "afostechRevenueUSD": 22.5,
    "paymentMethod": "Pan-African Bank Transfer",
    "paymentRef": "SWIFT-UG-KE-77291",
    "status": "Cross-Border Transit",
    "courier": "East African Regional Freight Logistics (Tracking: AGY-EA-9912)"
  },
  {
    "id": "AFOST-ORD-2026-8869",
    "date": "2026-11-20 16:30",
    "projectId": "proj-2",
    "productName": "MobiYog-Pro™: Camel Milk & Baobab Synbiotic Yoghurt",
    "universityName": "University of Nairobi",
    "buyerName": "Brian Kiprono",
    "buyerEmail": "b.kiprono@wellnesshub.ke",
    "buyerPhone": "+254 701 554433",
    "buyerCountry": "Kenya",
    "buyerCity": "Nairobi",
    "buyerAddress": "Westlands, Mpaka Road, Nairobi",
    "originCountry": "Kenya",
    "isCrossBorder": false,
    "tier": "retail",
    "unitName": "500ml Chilled Bottle",
    "quantity": 4,
    "unitPriceUSD": 2.5,
    "subtotalUSD": 10,
    "shippingFeeUSD": 2.5,
    "totalUSD": 12.5,
    "studentPayoutUSD": 8.5,
    "afostechRevenueUSD": 1.5,
    "paymentMethod": "M-Pesa / Mobile Money",
    "paymentRef": "MPESA-QK894982M",
    "status": "Delivered",
    "courier": "Nairobi Cold-Chain Courier (Delivered)"
  }
]
};
