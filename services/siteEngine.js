// services/siteEngine.js
// Professional, single-file website engine (developer-grade output).
// content (business data) + theme -> complete responsive website with working menu filter,
// cart + WhatsApp ordering, booking form, testimonials slider, FAQ, Google Map embed,
// and an optional demo admin dashboard (localStorage).

const esc = (v) =>
  String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const safeUrl = (u) => {
  const s = String(u || "").trim();
  return /^https?:\/\/[^\s"'<>]+$/i.test(s) ? s : "";
};

// ---------------------------------------------------------------- themes
const THEMES = {
  luxury: { dark: true, bg: "#0b0b0d", bg2: "#111114", surface: "#16161a", text: "#f4ecd8", muted: "#b9ae94", accent: "#c9a24b", accent2: "#e7c77a", onAccent: "#15120a", border: "rgba(201,162,75,.25)", heading: "'Playfair Display', Georgia, 'Times New Roman', serif", body: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
  bold: { dark: true, bg: "#0d0d0f", bg2: "#131316", surface: "#1a1a1e", text: "#f5f5f7", muted: "#a7a7b0", accent: "#e63946", accent2: "#ff6b6b", onAccent: "#ffffff", border: "rgba(230,57,70,.28)", heading: "'Oswald', 'Arial Narrow', Impact, sans-serif", body: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
  warm: { dark: false, bg: "#fbf6ee", bg2: "#f3eadb", surface: "#ffffff", text: "#2b1d12", muted: "#7a6551", accent: "#b5532a", accent2: "#d9733f", onAccent: "#ffffff", border: "rgba(120,80,40,.18)", heading: "'Playfair Display', Georgia, serif", body: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
  fresh: { dark: false, bg: "#f6fbf4", bg2: "#e9f5e4", surface: "#ffffff", text: "#14301c", muted: "#587064", accent: "#2e8b3d", accent2: "#f08a1c", onAccent: "#ffffff", border: "rgba(30,100,50,.16)", heading: "'Poppins', system-ui, sans-serif", body: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
  ocean: { dark: false, bg: "#f4f9fd", bg2: "#e6f1fa", surface: "#ffffff", text: "#0f2a43", muted: "#53708a", accent: "#1a73c8", accent2: "#12b5a6", onAccent: "#ffffff", border: "rgba(20,90,160,.16)", heading: "'Poppins', system-ui, sans-serif", body: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
  rose: { dark: false, bg: "#fff7f8", bg2: "#fdeaee", surface: "#ffffff", text: "#3a1822", muted: "#8a6470", accent: "#c2456e", accent2: "#b8860b", onAccent: "#ffffff", border: "rgba(190,70,110,.18)", heading: "'Playfair Display', Georgia, serif", body: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" }
};

export function pickTheme(preference, kindKey) {
  const p = String(preference || "").toLowerCase();
  if (/gold|golden|luxur|royal|premium|black|kala|dark/.test(p)) return "luxury";
  if (/red|lal|bold/.test(p)) return "bold";
  if (/green|hara|fresh/.test(p)) return "fresh";
  if (/blue|nila|neela|sky|ocean/.test(p)) return "ocean";
  if (/pink|rose|gulabi|purple|jamuni/.test(p)) return "rose";
  if (/orange|yellow|brown|peela|narangi|warm|cream|beige/.test(p)) return "warm";
  const byKind = { restaurant: "warm", gym: "bold", salon: "luxury", parlour: "rose", bakery: "rose", clinic: "ocean", coaching: "ocean", mobile: "ocean", kirana: "fresh", fashion: "luxury" };
  return byKind[kindKey] || "ocean";
}

// ---------------------------------------------------------------- content packs
const DISHES = {
  indian: ["Indian", [["Paneer Butter Masala", "Soft paneer cubes in a rich, creamy tomato gravy.", 320, "veg", 1], ["Dal Makhani", "Slow-cooked black lentils finished with butter and cream.", 260, "veg", 0], ["Butter Chicken", "Tandoor-grilled chicken in a velvety makhani sauce.", 420, "non", 1], ["Chicken Biryani", "Fragrant basmati layered with spiced chicken, served with raita.", 380, "non", 1], ["Royal Veg Thali", "Dal, two sabzis, rice, roti, salad, papad and sweet.", 300, "veg", 0], ["Garlic Butter Naan", "Tandoor-baked bread brushed with garlic butter.", 60, "veg", 0]]],
  chinese: ["Chinese", [["Veg Hakka Noodles", "Wok-tossed noodles with crunchy vegetables.", 220, "veg", 0], ["Chilli Chicken", "Crispy chicken tossed in a spicy soy-chilli glaze.", 340, "non", 1], ["Veg Manchurian", "Golden vegetable dumplings in a tangy garlic sauce.", 240, "veg", 0], ["Schezwan Fried Rice", "Smoky fried rice with fiery schezwan sauce.", 260, "veg", 0], ["Crispy Spring Rolls", "Crunchy rolls stuffed with seasoned vegetables.", 200, "veg", 0], ["Honey Chilli Potato", "Crisp potato fingers in a sweet and spicy glaze.", 220, "veg", 1]]],
  mughlai: ["Mughlai", [["Mutton Seekh Kebab", "Charcoal-grilled minced mutton skewers with mint chutney.", 480, "non", 1], ["Chicken Korma", "Mildly spiced royal curry with cashew and saffron.", 440, "non", 0], ["Mutton Biryani", "Dum-cooked biryani with tender mutton and whole spices.", 520, "non", 1], ["Tandoori Chicken", "Marinated overnight and roasted in the clay tandoor.", 420, "non", 0], ["Paneer Tikka", "Smoky tandoori paneer with peppers and onions.", 340, "veg", 0], ["Nihari", "Slow-cooked shank curry, a Mughlai breakfast classic.", 560, "non", 0]]],
  fastfood: ["Fast Food", [["Cheese Burger", "Juicy patty, melted cheese, fresh lettuce and house sauce.", 180, "non", 1], ["Veg Club Sandwich", "Toasted triple-decker with veggies and cheese.", 120, "veg", 0], ["Margherita Pizza", "Hand-stretched base, mozzarella and basil.", 260, "veg", 1], ["Peri Peri Fries", "Crispy fries tossed in peri peri seasoning.", 110, "veg", 0], ["Chicken Wrap", "Grilled chicken, crunchy slaw and garlic mayo.", 190, "non", 0], ["Paneer Kathi Roll", "Spiced paneer in a flaky paratha roll.", 150, "veg", 0]]],
  southindian: ["South Indian", [["Masala Dosa", "Crisp rice crepe with spiced potato filling.", 120, "veg", 1], ["Idli Sambar", "Steamed idlis with sambar and coconut chutney.", 90, "veg", 0], ["Onion Uttapam", "Thick pancake topped with onion and tomato.", 130, "veg", 0], ["Medu Vada", "Golden lentil doughnuts, crisp outside and soft inside.", 100, "veg", 0]]],
  italian: ["Italian", [["Penne Arrabbiata", "Penne in a spicy tomato and garlic sauce.", 280, "veg", 0], ["White Sauce Pasta", "Creamy béchamel pasta with herbs.", 290, "veg", 1], ["Garlic Bread with Cheese", "Toasted baguette with garlic butter and mozzarella.", 160, "veg", 0], ["Chicken Alfredo", "Creamy parmesan sauce with grilled chicken.", 360, "non", 0]]],
  desserts: ["Desserts", [["Gulab Jamun (2 pcs)", "Soft khoya dumplings in warm cardamom syrup.", 90, "veg", 1], ["Rasmalai (2 pcs)", "Spongy cheese discs in saffron milk.", 120, "veg", 0], ["Walnut Brownie with Ice Cream", "Warm brownie, vanilla scoop, chocolate sauce.", 180, "veg", 1], ["Kulfi Falooda", "Traditional kulfi with falooda and rose syrup.", 140, "veg", 0]]],
  beverages: ["Beverages", [["Masala Chai", "Kadak tea brewed with ginger and cardamom.", 40, "veg", 0], ["Cold Coffee", "Chilled, creamy and just sweet enough.", 120, "veg", 1], ["Fresh Lime Soda", "Sweet, salted or mixed - your choice.", 70, "veg", 0], ["Mango Lassi", "Thick yoghurt blended with ripe mango.", 100, "veg", 0]]]
};

function restaurantCategories(cuisineText, priceMin, priceMax) {
  const t = String(cuisineText || "").toLowerCase();
  const picks = [];
  if (/indian|north|punjabi|desi/.test(t) || !t) picks.push("indian");
  if (/chinese|chinese|indo/.test(t)) picks.push("chinese");
  if (/mughlai|awadhi|kebab|biryani|mutton/.test(t)) picks.push("mughlai");
  if (/fast|burger|pizza|sandwich|snack|street/.test(t)) picks.push("fastfood");
  if (/south|dosa|idli/.test(t)) picks.push("southindian");
  if (/italian|pasta|continental/.test(t)) picks.push("italian");
  if (picks.length === 0) picks.push("indian", "fastfood");
  picks.push("desserts", "beverages");

  // price range ho to base prices ko halka sa us range ke hisaab se adjust karo
  const factor = priceMin && priceMax && priceMax > priceMin
    ? Math.min(1.5, Math.max(0.75, (priceMin + priceMax) / 2 / 480))
    : 1;
  const scale = (p) => Math.max(30, Math.round((p * factor) / 10) * 10);

  return picks.slice(0, 6).map((k) => {
    const [label, dishes] = DISHES[k];
    return {
      name: label,
      items: dishes.map(([name, desc, price, diet, pop]) => ({ name, desc, price: (k === "desserts" || k === "beverages") ? price : scale(price), diet, popular: !!pop }))
    };
  });
}

const PACKS = {
  restaurant: {
    label: "Restaurant", theme: "warm", offerLabel: "Our Menu", offerNoun: "dish", orderable: true, booking: "table",
    heroEyebrow: "Fine dining & takeaway", tagline: "Where every plate tells a story",
    about: "Our kitchen blends time-honoured recipes with fresh, quality ingredients. Whether you are celebrating a special evening or grabbing a quick bite, we serve every dish with warmth and care.",
    highlights: [["Fresh Ingredients", "Sourced daily from trusted local suppliers."], ["Experienced Chefs", "Recipes perfected over years of cooking."], ["Warm Hospitality", "A welcoming space for family and friends."]],
    stats: [["10+", "Years of taste"], ["25K+", "Happy guests"], ["60+", "Dishes on menu"], ["4.8★", "Average rating"]],
    faqs: [["Do you take table reservations?", "Yes. Use the reservation form on this page or message us on WhatsApp and we will confirm quickly."], ["Is home delivery available?", "We accept online orders through this website and WhatsApp for pick-up and delivery in nearby areas."], ["Do you have vegetarian options?", "Absolutely. Every section of our menu has dedicated vegetarian dishes, marked with a green dot."], ["Can you host birthday or group dinners?", "Yes, tell us the date and number of guests in the reservation form and we will arrange the table."]],
    testimonials: [["Aarav S.", "The biryani was outstanding and the service was warm. Easily our new family favourite.", 5], ["Neha K.", "Beautiful ambience and prompt ordering on WhatsApp. The paneer dishes are a must-try.", 5], ["Rohit M.", "Great value, generous portions and consistently good taste. Highly recommended.", 4]]
  },
  bakery: {
    label: "Bakery", theme: "rose", offerLabel: "Our Bakes", offerNoun: "item", orderable: true, booking: "cake",
    heroEyebrow: "Freshly baked every morning", tagline: "Baked fresh, made with love",
    about: "From birthday cakes to everyday pastries, everything is baked in small batches with real butter, premium chocolate and a lot of patience.",
    highlights: [["Baked Fresh Daily", "Nothing sits on the shelf overnight."], ["Custom Cakes", "Designed for your celebration and taste."], ["Quality Ingredients", "Real butter, real cream, no shortcuts."]],
    stats: [["8+", "Years baking"], ["15K+", "Cakes delivered"], ["50+", "Flavours"], ["4.9★", "Customer rating"]],
    categories: [
      { name: "Cakes", items: [["Chocolate Truffle Cake (500g)", "Dark chocolate ganache layered with moist sponge.", 650, "veg", 1], ["Black Forest Cake (500g)", "Cherries, whipped cream and shaved chocolate.", 550, "veg", 0], ["Butterscotch Cake (500g)", "Crunchy praline over silky butterscotch cream.", 580, "veg", 0], ["Red Velvet Cake (500g)", "Cream-cheese frosting on a velvety crimson sponge.", 750, "veg", 1]] },
      { name: "Pastries & Cupcakes", items: [["Chocolate Pastry", "Rich chocolate sponge with ganache.", 90, "veg", 0], ["Pineapple Pastry", "Light sponge with fresh pineapple cream.", 80, "veg", 0], ["Vanilla Cupcake", "Soft cupcake with buttercream swirl.", 70, "veg", 0], ["Cheesecake Slice", "Baked New York style on a biscuit base.", 150, "veg", 1]] },
      { name: "Cookies & Snacks", items: [["Butter Cookies (250g)", "Crisp, golden and melt-in-mouth.", 180, "veg", 0], ["Choco Chip Cookies (250g)", "Loaded with chocolate chunks.", 220, "veg", 1], ["Veg Puff", "Flaky puff pastry with spiced filling.", 30, "veg", 0], ["Garlic Bread", "Toasted loaf with garlic butter.", 90, "veg", 0]] }
    ],
    faqs: [["Can I order a custom cake?", "Yes. Share the flavour, weight, date and design idea in the order form and we will confirm the price."], ["How much notice is needed?", "Standard cakes need 6-8 hours. Custom designs need at least 24 hours."], ["Do you offer eggless cakes?", "Yes, most of our cakes can be made eggless on request."]],
    testimonials: [["Priya D.", "The truffle cake was the star of my daughter's birthday. Fresh and beautifully finished.", 5], ["Manish T.", "Ordering was easy and delivery was on time. Cookies are addictive!", 5], ["Sunita R.", "Great quality and fair prices. Our go-to bakery now.", 5]]
  },
  gym: {
    label: "Gym", theme: "bold", offerLabel: "Memberships & Classes", offerNoun: "plan", orderable: false, booking: "trial",
    heroEyebrow: "Train. Transform. Repeat.", tagline: "Discipline today, strength tomorrow",
    about: "A modern training facility with premium equipment, certified coaches and a supportive community. Whether you are starting out or chasing a new personal best, we have a plan for you.",
    highlights: [["Certified Trainers", "Personalised guidance for your goals."], ["Premium Equipment", "Well-maintained machines and free weights."], ["Flexible Timings", "Early morning to late evening batches."]],
    stats: [["3000+", "Members"], ["25+", "Expert coaches"], ["75+", "Weekly classes"], ["4.9★", "Member rating"]],
    categories: [
      { name: "Memberships", items: [["Monthly Plan", "Full gym access with trainer guidance.", 1500, "", 0], ["Quarterly Plan", "3 months access with a diet consultation.", 4000, "", 1], ["Half-Yearly Plan", "6 months access plus fitness assessment.", 7000, "", 0], ["Annual Plan", "12 months access, best value.", 12000, "", 1]] },
      { name: "Classes", items: [["Zumba (monthly)", "High-energy dance workout.", 1200, "", 0], ["Yoga (monthly)", "Flexibility, balance and calm.", 1000, "", 0], ["HIIT / CrossFit (monthly)", "Intense strength and conditioning.", 1800, "", 1], ["Weight Loss Programme", "Structured training and nutrition plan.", 3500, "", 0]] },
      { name: "Personal Training", items: [["PT - 12 sessions", "One-to-one coaching.", 6000, "", 0], ["PT - 24 sessions", "Best for steady transformation.", 11000, "", 1]] }
    ],
    faqs: [["Do you offer a free trial?", "Yes. Book a free trial session from this page and visit us at your chosen time."], ["Do you have separate batches for women?", "We run dedicated batches and flexible timings. Ask us on WhatsApp for the schedule."], ["Is a personal trainer included?", "Floor trainers are included in every plan. One-to-one personal training is a separate add-on."]],
    testimonials: [["Karan V.", "Lost 12 kg in four months. The trainers genuinely care about your progress.", 5], ["Pooja S.", "Clean gym, friendly vibe and great equipment. Love the morning batch.", 5], ["Amit R.", "Best value plans in the city. The HIIT classes are brilliant.", 4]]
  },
  salon: {
    label: "Salon", theme: "luxury", offerLabel: "Services & Pricing", offerNoun: "service", orderable: false, booking: "appointment",
    heroEyebrow: "Premium grooming", tagline: "Look good. Feel confident.",
    about: "Expert stylists, premium products and a relaxing atmosphere. From a sharp haircut to a complete grooming session, we make sure you leave looking your best.",
    highlights: [["Expert Barbers", "Trained professionals with years of experience."], ["Premium Products", "Only trusted, skin-friendly brands."], ["Hygienic & Safe", "Sanitised tools for every client."]],
    stats: [["10+", "Years of experience"], ["10K+", "Happy clients"], ["12+", "Master stylists"], ["4.9★", "Rating"]],
    categories: [
      { name: "Hair", items: [["Haircut & Styling", "Precision cut finished with styling.", 250, "", 1], ["Hair Colour", "Global colour or highlights.", 900, "", 0], ["Hair Spa", "Deep nourishment treatment.", 700, "", 0], ["Kids Haircut", "Gentle and quick.", 150, "", 0]] },
      { name: "Beard & Shave", items: [["Beard Trim & Shape", "Clean lines and sharp finish.", 120, "", 1], ["Classic Shave", "Hot towel and razor shave.", 150, "", 0], ["Beard Colour", "Natural-looking colour.", 300, "", 0]] },
      { name: "Skin & Wellness", items: [["Express Facial", "Quick glow treatment.", 500, "", 0], ["Charcoal De-tan", "Removes tan and impurities.", 650, "", 1], ["Head Massage (20 min)", "Relaxing oil massage.", 250, "", 0]] }
    ],
    faqs: [["Do I need an appointment?", "Walk-ins are welcome, but booking online guarantees your preferred time."], ["Which products do you use?", "We use professional, skin-friendly products and sanitised tools."], ["Do you do grooming for events?", "Yes, ask us about groom packages."]],
    testimonials: [["Vikas P.", "Best haircut I have had in years. Punctual and very professional.", 5], ["Rahul G.", "Clean salon, friendly team and great beard styling.", 5], ["Sandeep K.", "Consistently good. The head massage is a bonus.", 4]]
  },
  parlour: {
    label: "Beauty Studio", theme: "rose", offerLabel: "Services & Pricing", offerNoun: "service", orderable: false, booking: "appointment",
    heroEyebrow: "Beauty & wellness", tagline: "Beauty that makes you shine",
    about: "A calm, hygienic space where trained professionals take care of your skin, hair and special occasions with products you can trust.",
    highlights: [["Trained Experts", "Skilled therapists and makeup artists."], ["Safe Products", "Quality brands, patch-tested."], ["Bridal Specialists", "Complete packages for your big day."]],
    stats: [["8+", "Years"], ["6K+", "Clients"], ["30+", "Services"], ["4.9★", "Rating"]],
    categories: [
      { name: "Skin", items: [["Classic Facial", "Cleanse, scrub and glow.", 800, "", 1], ["Hydration Facial", "Deep moisture boost.", 1200, "", 0], ["Threading (Eyebrows)", "Precise shaping.", 40, "", 0], ["Full Face Waxing", "Gentle, quick and clean.", 350, "", 0]] },
      { name: "Hair", items: [["Haircut", "Style that suits you.", 400, "", 0], ["Hair Spa", "Smooth, shiny hair.", 1000, "", 1], ["Hair Colour", "Global or highlights.", 1800, "", 0]] },
      { name: "Bridal & Occasion", items: [["Party Makeup", "Flawless look for events.", 2500, "", 0], ["Bridal Makeup", "Complete bridal package.", 15000, "", 1], ["Mehendi (per hand)", "Detailed, long-lasting design.", 500, "", 0], ["Manicure & Pedicure", "Relaxing hand and foot care.", 900, "", 0]] }
    ],
    faqs: [["How do I book a bridal package?", "Message us on WhatsApp or use the form, and we will schedule a trial."], ["Do you use branded products?", "Yes, we use trusted professional brands."], ["Can I get a service at home?", "Ask us on WhatsApp about availability."]],
    testimonials: [["Anita M.", "My bridal makeup was exactly what I wanted. Thank you!", 5], ["Ritu S.", "Lovely facials and a very hygienic space.", 5], ["Pallavi J.", "Friendly staff and fair prices.", 4]]
  },
  clinic: {
    label: "Clinic", theme: "ocean", offerLabel: "Treatments & Fees", offerNoun: "service", orderable: false, booking: "appointment",
    heroEyebrow: "Caring for your health", tagline: "Healthy smiles start here",
    about: "Experienced doctors, modern equipment and a patient-first approach. We explain every step so you always feel comfortable and informed.",
    highlights: [["Experienced Doctors", "Qualified and caring specialists."], ["Modern Equipment", "Safe, sterilised and up to date."], ["Transparent Fees", "Clear pricing with no surprises."]],
    stats: [["12+", "Years"], ["20K+", "Patients"], ["15+", "Treatments"], ["4.9★", "Rating"]],
    categories: [
      { name: "Consultation", items: [["General Check-up", "Complete examination and advice.", 300, "", 1], ["Follow-up Visit", "Review within 7 days.", 150, "", 0]] },
      { name: "Dental Care", items: [["Teeth Cleaning", "Scaling and polishing.", 800, "", 1], ["Teeth Whitening", "Brighter smile in one sitting.", 4500, "", 0], ["Root Canal", "Pain-free treatment.", 4000, "", 0], ["Braces Consultation", "Plan and cost estimate.", 500, "", 0]] },
      { name: "Preventive Care", items: [["Health Screening", "Basic tests and guidance.", 999, "", 0], ["Kids Check-up", "Gentle paediatric care.", 400, "", 0]] }
    ],
    faqs: [["How do I book an appointment?", "Fill the appointment form here, or message us on WhatsApp for the earliest slot."], ["Do you handle emergencies?", "Please call us directly for urgent cases."], ["Is the treatment painful?", "We use modern, minimally invasive techniques and explain each step."]],
    testimonials: [["Meera A.", "Very patient doctor and a spotless clinic. My root canal was painless.", 5], ["Sandeep L.", "Clear explanation and fair fees. Highly recommended.", 5], ["Farah N.", "Brought my kids and they felt completely at ease.", 5]]
  },
  coaching: {
    label: "Academy", theme: "ocean", offerLabel: "Courses & Fees", offerNoun: "course", orderable: false, booking: "demo",
    heroEyebrow: "Learn smart, score higher", tagline: "Results-oriented coaching",
    about: "Small batches, experienced faculty and regular testing so every student gets personal attention and steady improvement.",
    highlights: [["Expert Faculty", "Experienced, student-friendly teachers."], ["Regular Tests", "Weekly practice and detailed feedback."], ["Doubt Support", "Doubt-clearing sessions every week."]],
    stats: [["10+", "Years"], ["5000+", "Students"], ["20+", "Faculty"], ["95%", "Success rate"]],
    categories: [
      { name: "School Classes", items: [["Class 6-8 (all subjects)", "Strong foundation batch.", 1500, "", 0], ["Class 9-10 (Maths & Science)", "Board-focused preparation.", 2500, "", 1]] },
      { name: "Senior Secondary", items: [["Class 11-12 Science", "PCM / PCB with tests.", 4000, "", 1], ["Class 11-12 Commerce", "Accounts, Economics and Business.", 3000, "", 0]] },
      { name: "Skill & Exams", items: [["Competitive Exam Batch", "Foundation for JEE / NEET / CUET.", 6000, "", 0], ["Spoken English", "Fluency and confidence.", 1800, "", 0]] }
    ],
    faqs: [["Do you offer a demo class?", "Yes. Book a free demo class from the form on this page."], ["What are the batch timings?", "Morning and evening batches are available. Share your class and we will suggest a slot."], ["How many students are in a batch?", "We keep batches small for personal attention."]],
    testimonials: [["Riya (Class 12)", "Doubt sessions helped me improve my Physics score a lot.", 5], ["Mr. Sinha (parent)", "Regular tests and honest feedback. We saw a clear improvement.", 5], ["Aman (Class 10)", "Teachers explain concepts patiently.", 5]]
  },
  mobile: {
    label: "Mobile Shop", theme: "ocean", offerLabel: "Our Products", offerNoun: "product", orderable: true, booking: "callback",
    heroEyebrow: "Latest phones, best prices", tagline: "Latest phones. Honest prices.",
    about: "Genuine products, GST bills, easy EMI and a repair desk you can trust - all under one roof.",
    highlights: [["100% Genuine", "Brand warranty on every product."], ["Easy EMI", "Instant approvals on major cards."], ["Repair Desk", "Screen, battery and software services."]],
    stats: [["10+", "Years"], ["30K+", "Customers"], ["500+", "Products"], ["4.8★", "Rating"]],
    categories: [
      { name: "Smartphones", items: [["Android Smartphone 6GB/128GB", "Super AMOLED display and 5000mAh battery.", 14999, "", 1], ["Android Smartphone 8GB/256GB", "Fast processor with 50MP camera.", 22999, "", 1], ["Budget 4G Phone 4GB/64GB", "Reliable everyday phone.", 8999, "", 0]] },
      { name: "Accessories", items: [["Fast Charger 33W", "Certified and safe.", 799, "", 0], ["Wireless Earbuds", "Clear sound, 20 hr battery.", 1499, "", 1], ["Smartwatch", "Calls, fitness and sleep tracking.", 2499, "", 0], ["Tempered Glass + Cover", "Complete protection.", 399, "", 0]] },
      { name: "Repairs", items: [["Screen Replacement", "Quality panels with warranty.", 1500, "", 0], ["Battery Replacement", "Restore all-day battery.", 900, "", 0], ["Software Update / Fix", "Hang, update and virus fixes.", 299, "", 0]] }
    ],
    faqs: [["Do you provide GST bills?", "Yes, every purchase comes with a proper GST invoice and brand warranty."], ["Is EMI available?", "Yes, on major credit and debit cards with instant approval."], ["Do you do exchanges?", "Bring your old phone for a quick valuation."]],
    testimonials: [["Deepak R.", "Got a genuine phone with a fair price and quick set-up.", 5], ["Shabnam K.", "Screen repair done in under an hour. Great service.", 5], ["Naveen P.", "Honest advice and no pressure. Will buy again.", 4]]
  },
  kirana: {
    label: "Store", theme: "fresh", offerLabel: "Shop Online", offerNoun: "product", orderable: true, booking: "callback",
    heroEyebrow: "Fresh groceries, at your doorstep", tagline: "Fresh groceries, delivered to your door",
    about: "Your neighbourhood store, now online. Quality staples, fresh vegetables and daily essentials at fair prices with quick home delivery.",
    highlights: [["Fresh Daily", "Vegetables and dairy sourced every morning."], ["Home Delivery", "Free delivery above a minimum order."], ["Fair Prices", "Honest rates, no hidden charges."]],
    stats: [["15+", "Years serving"], ["8K+", "Families"], ["1000+", "Products"], ["4.8★", "Rating"]],
    categories: [
      { name: "Staples", items: [["Aashirvaad Atta (5 kg)", "Whole wheat flour.", 249, "", 1], ["Basmati Rice (5 kg)", "Long-grain premium rice.", 449, "", 0], ["Toor Dal (1 kg)", "Protein-rich dal.", 149, "", 0], ["Sunflower Oil (1 L)", "Refined cooking oil.", 135, "", 0]] },
      { name: "Fresh & Dairy", items: [["Tomatoes (1 kg)", "Farm fresh.", 40, "", 1], ["Onions (1 kg)", "Firm and fresh.", 35, "", 0], ["Full Cream Milk (1 L)", "Fresh pouch milk.", 68, "", 1], ["Paneer (200 g)", "Soft and fresh.", 90, "", 0]] },
      { name: "Snacks & Household", items: [["Instant Noodles (6 pack)", "Family pack.", 78, "", 0], ["Biscuits Family Pack", "Crispy and tasty.", 50, "", 0], ["Detergent Powder (2 kg)", "Tough on stains.", 190, "", 0], ["Dishwash Liquid (500 ml)", "Lemon fresh.", 99, "", 0]] }
    ],
    faqs: [["What is the minimum order for delivery?", "Please check with us on WhatsApp for the current delivery terms in your area."], ["How do I pay?", "You can pay by cash on delivery or UPI."], ["Can I request items not listed?", "Yes, message us and we will arrange it."]],
    testimonials: [["Sunita D.", "Fresh vegetables every time and prompt delivery.", 5], ["Mahesh J.", "Reasonable prices and honest service.", 5], ["Kavita R.", "Ordering on WhatsApp is so convenient.", 4]]
  },
  fashion: {
    label: "Fashion Store", theme: "luxury", offerLabel: "New Arrivals", offerNoun: "item", orderable: true, booking: "callback",
    heroEyebrow: "Style that suits you", tagline: "Wear your confidence",
    about: "Curated collections for every occasion with quality fabrics, current trends and personal styling help in store.",
    highlights: [["Quality Fabrics", "Comfortable and durable."], ["Latest Trends", "New styles every week."], ["Easy Exchange", "Hassle-free size exchange."]],
    stats: [["10+", "Years"], ["20K+", "Customers"], ["500+", "Styles"], ["4.8★", "Rating"]],
    categories: [
      { name: "Women", items: [["Cotton Kurti", "Everyday comfort with a modern cut.", 799, "", 1], ["Printed Saree", "Light, elegant and easy to drape.", 1499, "", 0], ["Palazzo Set", "Relaxed fit with soft fabric.", 999, "", 0]] },
      { name: "Men", items: [["Slim-fit Shirt", "Crisp cotton for work and weekends.", 899, "", 1], ["Casual Chinos", "Stretch fabric, all-day comfort.", 1199, "", 0], ["Printed T-shirt", "Soft cotton tee.", 499, "", 0]] },
      { name: "Kids & Accessories", items: [["Kids Party Wear", "Comfortable festive outfit.", 999, "", 0], ["Leather Belt", "Classic finish.", 399, "", 0], ["Tote Bag", "Roomy and stylish.", 699, "", 1]] }
    ],
    faqs: [["Do you offer size exchange?", "Yes, within 7 days with the bill and tags intact."], ["Can I order on WhatsApp?", "Yes, add items to the cart and send the order to us on WhatsApp."], ["Do you stitch alterations?", "Basic alterations are available in store."]],
    testimonials: [["Shweta B.", "Lovely collection and friendly staff. Found the perfect kurti.", 5], ["Arjun K.", "Good quality at fair prices.", 5], ["Neelam T.", "Easy exchange. Great experience.", 4]]
  },
  general: {
    label: "Business", theme: "ocean", offerLabel: "Our Services", offerNoun: "service", orderable: false, booking: "appointment",
    heroEyebrow: "Welcome", tagline: "Quality you can trust",
    about: "We are a local business built on honest service, fair prices and long-term relationships with our customers.",
    highlights: [["Trusted Service", "Reliable work and clear communication."], ["Fair Pricing", "Transparent rates with no surprises."], ["Customer First", "We listen, then deliver."]],
    stats: [["10+", "Years"], ["5K+", "Customers"], ["20+", "Services"], ["4.8★", "Rating"]],
    categories: [{ name: "Services", items: [["Consultation", "Understand your needs and requirements.", 500, "", 1], ["Standard Service", "Our most popular service.", 1500, "", 1], ["Premium Service", "Complete, priority service.", 3000, "", 0]] }],
    faqs: [["How can I contact you?", "Use the contact form, call us, or message us on WhatsApp."], ["Do you offer discounts?", "We offer seasonal offers. Ask us for current deals."]],
    testimonials: [["Customer A.", "Professional and reliable. Highly recommended.", 5], ["Customer B.", "Great service and fair price.", 5], ["Customer C.", "Quick response and quality work.", 4]]
  }
};

const KIND_WORDS = [
  ["gym", ["gym", "fitness", "workout", "crossfit", "yoga"]],
  ["parlour", ["parlour", "parlor", "beauty", "bridal", "makeup", "spa"]],
  ["salon", ["salon", "barber", "haircut", "grooming"]],
  ["bakery", ["bakery", "cake", "mithai", "sweet"]],
  ["clinic", ["clinic", "dental", "dentist", "doctor", "hospital"]],
  ["coaching", ["coaching", "tuition", "institute", "academy", "classes", "school"]],
  ["restaurant", ["restaurant", "cafe", "coffee", "dhaba", "hotel", "food", "biryani", "pizza", "kitchen", "dining", "cuisine", "taste"]],
  ["mobile", ["mobile shop", "mobile store", "mobiles", "smartphone", "electronic", "laptop", "mobile"]],
  ["kirana", ["kirana", "grocery", "general store", "supermarket", "ration"]],
  ["fashion", ["fashion", "cloth", "kapde", "garment", "boutique", "saree", "shopping"]]
];

export function detectKindKey(state) {
  // Pehle business ka naam/type/cuisine (strong signal); brief ka general text (jaise "Phone:") ignore
  const strong = `${state.businessName || ""} ${state.business || ""} ${state.cuisineOrServices || ""} ${state.industryId || ""}`.toLowerCase();
  for (const [key, words] of KIND_WORDS) {
    if (words.some((w) => strong.includes(w))) return key;
  }
  const weak = String(state.websiteBrief || "").slice(0, 400).toLowerCase().replace(/\bphone\b|\bmobile\b|\bcontact\b/g, "");
  for (const [key, words] of KIND_WORDS) {
    if (words.some((w) => weak.includes(w))) return key;
  }
  return "general";
}

// ---------------------------------------------------------------- content builder
function toItems(list) {
  return (list || []).map((it) => Array.isArray(it)
    ? { name: it[0], desc: it[1], price: it[2], diet: it[3] || "", popular: !!it[4] }
    : it);
}

export function buildContent(state, aiContent) {
  const kindKey = detectKindKey(state);
  const pack = PACKS[kindKey] || PACKS.general;
  const brief = String(state.websiteBrief || "");
  const briefLow = brief.toLowerCase();

  const rawBiz = String(state.business || "").trim();
  const goodRawName = rawBiz && rawBiz.length <= 40 && !/\b(ka|ki|ke)\b.*\b(hai|hain)\b|business|city/i.test(rawBiz);
  const name = String(state.businessName || (goodRawName ? rawBiz : `Our ${pack.label}`)).slice(0, 70);

  const pr = brief.match(/price range\s*[:\-]\s*(?:₹|rs\.?)?\s*([\d,]+)\s*(?:–|-|to)\s*(?:₹|rs\.?)?\s*([\d,]+)/i);
  const priceMin = pr ? parseInt(pr[1].replace(/,/g, ""), 10) : 0;
  const priceMax = pr ? parseInt(pr[2].replace(/,/g, ""), 10) : 0;

  let categories = pack.categories
    ? pack.categories.map((c) => ({ name: c.name, items: toItems(c.items) }))
    : restaurantCategories(state.cuisineOrServices, priceMin, priceMax);

  // custom services/products list (jaise "Haircut, Beard, Facial") ho to unko bhi pehle category mein rakho
  const custom = String(state.cuisineOrServices || "").split(/[,;|]/).map((x) => x.trim()).filter(Boolean);
  if (kindKey !== "restaurant" && custom.length >= 2 && pack.categories) {
    // pack ke items hi rakhte hain; custom list sirf tagline/keywords mein kaam aati hai
  }

  const digitsOnly = (v) => String(v || "").replace(/\D/g, "");
  let wa = digitsOnly(state.contactNumber) || digitsOnly(state.businessPhone);
  if (wa.length === 10) wa = "91" + wa;

  const phoneShown = String(state.businessPhone || "").trim() || (wa ? "+" + wa : "");

  const heroTitle = (aiContent && aiContent.heroTitle) || pack.tagline;
  const content = {
    kindKey,
    name,
    city: state.city || "",
    address: state.businessAddress || "",
    phone: phoneShown,
    whatsapp: wa,
    hours: state.openingHours || "",
    cuisine: state.cuisineOrServices || "",
    eyebrow: pack.heroEyebrow,
    heroTitle,
    heroSub: (aiContent && aiContent.heroSub) || `${pack.about.split(". ")[0].replace(/\.$/, "")}.`,
    about: (aiContent && aiContent.about) || pack.about,
    highlights: (aiContent && aiContent.highlights) || pack.highlights,
    stats: (aiContent && aiContent.stats) || pack.stats,
    offerLabel: pack.offerLabel,
    offerNoun: pack.offerNoun,
    orderable: pack.orderable || /cart|online order|ordering/.test(briefLow),
    booking: pack.booking,
    categories: (aiContent && aiContent.categories) || categories,
    testimonials: (aiContent && aiContent.testimonials) || pack.testimonials,
    faqs: (aiContent && aiContent.faqs) || pack.faqs,
    photos: (state.productPhotos || []).map(safeUrl).filter(Boolean),
    admin: /admin|dashboard/.test(briefLow),
    demo: /demo|fictional|sample/.test(briefLow),
    rating: (brief.match(/rating\s*[:\-]\s*([\d.]+)/i) || [])[1] || ""
  };

  // cuisine ho to hero eyebrow mein
  if (content.cuisine && kindKey === "restaurant") content.eyebrow = content.cuisine.replace(/\s*,\s*/g, " • ");

  return { content, themeKey: pickTheme(`${state.colorPreference || ""} ${state.websiteBrief ? String(state.websiteBrief).slice(0, 400) : ""}`, kindKey), themeKind: kindKey };
}

// ---------------------------------------------------------------- icons
const ICONS = {
  star: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7L5.8 21l1.6-7L2 9.2l7.1-.6z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  clock: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  cart: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',
  wa: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a11.9 11.9 0 0 0 5.6 1.4c6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.200-3.400-8.300zM12 21.700a9.800 9.800 0 0 1-5-1.400l-.4-.2-3.800 1 1-3.700-.2-.4a9.800 9.800 0 0 1-1.500-5.200C2.100 6.500 6.500 2.100 12 2.100c2.600 0 5.100 1 6.900 2.900a9.700 9.700 0 0 1 2.900 6.900c0 5.400-4.400 9.800-9.800 9.800zm5.400-7.300c-.3-.1-1.700-.8-2-.9s-.5-.1-.7.1-.8.900-.9 1.100-.3.200-.6.100a8 8 0 0 1-2.400-1.500 9 9 0 0 1-1.600-2c-.2-.3 0-.5.100-.6l.4-.5.3-.5a.5.5 0 0 0 0-.5c-.1-.1-.7-1.600-.9-2.200s-.5-.5-.7-.5h-.6a1.100 1.100 0 0 0-.8.4 3.400 3.400 0 0 0-1 2.500 5.900 5.900 0 0 0 1.200 3.100 13.400 13.400 0 0 0 5.100 4.500c.7.300 1.300.5 1.700.6a4 4 0 0 0 1.900.1 3.100 3.100 0 0 0 2-1.400 2.500 2.500 0 0 0 .2-1.400c-.1-.1-.3-.2-.6-.4z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>'
};

const HIGHLIGHT_ICONS = [
  '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l3 6 6 .9-4.4 4.3 1 6.1L12 16.400 6.400 19.300l1-6.100L3 8.900 9 8z"/></svg>',
  '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12v8H4v-8"/><path d="M2 7h20v5H2z"/><path d="M12 22V7"/><path d="M12 7H7.500a2.500 2.500 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.500a2.500 2.500 0 0 0 0-5C13 2 12 7 12 7z"/></svg>',
  '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>'
];

// ---------------------------------------------------------------- CSS
const CSS = String.raw`
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font-family:var(--body);line-height:1.65;font-size:16px;overflow-x:hidden}
img{max-width:100%;display:block}a{color:inherit}
h1,h2,h3,h4{font-family:var(--heading);line-height:1.15;margin:0 0 .5em;letter-spacing:.2px}
.container{width:min(1160px,92%);margin:0 auto}
section{padding:84px 0;position:relative}
.eyebrow{display:inline-block;font-size:12.5px;letter-spacing:3px;text-transform:uppercase;color:var(--accent);font-weight:600;margin-bottom:14px}
.sec-head{text-align:center;max-width:680px;margin:0 auto 46px}
.sec-head h2{font-size:clamp(28px,4.4vw,44px)}
.sec-head p{color:var(--muted);margin:0}
.orn{display:flex;align-items:center;justify-content:center;gap:12px;margin:16px auto 0;color:var(--accent)}
.orn:before,.orn:after{content:"";height:1px;width:56px;background:linear-gradient(90deg,transparent,var(--accent))}
.orn:after{transform:scaleX(-1)}
.orn i{width:7px;height:7px;transform:rotate(45deg);background:var(--accent);display:block}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 26px;border-radius:999px;border:1.5px solid var(--accent);background:var(--accent);color:var(--on-accent);font-weight:600;font-size:15px;text-decoration:none;cursor:pointer;transition:.25s;font-family:var(--body)}
.btn:hover{background:var(--accent2);border-color:var(--accent2);transform:translateY(-2px);box-shadow:0 10px 24px rgba(0,0,0,.25)}
.btn.ghost{background:transparent;color:var(--text)}
.btn.ghost:hover{background:var(--accent);color:var(--on-accent)}
.btn.sm{padding:9px 18px;font-size:14px}
.topbar{background:var(--accent);color:var(--on-accent);font-size:13.5px;text-align:center;padding:8px 12px;font-weight:500}
header.nav{position:sticky;top:0;z-index:50;backdrop-filter:blur(14px);background:color-mix(in srgb,var(--bg) 86%,transparent);border-bottom:1px solid var(--border)}
.nav .container{display:flex;align-items:center;justify-content:space-between;height:72px;gap:18px}
.logo{font-family:var(--heading);font-size:24px;font-weight:700;text-decoration:none;color:var(--text);display:flex;align-items:center;gap:10px}
.logo b{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--accent);color:var(--on-accent);font-size:18px}
.links{display:flex;gap:26px;align-items:center}
.links a{text-decoration:none;font-size:15px;color:var(--muted);transition:.2s;font-weight:500}
.links a:hover{color:var(--accent)}
.nav-actions{display:flex;align-items:center;gap:12px}
.cart-btn{position:relative;background:none;border:1px solid var(--border);color:var(--text);width:44px;height:44px;border-radius:50%;display:grid;place-items:center;cursor:pointer}
.cart-btn span{position:absolute;top:-6px;right:-6px;background:var(--accent);color:var(--on-accent);font-size:11px;font-weight:700;border-radius:999px;min-width:20px;height:20px;display:grid;place-items:center;padding:0 5px}
.burger{display:none;background:none;border:0;color:var(--text);cursor:pointer;padding:4px}
.hero{min-height:88vh;display:flex;align-items:center;padding:90px 0 70px;overflow:hidden;background:var(--bg)}
.hero .bg{position:absolute;inset:0;background:
 radial-gradient(900px 500px at 85% 15%,color-mix(in srgb,var(--accent) 28%,transparent),transparent 60%),
 radial-gradient(700px 500px at 5% 95%,color-mix(in srgb,var(--accent2) 18%,transparent),transparent 60%),
 linear-gradient(180deg,var(--bg),var(--bg2));z-index:0}
.hero .bg.photo{background-size:cover;background-position:center}
.hero .bg.photo:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,.35))}
.hero .ring{position:absolute;right:-120px;top:50%;transform:translateY(-50%);width:560px;height:560px;border-radius:50%;border:1px solid var(--border);z-index:0;animation:spin 60s linear infinite}
.hero .ring:before,.hero .ring:after{content:"";position:absolute;border-radius:50%;border:1px solid var(--border)}
.hero .ring:before{inset:40px}.hero .ring:after{inset:90px;border-style:dashed}
@keyframes spin{to{transform:translateY(-50%) rotate(360deg)}}
.hero .container{position:relative;z-index:1}
.hero h1{font-size:clamp(40px,7vw,78px);max-width:780px;margin-bottom:20px}
.hero h1 em{font-style:italic;color:var(--accent)}
.hero p.lead{font-size:clamp(16px,2vw,19px);color:var(--muted);max-width:600px;margin:0 0 30px}
.hero.has-photo h1,.hero.has-photo p.lead{color:#fff}
.hero .cta{display:flex;gap:14px;flex-wrap:wrap}
.badges{display:flex;gap:26px;flex-wrap:wrap;margin-top:40px;color:var(--muted);font-size:14px}
.badges div{display:flex;align-items:center;gap:8px}.badges svg{color:var(--accent)}
.stats{background:var(--bg2);border-block:1px solid var(--border);padding:34px 0}
.stats .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;text-align:center}
.stats b{display:block;font-family:var(--heading);font-size:clamp(28px,4vw,42px);color:var(--accent)}
.stats span{color:var(--muted);font-size:14px;letter-spacing:.5px}
.about .wrap{display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center}
.about .art{aspect-ratio:4/5;border-radius:22px;border:1px solid var(--border);background:
 radial-gradient(circle at 30% 20%,color-mix(in srgb,var(--accent) 35%,transparent),transparent 55%),
 linear-gradient(160deg,var(--surface),var(--bg2));position:relative;overflow:hidden;display:grid;place-items:center}
.about .art img{width:100%;height:100%;object-fit:cover}
.about .art .mono{font-family:var(--heading);font-size:clamp(90px,14vw,160px);color:var(--accent);opacity:.9;line-height:1}
.about .art:after{content:"";position:absolute;inset:14px;border:1px solid var(--border);border-radius:14px;pointer-events:none}
.about h2{font-size:clamp(28px,4.2vw,42px)}
.about p{color:var(--muted)}
.hl{display:grid;gap:18px;margin-top:26px}
.hl div{display:flex;gap:16px;align-items:flex-start}
.hl .ic{flex:0 0 52px;height:52px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)}
.hl h4{font-family:var(--body);font-size:16.5px;margin:0 0 2px}
.hl p{margin:0;font-size:14.5px}
.menu{background:var(--bg2)}
.tools{display:flex;gap:14px;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-bottom:28px}
.tabs{display:flex;gap:10px;flex-wrap:wrap}
.tab{padding:9px 20px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);cursor:pointer;font-size:14.5px;font-weight:500;font-family:var(--body);transition:.2s}
.tab.on,.tab:hover{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
.search{padding:11px 18px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);min-width:220px;font-family:var(--body);font-size:14.5px}
.items{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:18px}
.item{background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:20px 20px 18px;display:flex;flex-direction:column;gap:8px;transition:.25s;position:relative}
.item:hover{transform:translateY(-4px);border-color:var(--accent);box-shadow:0 18px 38px rgba(0,0,0,.18)}
.item .top{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
.item h3{font-size:19px;margin:0;font-family:var(--heading)}
.item .price{font-weight:700;color:var(--accent);white-space:nowrap;font-size:17px}
.item p{margin:0;color:var(--muted);font-size:14.5px;flex:1}
.item .foot{display:flex;justify-content:space-between;align-items:center;margin-top:6px}
.diet{width:16px;height:16px;border:1.5px solid;border-radius:3px;display:inline-grid;place-items:center;margin-right:8px;vertical-align:middle}
.diet i{width:8px;height:8px;border-radius:50%;display:block}
.diet.veg{border-color:#2e9b45}.diet.veg i{background:#2e9b45}
.diet.non{border-color:#c4392d}.diet.non i{background:#c4392d}
.pop{font-size:11px;letter-spacing:1px;text-transform:uppercase;background:var(--accent);color:var(--on-accent);padding:3px 9px;border-radius:999px;font-weight:700}
.empty{grid-column:1/-1;text-align:center;color:var(--muted);padding:30px}
.offer{padding:60px 0}
.offer .box{border:1px solid var(--border);border-radius:26px;padding:46px 34px;text-align:center;background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 16%,var(--surface)),var(--surface));position:relative;overflow:hidden}
.offer h2{font-size:clamp(26px,4vw,40px);margin-bottom:8px}.offer p{color:var(--muted);margin:0 0 22px}
.gallery .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.gallery img{width:100%;height:260px;object-fit:cover;border-radius:16px;border:1px solid var(--border);transition:.3s}
.gallery img:hover{transform:scale(1.03)}
.why .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px}
.why .card{background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:28px}
.why .card .ic{color:var(--accent);margin-bottom:12px}
.why .card h3{font-size:20px}.why .card p{margin:0;color:var(--muted);font-size:15px}
.book{background:var(--bg2)}
.book .wrap{display:grid;grid-template-columns:1fr 1fr;gap:46px;align-items:start}
.book h2{font-size:clamp(28px,4vw,42px)}.book p{color:var(--muted)}
form.card{background:var(--surface);border:1px solid var(--border);border-radius:22px;padding:28px;display:grid;gap:14px}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
label{font-size:13px;color:var(--muted);font-weight:600;display:block;margin-bottom:6px;letter-spacing:.3px}
input,select,textarea{width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--border);background:var(--bg);color:var(--text);font-family:var(--body);font-size:15px}
input:focus,select:focus,textarea:focus{outline:2px solid var(--accent);outline-offset:1px}
textarea{min-height:90px;resize:vertical}
.ok{display:none;align-items:center;gap:10px;color:var(--accent);font-weight:600;padding:12px 14px;border:1px dashed var(--accent);border-radius:12px}
.reviews .slider{position:relative;overflow:hidden}
.reviews .track{display:flex;transition:transform .6s ease}
.reviews .slide{flex:0 0 100%;padding:6px}
.rev{max-width:760px;margin:0 auto;background:var(--surface);border:1px solid var(--border);border-radius:22px;padding:36px;text-align:center}
.stars{color:var(--accent);display:inline-flex;gap:2px;margin-bottom:12px}
.rev p{font-family:var(--heading);font-size:clamp(18px,2.4vw,24px);margin:0 0 16px;font-style:italic}
.rev b{color:var(--muted);font-weight:600;font-size:14.5px;letter-spacing:.5px}
.dots{display:flex;justify-content:center;gap:8px;margin-top:20px}
.dots button{width:10px;height:10px;border-radius:50%;border:0;background:var(--border);cursor:pointer;padding:0}
.dots button.on{background:var(--accent);width:26px;border-radius:99px}
.faq{background:var(--bg2)}
.faq .list{max-width:820px;margin:0 auto;display:grid;gap:12px}
.faq details{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px 22px}
.faq summary{cursor:pointer;font-weight:600;list-style:none;display:flex;justify-content:space-between;gap:12px}
.faq summary::-webkit-details-marker{display:none}
.faq summary:after{content:"+";color:var(--accent);font-size:22px;line-height:1}
.faq details[open] summary:after{content:"–"}
.faq details p{color:var(--muted);margin:12px 0 0}
.contact .wrap{display:grid;grid-template-columns:1fr 1.15fr;gap:40px}
.info{display:grid;gap:18px;align-content:start}
.info .r{display:flex;gap:14px;align-items:flex-start}
.info .ic{flex:0 0 46px;height:46px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)}
.info h4{font-family:var(--body);margin:0;font-size:15px}.info p,.info a{margin:0;color:var(--muted);font-size:15px;text-decoration:none}
.map{border-radius:22px;overflow:hidden;border:1px solid var(--border);min-height:360px;background:var(--surface)}
.map iframe{width:100%;height:100%;min-height:360px;border:0;display:block}
footer{background:var(--bg2);border-top:1px solid var(--border);padding:44px 0 30px;text-align:center;color:var(--muted);font-size:14px}
footer .logo{justify-content:center;margin-bottom:14px}
footer .links{justify-content:center;flex-wrap:wrap;gap:18px;margin-bottom:16px}
.demo-note{margin-top:14px;font-size:12.5px;opacity:.8}
.wa-float{position:fixed;right:18px;bottom:18px;z-index:60;width:58px;height:58px;border-radius:50%;background:#25d366;color:#fff;display:grid;place-items:center;box-shadow:0 10px 26px rgba(0,0,0,.35);text-decoration:none;transition:.25s}
.wa-float:hover{transform:scale(1.08)}
.drawer{position:fixed;top:0;right:0;height:100%;width:min(420px,100%);background:var(--surface);z-index:80;transform:translateX(105%);transition:transform .35s ease;display:flex;flex-direction:column;border-left:1px solid var(--border);box-shadow:-20px 0 50px rgba(0,0,0,.35)}
.drawer.open{transform:none}
.drawer header{display:flex;justify-content:space-between;align-items:center;padding:18px 22px;border-bottom:1px solid var(--border)}
.drawer h3{margin:0;font-size:22px}
.drawer .x{background:none;border:0;color:var(--text);font-size:30px;cursor:pointer;line-height:1}
.drawer .body{flex:1;overflow:auto;padding:18px 22px;display:grid;gap:14px;align-content:start}
.line{display:flex;justify-content:space-between;gap:12px;align-items:center;padding-bottom:12px;border-bottom:1px dashed var(--border)}
.line b{display:block;font-size:15px}.line small{color:var(--muted)}
.qty{display:inline-flex;align-items:center;border:1px solid var(--border);border-radius:999px;overflow:hidden}
.qty button{background:none;border:0;color:var(--text);width:30px;height:30px;cursor:pointer;font-size:17px}
.qty span{min-width:26px;text-align:center;font-weight:600;font-size:14px}
.drawer .foot{padding:18px 22px;border-top:1px solid var(--border);display:grid;gap:12px}
.total{display:flex;justify-content:space-between;font-size:18px;font-weight:700}
.scrim{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:70;opacity:0;pointer-events:none;transition:.3s}
.scrim.on{opacity:1;pointer-events:auto}
.toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,40px);background:var(--accent);color:var(--on-accent);padding:12px 22px;border-radius:999px;font-weight:600;z-index:99;opacity:0;transition:.3s;pointer-events:none}
.toast.on{opacity:1;transform:translate(-50%,0)}
.reveal{opacity:0;transform:translateY(26px);transition:opacity .7s ease,transform .7s ease}
.reveal.in{opacity:1;transform:none}
#admin{display:none;position:fixed;inset:0;z-index:120;background:var(--bg);overflow:auto;padding:26px}
#admin.on{display:block}
#admin .bar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px}
#admin table{width:100%;border-collapse:collapse;background:var(--surface);border-radius:14px;overflow:hidden;font-size:14px}
#admin th,#admin td{padding:11px 12px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top}
#admin th{color:var(--muted);font-size:12px;letter-spacing:1px;text-transform:uppercase}
#admin .tabs{margin-bottom:16px}
#admin input,#admin select{padding:8px 10px;font-size:14px;width:auto;min-width:80px}
#admin .mini{padding:6px 12px;font-size:12.5px}
.login{max-width:340px;margin:12vh auto;background:var(--surface);border:1px solid var(--border);border-radius:20px;padding:28px;display:grid;gap:14px;text-align:center}
@media(max-width:900px){
 .links{position:fixed;top:72px;left:0;right:0;background:var(--bg);flex-direction:column;padding:18px 0 26px;gap:18px;border-bottom:1px solid var(--border);transform:translateY(-130%);transition:transform .3s;z-index:40}
 .links.open{transform:none}
 .burger{display:block}
 .about .wrap,.book .wrap,.contact .wrap{grid-template-columns:1fr}
 .about .art{aspect-ratio:16/10}
 .stats .grid{grid-template-columns:repeat(2,1fr)}
 section{padding:64px 0}
 .hero{min-height:auto;padding:70px 0 56px}
 .hero .ring{display:none}
 .row2{grid-template-columns:1fr}
 .nav .btn.hide-m{display:none}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.reveal{opacity:1;transform:none}}
`;

// ---------------------------------------------------------------- client JS (no template literals inside)
const CLIENT_JS = String.raw`
(function(){
  var D=JSON.parse(document.getElementById('site-data').textContent);
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var KEY='site_'+D.id+'_';
  function load(k,def){try{var v=localStorage.getItem(KEY+k);return v?JSON.parse(v):def}catch(e){return def}}
  function save(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch(e){}}
  function money(n){return D.currency+Number(n).toLocaleString('en-IN')}
  function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},2600)}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function waLink(text){var n=D.whatsapp;return n?'https://wa.me/'+n+'?text='+encodeURIComponent(text):''}

  // ---- menu data (admin se badal sakta hai)
  var cats=load('menu',null)||D.categories;
  var activeCat='All',q='';
  var cart=load('cart',{});

  function allItems(){var out=[];cats.forEach(function(c,ci){c.items.forEach(function(it,ii){out.push({id:ci+'_'+ii,cat:c.name,it:it})})});return out}
  function renderMenu(){
    var tabs=$('#tabs'),box=$('#items'); if(!box)return;
    var names=['All'].concat(cats.map(function(c){return c.name}));
    tabs.innerHTML=names.map(function(n){return '<button class="tab'+(n===activeCat?' on':'')+'" data-c="'+esc(n)+'">'+esc(n)+'</button>'}).join('');
    var list=allItems().filter(function(x){return (activeCat==='All'||x.cat===activeCat)&&(!q||(x.it.name+' '+x.it.desc).toLowerCase().indexOf(q)>-1)});
    if(!list.length){box.innerHTML='<div class="empty">Nothing found. Try another search.</div>';return}
    box.innerHTML=list.map(function(x){
      var it=x.it,diet=it.diet?'<span class="diet '+it.diet+'" title="'+(it.diet==='veg'?'Vegetarian':'Non-vegetarian')+'"><i></i></span>':'';
      var btn=D.orderable?'<button class="btn sm" data-add="'+x.id+'">Add to cart</button>':'<a class="btn sm" href="#book" data-svc="'+esc(it.name)+'">Book now</a>';
      return '<article class="item reveal in"><div class="top"><h3>'+diet+esc(it.name)+'</h3><span class="price">'+money(it.price)+'</span></div><p>'+esc(it.desc)+'</p><div class="foot">'+(it.popular?'<span class="pop">Popular</span>':'<span></span>')+btn+'</div></article>';
    }).join('');
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest('.tab');if(t&&t.dataset.c){activeCat=t.dataset.c;renderMenu();return}
    var a=e.target.closest('[data-add]');if(a){addToCart(a.dataset.add);return}
    var s=e.target.closest('[data-svc]');if(s){var sel=$('#svc');if(sel){for(var i=0;i<sel.options.length;i++){if(sel.options[i].text.indexOf(s.dataset.svc)===0){sel.selectedIndex=i}}}}
  });
  var se=$('#search');if(se)se.addEventListener('input',function(){q=se.value.trim().toLowerCase();renderMenu()});

  // ---- cart
  function find(id){var r=null;allItems().forEach(function(x){if(x.id===id)r=x});return r}
  function addToCart(id){cart[id]=(cart[id]||0)+1;save('cart',cart);renderCart();toast('Added to cart')}
  function renderCart(){
    var count=0,total=0,html='';
    Object.keys(cart).forEach(function(id){var x=find(id);if(!x||cart[id]<1){delete cart[id];return}count+=cart[id];total+=cart[id]*x.it.price;
      html+='<div class="line"><div><b>'+esc(x.it.name)+'</b><small>'+money(x.it.price)+' each</small></div><div class="qty"><button data-q="-'+id+'" aria-label="Less">-</button><span>'+cart[id]+'</span><button data-q="+'+id+'" aria-label="More">+</button></div></div>'});
    var cc=$('#cc');if(cc)cc.textContent=count;
    var body=$('#cartBody');if(body)body.innerHTML=html||'<div class="empty">Your cart is empty.</div>';
    var tt=$('#cartTotal');if(tt)tt.textContent=money(total);
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-q]');if(!b)return;var s=b.dataset.q,id=s.slice(1);
    cart[id]=(cart[id]||0)+(s[0]==='+'?1:-1);if(cart[id]<1)delete cart[id];save('cart',cart);renderCart();
  });
  function drawer(on){$('#drawer').classList.toggle('open',on);$('#scrim').classList.toggle('on',on)}
  var cb=$('#cartBtn');if(cb)cb.addEventListener('click',function(){drawer(true)});
  $$('[data-close]').forEach(function(x){x.addEventListener('click',function(){drawer(false)})});
  var place=$('#placeOrder');
  if(place)place.addEventListener('click',function(){
    var ids=Object.keys(cart).filter(function(k){return cart[k]>0});
    if(!ids.length){toast('Please add items first');return}
    var name=$('#oName').value.trim(),phone=$('#oPhone').value.trim(),addr=$('#oAddr').value.trim();
    if(!name||phone.replace(/\D/g,'').length<10){toast('Enter your name and a valid phone number');return}
    var lines=[],total=0;ids.forEach(function(id){var x=find(id);if(x){total+=cart[id]*x.it.price;lines.push(cart[id]+' x '+x.it.name+' - '+money(cart[id]*x.it.price))}});
    var order={id:'ORD'+Date.now().toString().slice(-6),name:name,phone:phone,addr:addr,lines:lines,total:total,status:'New',at:new Date().toLocaleString()};
    var orders=load('orders',[]);orders.unshift(order);save('orders',orders);
    var msg='New order '+order.id+' from '+D.name+' website\n\n'+lines.join('\n')+'\n\nTotal: '+money(total)+'\nName: '+name+'\nPhone: '+phone+(addr?'\nAddress: '+addr:'');
    cart={};save('cart',cart);renderCart();drawer(false);toast('Order placed! '+order.id);
    var l=waLink(msg);if(l)window.open(l,'_blank');
  });

  // ---- booking
  var bf=$('#bookForm');
  if(bf)bf.addEventListener('submit',function(e){
    e.preventDefault();
    var f=new FormData(bf),r={id:'BK'+Date.now().toString().slice(-6),name:(f.get('name')||'').trim(),phone:(f.get('phone')||'').trim(),date:f.get('date')||'',time:f.get('time')||'',extra:f.get('extra')||'',svc:f.get('svc')||'',notes:(f.get('notes')||'').trim(),status:'New',at:new Date().toLocaleString()};
    if(!r.name||r.phone.replace(/\D/g,'').length<10||!r.date){toast('Please fill name, phone and date');return}
    var list=load('bookings',[]);list.unshift(r);save('bookings',list);
    var ok=$('#bookOk');ok.style.display='flex';ok.querySelector('span').textContent='Request received ('+r.id+'). We will confirm shortly.';bf.reset();
    var msg=D.bookLabel+' - '+D.name+'\n\nName: '+r.name+'\nPhone: '+r.phone+'\nDate: '+r.date+(r.time?' '+r.time:'')+(r.extra?'\n'+D.extraLabel+': '+r.extra:'')+(r.svc?'\nService: '+r.svc:'')+(r.notes?'\nNotes: '+r.notes:'');
    var l=waLink(msg);if(l)setTimeout(function(){window.open(l,'_blank')},500);
  });
  var cf=$('#contactForm');
  if(cf)cf.addEventListener('submit',function(e){e.preventDefault();var f=new FormData(cf);var msg='Message from '+D.name+' website\n\nName: '+f.get('name')+'\nPhone: '+f.get('phone')+'\n\n'+f.get('msg');var l=waLink(msg);toast('Message ready - opening WhatsApp');if(l)window.open(l,'_blank');cf.reset()});
  var d=$('#date');if(d){var t=new Date();d.min=t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2)}

  // ---- nav, slider, reveal
  var bg=$('#burger'),lk=$('#links');if(bg)bg.addEventListener('click',function(){lk.classList.toggle('open')});
  $$('#links a').forEach(function(a){a.addEventListener('click',function(){lk.classList.remove('open')})});
  var tr=$('#track'),dots=$('#dots'),n=tr?tr.children.length:0,cur=0;
  function go(i){cur=(i+n)%n;tr.style.transform='translateX(-'+cur*100+'%)';$$('button',dots).forEach(function(b,j){b.classList.toggle('on',j===cur)})}
  if(n){dots.innerHTML=Array(n+1).join('<button></button>');$$('button',dots).forEach(function(b,i){b.addEventListener('click',function(){go(i)})});go(0);setInterval(function(){go(cur+1)},5500)}
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});$$('.reveal').forEach(function(el){io.observe(el)})}else{$$('.reveal').forEach(function(el){el.classList.add('in')})}

  // ---- admin dashboard (demo, data stays in this browser)
  var admin=$('#admin');
  function adminOpen(){admin.classList.add('on');if(!sessionStorage.getItem('adm_'+D.id)){showLogin()}else{adminTabs('orders')}}
  function showLogin(){admin.innerHTML='<div class="login"><h3>Admin login</h3><p style="color:var(--muted);margin:0">Demo PIN: <b>'+D.pin+'</b></p><input id="pin" type="password" placeholder="Enter PIN"><button class="btn" id="pinGo">Login</button><button class="btn ghost sm" id="pinX">Close</button></div>';
    $('#pinGo').onclick=function(){if($('#pin').value===D.pin){sessionStorage.setItem('adm_'+D.id,'1');adminTabs('orders')}else toast('Wrong PIN')};
    $('#pinX').onclick=function(){admin.classList.remove('on');history.replaceState(null,'',location.pathname)}}
  function adminTabs(tab){
    var orders=load('orders',[]),books=load('bookings',[]);
    var h='<div class="bar"><h2 style="margin:0">'+esc(D.name)+' - Admin</h2><div style="display:flex;gap:10px"><button class="btn ghost sm" id="adOut">Logout</button><button class="btn sm" id="adX">Close</button></div></div><div class="tabs">';
    [['orders','Orders ('+orders.length+')'],['bookings',D.bookTab+' ('+books.length+')'],['menu','Menu & prices']].forEach(function(t){h+='<button class="tab'+(tab===t[0]?' on':'')+'" data-t="'+t[0]+'">'+t[1]+'</button>'});h+='</div>';
    if(tab==='orders'){h+='<table><tr><th>ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr>'+(orders.map(function(o,i){return '<tr><td>'+o.id+'<br><small>'+esc(o.at)+'</small></td><td>'+esc(o.name)+'<br>'+esc(o.phone)+'<br><small>'+esc(o.addr||'')+'</small></td><td>'+o.lines.map(esc).join('<br>')+'</td><td>'+money(o.total)+'</td><td><select data-o="'+i+'">'+['New','Preparing','Delivered','Cancelled'].map(function(s){return '<option'+(s===o.status?' selected':'')+'>'+s+'</option>'}).join('')+'</select></td></tr>'}).join('')||'<tr><td colspan="5">No orders yet.</td></tr>')+'</table>'}
    if(tab==='bookings'){h+='<table><tr><th>ID</th><th>Guest</th><th>When</th><th>Details</th><th>Status</th></tr>'+(books.map(function(b,i){return '<tr><td>'+b.id+'<br><small>'+esc(b.at)+'</small></td><td>'+esc(b.name)+'<br>'+esc(b.phone)+'</td><td>'+esc(b.date)+' '+esc(b.time)+'</td><td>'+esc([b.extra,b.svc,b.notes].filter(Boolean).join(' | '))+'</td><td><select data-b="'+i+'">'+['New','Confirmed','Completed','Cancelled'].map(function(s){return '<option'+(s===b.status?' selected':'')+'>'+s+'</option>'}).join('')+'</select></td></tr>'}).join('')||'<tr><td colspan="5">No requests yet.</td></tr>')+'</table>'}
    if(tab==='menu'){h+='<table><tr><th>Category</th><th>Name</th><th>Price</th><th></th></tr>';cats.forEach(function(c,ci){c.items.forEach(function(it,ii){h+='<tr><td>'+esc(c.name)+'</td><td>'+esc(it.name)+'</td><td><input type="number" value="'+it.price+'" data-p="'+ci+'_'+ii+'"></td><td><button class="btn ghost mini" data-del="'+ci+'_'+ii+'">Delete</button></td></tr>'})});h+='</table><h3 style="margin-top:24px">Add new item</h3><div style="display:flex;gap:10px;flex-wrap:wrap"><select id="nc">'+cats.map(function(c,i){return '<option value="'+i+'">'+esc(c.name)+'</option>'}).join('')+'</select><input id="nn" placeholder="Name" style="min-width:160px"><input id="nd" placeholder="Short description" style="min-width:200px"><input id="np" type="number" placeholder="Price"><button class="btn sm" id="na">Add</button></div>'}
    admin.innerHTML=h;
    $('#adX').onclick=function(){admin.classList.remove('on');history.replaceState(null,'',location.pathname)};
    $('#adOut').onclick=function(){sessionStorage.removeItem('adm_'+D.id);showLogin()};
    $$('.tab',admin).forEach(function(b){b.onclick=function(){adminTabs(b.dataset.t)}});
    $$('[data-o]',admin).forEach(function(s){s.onchange=function(){orders[s.dataset.o].status=s.value;save('orders',orders);toast('Updated')}});
    $$('[data-b]',admin).forEach(function(s){s.onchange=function(){books[s.dataset.b].status=s.value;save('bookings',books);toast('Updated')}});
    $$('[data-p]',admin).forEach(function(i){i.onchange=function(){var p=i.dataset.p.split('_');cats[p[0]].items[p[1]].price=Number(i.value)||0;save('menu',cats);renderMenu();toast('Price updated')}});
    $$('[data-del]',admin).forEach(function(b){b.onclick=function(){var p=b.dataset.del.split('_');cats[p[0]].items.splice(p[1],1);save('menu',cats);renderMenu();adminTabs('menu')}});
    var na=$('#na');if(na)na.onclick=function(){var nm=$('#nn').value.trim(),pr=Number($('#np').value);if(!nm||!pr){toast('Enter name and price');return}cats[$('#nc').value].items.push({name:nm,desc:$('#nd').value.trim()||'New item',price:pr,diet:'',popular:false});save('menu',cats);renderMenu();adminTabs('menu')};
  }
  if(admin){window.addEventListener('hashchange',function(){if(location.hash==='#admin')adminOpen()});if(location.hash==='#admin')adminOpen()}

  renderMenu();renderCart();
})();
`;

// ---------------------------------------------------------------- renderer
export function renderSite(content, themeKey, siteId) {
  const T = THEMES[themeKey] || THEMES.ocean;
  const c = content;
  const name = esc(c.name);
  const initial = esc((c.name || "B").trim().charAt(0).toUpperCase());
  const hasPhoto = c.photos.length > 0;

  const bookCfg = {
    table: { label: "Reserve a Table", cta: "Reserve a table", extraLabel: "Guests", extra: `<div><label for="extra">Number of guests</label><select id="extra" name="extra">${[1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20].map((n) => `<option>${n}</option>`).join("")}</select></div>`, title: "Book your table", text: "Reserve your table in seconds. We will confirm by phone or WhatsApp.", tab: "Reservations" },
    cake: { label: "Custom Cake Order", cta: "Order a custom cake", extraLabel: "Weight", extra: `<div><label for="extra">Cake weight</label><select id="extra" name="extra">${["500 g", "1 kg", "1.5 kg", "2 kg", "3 kg"].map((n) => `<option>${n}</option>`).join("")}</select></div>`, title: "Order a custom cake", text: "Tell us the date, weight and design idea. We will share the final price.", tab: "Cake orders" },
    trial: { label: "Free Trial", cta: "Book a free trial", extraLabel: "Goal", extra: `<div><label for="extra">Your goal</label><select id="extra" name="extra">${["Weight loss", "Muscle gain", "General fitness", "Flexibility / Yoga"].map((n) => `<option>${n}</option>`).join("")}</select></div>`, title: "Book your free trial", text: "Visit us for a free session. Pick a day and time that works for you.", tab: "Trial bookings" },
    appointment: { label: "Book Appointment", cta: "Book an appointment", extraLabel: "", extra: "", title: "Book an appointment", text: "Choose a service and a convenient time. We will confirm your slot.", tab: "Appointments" },
    demo: { label: "Free Demo Class", cta: "Book a free demo class", extraLabel: "Class", extra: `<div><label for="extra">Class / grade</label><select id="extra" name="extra">${["6-8", "9-10", "11-12 Science", "11-12 Commerce", "Competitive exams", "Spoken English"].map((n) => `<option>${n}</option>`).join("")}</select></div>`, title: "Book a free demo class", text: "Experience our teaching before you enrol. No commitment.", tab: "Demo requests" },
    callback: { label: "Request a Callback", cta: "Request a callback", extraLabel: "", extra: "", title: "Request a callback", text: "Share your number and we will call you back with the best offer.", tab: "Callbacks" }
  }[c.booking] || { label: "Book", cta: "Book now", extraLabel: "", extra: "", title: "Book now", text: "", tab: "Requests" };

  const svcOptions = c.categories.flatMap((cat) => cat.items.map((it) => it.name)).slice(0, 40);
  const svcSelect = !c.orderable || c.booking === "callback"
    ? `<div><label for="svc">Service / interest</label><select id="svc" name="svc"><option value="">Select (optional)</option>${svcOptions.map((s) => `<option>${esc(s)}</option>`).join("")}</select></div>`
    : "";

  const heroWords = String(c.heroTitle).split(" ");
  const heroHtml = heroWords.length > 2
    ? `${esc(heroWords.slice(0, -1).join(" "))} <em>${esc(heroWords.slice(-1)[0])}</em>`
    : esc(c.heroTitle);

  const mapQuery = encodeURIComponent([c.name, c.address || c.city].filter(Boolean).join(", "));
  const showMap = !!(c.address || c.city);

  const demoNote = c.demo ? `<p class="demo-note">Demo website: prices, reviews and sample contact details are for demonstration only.</p>` : "";

  const data = {
    id: String(siteId || "site"),
    name: c.name,
    currency: "₹",
    categories: c.categories,
    orderable: !!c.orderable,
    whatsapp: c.whatsapp || "",
    bookLabel: bookCfg.label,
    extraLabel: bookCfg.extraLabel,
    bookTab: bookCfg.tab,
    pin: "1234"
  };

  const links = [
    ["#about", "About"],
    ["#menu", c.offerLabel.replace(/^Our /, "")],
    c.photos.length ? ["#gallery", "Gallery"] : null,
    ["#reviews", "Reviews"],
    ["#contact", "Contact"]
  ].filter(Boolean);

  const stars = (n) => `<span class="stars" aria-label="${n} out of 5">${Array.from({ length: 5 }, (_, i) => (i < n ? ICONS.star : ICONS.star.replace('fill="currentColor"', 'fill="currentColor" opacity=".25"'))).join("")}</span>`;

  const topbar = c.hours ? `<div class="topbar">Open ${esc(c.hours)}${c.phone ? ` &nbsp;•&nbsp; Call ${esc(c.phone)}` : ""}</div>` : "";

  const galleryHtml = hasPhoto
    ? `<section id="gallery" class="gallery"><div class="container"><div class="sec-head reveal"><span class="eyebrow">Gallery</span><h2>A glimpse of ${name}</h2><div class="orn"><i></i></div></div><div class="grid">${c.photos.map((p, i) => `<img class="reveal" loading="lazy" src="${esc(p)}" alt="${name} photo ${i + 1}" onerror="this.style.display='none'">`).join("")}</div></div></section>`
    : "";

  const whyHtml = !hasPhoto
    ? `<section class="why"><div class="container"><div class="sec-head reveal"><span class="eyebrow">Why choose us</span><h2>The ${name} difference</h2><div class="orn"><i></i></div></div><div class="grid">${c.highlights.map((h, i) => `<div class="card reveal"><div class="ic">${HIGHLIGHT_ICONS[i % 3]}</div><h3>${esc(h[0] || h.t)}</h3><p>${esc(h[1] || h.d)}</p></div>`).join("")}</div></div></section>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}${c.city ? " | " + esc(c.city) : ""}</title>
<meta name="description" content="${esc(c.heroSub).slice(0, 150)}">
<meta name="theme-color" content="${T.bg}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Oswald:wght@500;600&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet">
<style>
:root{--bg:${T.bg};--bg2:${T.bg2};--surface:${T.surface};--text:${T.text};--muted:${T.muted};--accent:${T.accent};--accent2:${T.accent2};--on-accent:${T.onAccent};--border:${T.border};--heading:${T.heading};--body:${T.body}}
${CSS}
</style>
</head>
<body>
${topbar}
<header class="nav"><div class="container">
  <a class="logo" href="#top"><b>${initial}</b><span>${name}</span></a>
  <nav class="links" id="links" aria-label="Main">${links.map((l) => `<a href="${l[0]}">${esc(l[1])}</a>`).join("")}</nav>
  <div class="nav-actions">
    ${c.orderable ? `<button class="cart-btn" id="cartBtn" aria-label="Open cart">${ICONS.cart}<span id="cc">0</span></button>` : ""}
    <a class="btn sm hide-m" href="#book">${esc(bookCfg.cta)}</a>
    <button class="burger" id="burger" aria-label="Menu">${ICONS.menu}</button>
  </div>
</div></header>

<main id="top">
<section class="hero${hasPhoto ? " has-photo" : ""}">
  ${hasPhoto ? `<div class="bg photo" style="background-image:url('${esc(c.photos[0])}')"></div>` : `<div class="bg"></div><div class="ring"></div>`}
  <div class="container">
    <span class="eyebrow">${esc(c.eyebrow)}</span>
    <h1>${heroHtml}</h1>
    <p class="lead">${esc(c.heroSub)}</p>
    <div class="cta">
      <a class="btn" href="#menu">${c.orderable ? "Explore the menu" : "View services"}</a>
      <a class="btn ghost" href="#book">${esc(bookCfg.cta)}</a>
    </div>
    <div class="badges">
      ${c.city ? `<div>${ICONS.pin}<span>${esc(c.city)}</span></div>` : ""}
      ${c.hours ? `<div>${ICONS.clock}<span>${esc(c.hours)}</span></div>` : ""}
      ${c.rating ? `<div>${ICONS.star}<span>${esc(c.rating)} / 5 rating</span></div>` : ""}
    </div>
  </div>
</section>

<div class="stats"><div class="container grid">${c.stats.map((s) => `<div class="reveal"><b>${esc(s[0] || s.n)}</b><span>${esc(s[1] || s.l)}</span></div>`).join("")}</div></div>

<section id="about" class="about"><div class="container wrap">
  <div class="reveal">
    <span class="eyebrow">About us</span>
    <h2>${esc(c.name)}: crafted with care</h2>
    <p>${esc(c.about)}</p>
    <div class="hl">${c.highlights.map((h, i) => `<div><div class="ic">${HIGHLIGHT_ICONS[i % 3]}</div><div><h4>${esc(h[0] || h.t)}</h4><p>${esc(h[1] || h.d)}</p></div></div>`).join("")}</div>
  </div>
  <div class="art reveal">${hasPhoto && c.photos[1] ? `<img src="${esc(c.photos[1])}" alt="${name}" loading="lazy" onerror="this.style.display='none'">` : `<span class="mono">${initial}</span>`}</div>
</div></section>

<section id="menu" class="menu"><div class="container">
  <div class="sec-head reveal"><span class="eyebrow">${esc(c.offerLabel)}</span><h2>${c.orderable ? "Choose, add and order online" : "Services & transparent pricing"}</h2><p>${c.orderable ? "Tap Add to cart, then send your order to us on WhatsApp." : "Clear prices, no hidden charges. Pick a service and book a slot."}</p><div class="orn"><i></i></div></div>
  <div class="tools"><div class="tabs" id="tabs"></div><input id="search" class="search" type="search" placeholder="Search ${esc(c.offerNoun)}..." aria-label="Search"></div>
  <div class="items" id="items"><noscript>Please enable JavaScript to view the menu.</noscript></div>
</div></section>

<section class="offer"><div class="container"><div class="box reveal"><h2>${c.orderable ? "Order directly. Skip the wait." : "Your first visit deserves a great start."}</h2><p>${c.orderable ? "Ordering through this website or WhatsApp is quick, simple and secure." : "Book online and we will reserve the best slot for you."}</p><a class="btn" href="#book">${esc(bookCfg.cta)}</a></div></div></section>

${galleryHtml}
${whyHtml}

<section id="book" class="book"><div class="container wrap">
  <div class="reveal"><span class="eyebrow">${esc(bookCfg.label)}</span><h2>${esc(bookCfg.title)}</h2><p>${esc(bookCfg.text)}</p>
    <div class="info" style="margin-top:22px">
      ${c.phone ? `<div class="r"><div class="ic">${ICONS.phone}</div><div><h4>Call us</h4><a href="tel:${esc(c.phone.replace(/[^\d+]/g, ""))}">${esc(c.phone)}</a></div></div>` : ""}
      ${c.hours ? `<div class="r"><div class="ic">${ICONS.clock}</div><div><h4>Opening hours</h4><p>${esc(c.hours)}</p></div></div>` : ""}
    </div>
  </div>
  <form class="card reveal" id="bookForm" novalidate>
    <div class="row2"><div><label for="bn">Your name</label><input id="bn" name="name" required placeholder="Full name"></div><div><label for="bp">Phone</label><input id="bp" name="phone" type="tel" required placeholder="10-digit mobile"></div></div>
    <div class="row2"><div><label for="date">Date</label><input id="date" name="date" type="date" required></div><div><label for="time">Time</label><input id="time" name="time" type="time"></div></div>
    ${bookCfg.extra}
    ${svcSelect}
    <div><label for="notes">Notes (optional)</label><textarea id="notes" name="notes" placeholder="Anything we should know?"></textarea></div>
    <button class="btn" type="submit">${esc(bookCfg.cta)}</button>
    <div class="ok" id="bookOk">${ICONS.check}<span></span></div>
  </form>
</div></section>

<section id="reviews" class="reviews"><div class="container">
  <div class="sec-head reveal"><span class="eyebrow">Testimonials</span><h2>What our customers say</h2><div class="orn"><i></i></div></div>
  <div class="slider reveal"><div class="track" id="track">${c.testimonials.map((t) => `<div class="slide"><div class="rev">${stars(t[2] || t.rating || 5)}<p>“${esc(t[1] || t.text)}”</p><b>— ${esc(t[0] || t.name)}</b></div></div>`).join("")}</div><div class="dots" id="dots"></div></div>
</div></section>

<section class="faq"><div class="container">
  <div class="sec-head reveal"><span class="eyebrow">FAQ</span><h2>Frequently asked questions</h2><div class="orn"><i></i></div></div>
  <div class="list">${c.faqs.map((f) => `<details class="reveal"><summary>${esc(f[0] || f.q)}</summary><p>${esc(f[1] || f.a)}</p></details>`).join("")}</div>
</div></section>

<section id="contact" class="contact"><div class="container">
  <div class="sec-head reveal"><span class="eyebrow">Contact</span><h2>Visit or get in touch</h2><div class="orn"><i></i></div></div>
  <div class="wrap">
    <div class="reveal">
      <div class="info">
        ${c.address ? `<div class="r"><div class="ic">${ICONS.pin}</div><div><h4>Address</h4><p>${esc(c.address)}</p></div></div>` : ""}
        ${c.phone ? `<div class="r"><div class="ic">${ICONS.phone}</div><div><h4>Phone</h4><a href="tel:${esc(c.phone.replace(/[^\d+]/g, ""))}">${esc(c.phone)}</a></div></div>` : ""}
        ${c.hours ? `<div class="r"><div class="ic">${ICONS.clock}</div><div><h4>Hours</h4><p>${esc(c.hours)}</p></div></div>` : ""}
        ${c.whatsapp ? `<div class="r"><div class="ic">${ICONS.wa}</div><div><h4>WhatsApp</h4><a href="https://wa.me/${esc(c.whatsapp)}" target="_blank" rel="noopener">Chat with us</a></div></div>` : ""}
      </div>
      <form class="card" id="contactForm" style="margin-top:22px" novalidate>
        <div class="row2"><div><label for="cn">Name</label><input id="cn" name="name" required></div><div><label for="cp">Phone</label><input id="cp" name="phone" type="tel" required></div></div>
        <div><label for="cm">Message</label><textarea id="cm" name="msg" required></textarea></div>
        <button class="btn" type="submit">Send on WhatsApp</button>
      </form>
    </div>
    ${showMap ? `<div class="map reveal"><iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${mapQuery}&output=embed"></iframe></div>` : ""}
  </div>
</div></section>
</main>

<footer><div class="container">
  <a class="logo" href="#top"><b>${initial}</b><span>${name}</span></a>
  <nav class="links">${links.map((l) => `<a href="${l[0]}">${esc(l[1])}</a>`).join("")}${c.admin ? `<a href="#admin">Admin</a>` : ""}</nav>
  <div>© ${new Date().getFullYear()} ${name}. All rights reserved.</div>
  ${demoNote}
</div></footer>

${c.whatsapp ? `<a class="wa-float" href="https://wa.me/${esc(c.whatsapp)}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${ICONS.wa}</a>` : ""}

${c.orderable ? `<div class="scrim" id="scrim" data-close></div>
<aside class="drawer" id="drawer" aria-label="Cart"><header><h3>Your order</h3><button class="x" data-close aria-label="Close">×</button></header>
<div class="body" id="cartBody"></div>
<div class="foot"><div class="total"><span>Total</span><span id="cartTotal">₹0</span></div>
<input id="oName" placeholder="Your name" autocomplete="name"><input id="oPhone" placeholder="Phone number" type="tel" autocomplete="tel"><input id="oAddr" placeholder="Delivery address (optional)" autocomplete="street-address">
<button class="btn" id="placeOrder">Place order on WhatsApp</button></div></aside>` : ""}

<div class="toast" id="toast" role="status"></div>
${c.admin ? `<div id="admin"></div>` : ""}

<script type="application/json" id="site-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script>${CLIENT_JS}</script>
</body>
</html>`;

  return html;
}
