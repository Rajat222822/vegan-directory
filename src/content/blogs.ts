/**
 * Blog posts. Written in our own words from public research.
 *
 * OWNER REVIEW NEEDED before these are promoted or indexed:
 * open every source listed at the bottom of each post and confirm the wording and numbers match.
 * (They were written from known publications but could not be opened from the build machine.)
 *
 * Rules: every number has a source. No health promises. No blame.
 */

export type BlogSource = { id: string; label: string; url: string };

export const blogSources: Record<string, BlogSource> = {
  fao2013: {
    id: "fao2013",
    label: "FAO (2013). Tackling climate change through livestock.",
    url: "https://www.fao.org/3/i3437e/i3437e.pdf",
  },
  poore2018: {
    id: "poore2018",
    label: "Poore & Nemecek (2018). Reducing food's environmental impacts through producers and consumers. Science.",
    url: "https://doi.org/10.1126/science.aaq0216",
  },
  owidFood: {
    id: "owidFood",
    label: "Our World in Data. Environmental impacts of food production.",
    url: "https://ourworldindata.org/environmental-impacts-of-food",
  },
  owidMeat: {
    id: "owidMeat",
    label: "Our World in Data. Meat and dairy production.",
    url: "https://ourworldindata.org/meat-production",
  },
  springmann2016: {
    id: "springmann2016",
    label: "Springmann et al. (2016). Analysis and valuation of the health and climate change cobenefits of dietary change. PNAS.",
    url: "https://doi.org/10.1073/pnas.1523119113",
  },
  and2016: {
    id: "and2016",
    label: "Melina, Craig & Levin (2016). Position of the Academy of Nutrition and Dietetics: Vegetarian diets. Journal of the Academy of Nutrition and Dietetics.",
    url: "https://doi.org/10.1016/j.jand.2016.09.025",
  },
  iarc2015: {
    id: "iarc2015",
    label: "Bouvard et al. (2015). Carcinogenicity of consumption of red and processed meat. The Lancet Oncology (IARC / WHO).",
    url: "https://doi.org/10.1016/S1470-2045(15)00444-1",
  },
  water2012: {
    id: "water2012",
    label: "Mekonnen & Hoekstra (2012). A global assessment of the water footprint of farm animal products. Ecosystems.",
    url: "https://doi.org/10.1007/s10021-011-9517-8",
  },
  whoAmr: {
    id: "whoAmr",
    label: "World Health Organization. Antimicrobial resistance (fact sheet).",
    url: "https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance",
  },
  dairy: {
    id: "dairy",
    label: "Wikipedia. Dairy cattle.",
    url: "https://en.wikipedia.org/wiki/Dairy_cattle",
  },
  leather: {
    id: "leather",
    label: "Wikipedia. Leather.",
    url: "https://en.wikipedia.org/wiki/Leather",
  },
};

export type BlogBlock =
  | { t: "p"; text: string }
  | { t: "h2"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "stats"; items: { value: string; label: string }[] }
  | { t: "callout"; title?: string; text: string };

export type Motif = "leaf" | "globe" | "heart" | "paw" | "bowl" | "hanger";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  /** ISO date */
  date: string;
  readMins: number;
  /** Cover colours (see BlogCover) and picture. */
  tone: "leaf" | "sky" | "rose" | "amber" | "lime" | "stone";
  motif: Motif;
  /** Big number shown on the cover. */
  coverStat?: { value: string; label: string };
  blocks: BlogBlock[];
  sourceIds: string[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "why-go-vegan-six-reasons",
    title: "Why go vegan? Six reasons that hold up",
    excerpt: "People arrive at veganism for different reasons: animals, the climate, health, or just curiosity. Here are six that stand on solid ground.",
    category: "Start here",
    date: "2026-12-08",
    readMins: 5,
    tone: "leaf",
    motif: "leaf",
    coverStat: { value: "6", label: "reasons, one plate" },
    blocks: [
      {
        t: "p",
        text: "Nobody needs to agree with every reason on this list. Most people start with one that matters to them and find the others follow. Here are six, with the evidence behind each.",
      },
      { t: "h2", text: "1. Milk and leather have a story" },
      {
        t: "p",
        text: "A dairy cow gives milk only after she has had a calf, so dairy depends on a steady cycle of pregnancies and calves. Leather is largely a by-product of the meat and dairy industries. Choosing plant-based food and materials means stepping out of that cycle.",
      },
      { t: "h2", text: "2. It is one of the biggest things you can do for the climate" },
      {
        t: "p",
        text: "The UN's Food and Agriculture Organization estimated that livestock account for about 14.5% of human-caused greenhouse gas emissions. A large study of food systems found that moving away from animal products could cut food's emissions by about half. Our climate post goes through the numbers.",
      },
      { t: "h2", text: "3. It frees up land" },
      {
        t: "p",
        text: "Meat, dairy, eggs and farmed fish use most of the world's farmland but supply a minority of the calories we eat. Growing plants for people directly is a far more efficient use of the same ground.",
      },
      { t: "h2", text: "4. It can be a healthy way to eat" },
      {
        t: "p",
        text: "The Academy of Nutrition and Dietetics says well-planned vegetarian and vegan diets can be healthy and nutritionally adequate at every stage of life. The words that matter are well-planned: you will need a vitamin B12 supplement and some attention to a few other nutrients.",
      },
      { t: "h2", text: "5. Everyday Indian food already helps" },
      {
        t: "p",
        text: "Dal, rajma, chana, sabzi, idli-sambar, poha and upma are already plant-based. You are not starting from zero; for most of us the real change is ghee, curd, paneer and butter.",
      },
      { t: "h2", text: "6. Your wardrobe and bathroom count too" },
      {
        t: "p",
        text: "Bags, shoes, wallets and beauty products can be made without animal materials. That is the reason this directory exists: to make it easy to find them from Indian brands.",
      },
      {
        t: "callout",
        title: "A spectrum, not a test",
        text: "You do not have to switch overnight. Swapping one product, one meal or one habit at a time still counts, and each swap is easier than the last.",
      },
    ],
    sourceIds: ["fao2013", "poore2018", "and2016", "dairy", "leather"],
  },
  {
    slug: "vegan-diet-and-health",
    title: "A vegan diet and your health: what the evidence says",
    excerpt: "What dietitians say, what to watch out for, and why a vitamin B12 supplement is not optional.",
    category: "Health",
    date: "2026-12-08",
    readMins: 6,
    tone: "rose",
    motif: "heart",
    coverStat: { value: "B12", label: "the one to supplement" },
    blocks: [
      {
        t: "p",
        text: "Health is where veganism attracts the loudest opinions, so let us stay close to what large reviews actually say.",
      },
      { t: "h2", text: "What dietitians say" },
      {
        t: "p",
        text: "The Academy of Nutrition and Dietetics, a large professional body of dietitians, concluded that appropriately planned vegetarian diets, including vegan diets, are healthful, nutritionally adequate and may provide health benefits in preventing and treating certain diseases. They also say these diets are suitable for all stages of life, including pregnancy and childhood, when well planned.",
      },
      {
        t: "p",
        text: "Studies often find that people who eat vegetarian and vegan diets have lower rates of heart disease, type 2 diabetes and high blood pressure. These are associations seen across groups of people, not a promise for any one person, and what you eat in place of meat matters. Chips and sweets are vegan too.",
      },
      { t: "h2", text: "What the WHO has said about meat" },
      {
        t: "p",
        text: "In 2015, the World Health Organization's cancer agency (IARC) classified processed meat as carcinogenic to humans, and red meat as probably carcinogenic. That does not mean all meat is equally risky, but it is one reason many people choose to cut back.",
      },
      {
        t: "stats",
        items: [
          { value: "Group 1", label: "IARC classification of processed meat (2015)" },
          { value: "Group 2A", label: "IARC classification of red meat (2015)" },
        ],
      },
      { t: "h2", text: "What to plan for" },
      {
        t: "ul",
        items: [
          "**Vitamin B12:** needed for nerves and blood, and not reliably found in plant foods. Take a supplement or use fortified foods.",
          "**Iron and zinc:** found in dal, chana, rajma, soya, seeds and leafy greens. Pairing them with vitamin C (lemon, amla) helps iron absorption.",
          "**Calcium:** ragi, sesame, tofu set with calcium and fortified plant milks are good sources.",
          "**Iodine:** use iodised salt.",
          "**Vitamin D and omega-3:** ask a doctor about testing and about algae-based omega-3 if you want it.",
        ],
      },
      { t: "h2", text: "Protein is easier than you think" },
      {
        t: "p",
        text: "Dal, chana, rajma, soya chunks, tofu, tempeh, peanuts and whole grains can add up to plenty of protein across a day. Variety is the whole trick.",
      },
      {
        t: "callout",
        title: "Talk to a professional",
        text: "If you are pregnant, feeding a child, elderly or living with a health condition, speak to a doctor or dietitian before making big changes. This post is general information, not medical advice.",
      },
    ],
    sourceIds: ["and2016", "iarc2015"],
  },
  {
    slug: "vegan-and-the-climate",
    title: "Vegan and the climate: the numbers, plainly",
    excerpt: "Food causes about a quarter of the world's emissions. Here is how much of that comes from animal products, and what changes if we eat more plants.",
    category: "Planet",
    date: "2026-12-08",
    readMins: 6,
    tone: "sky",
    motif: "globe",
    coverStat: { value: "49%", label: "lower food emissions, in one study" },
    blocks: [
      {
        t: "p",
        text: "Climate talk often focuses on cars and power stations. Food matters just as much, and the numbers are surprisingly stark.",
      },
      {
        t: "stats",
        items: [
          { value: "26%", label: "of global greenhouse gas emissions come from food" },
          { value: "14.5%", label: "of human-caused emissions come from livestock (FAO)" },
          { value: "49%", label: "possible cut in food's emissions if we shifted away from animal products" },
        ],
      },
      { t: "h2", text: "A lot of land for a little food" },
      {
        t: "p",
        text: "A landmark study by Joseph Poore and Thomas Nemecek, published in Science in 2018, pulled together data from about 38,000 farms in 119 countries. It found that meat, dairy, eggs and farmed fish provide roughly 18% of the world's calories and 37% of its protein, but use about 83% of farmland and cause more than half of food's emissions.",
      },
      {
        t: "p",
        text: "The same study estimated that a global shift to diets without animal products could reduce food's land use by around three quarters and its greenhouse gas emissions by about half.",
      },
      { t: "h2", text: "Why is it so large?" },
      {
        t: "ul",
        items: [
          "Animals eat far more food than they give back, so growing feed takes land and energy.",
          "Cattle and sheep produce methane, a potent greenhouse gas, as they digest.",
          "Clearing forests for pasture and feed crops releases stored carbon and removes carbon sinks.",
          "Manure and fertiliser release nitrous oxide, another strong greenhouse gas.",
        ],
      },
      { t: "h2", text: "Water counts too" },
      {
        t: "p",
        text: "Research on water footprints has estimated that producing a kilogram of beef takes about 15,000 litres of water, many times the amount needed for a kilogram of pulses or cereals. Exact figures vary a lot by where and how food is produced.",
      },
      { t: "h2", text: "What this does and does not mean" },
      {
        t: "p",
        text: "These are averages. A carefully run farm can be far better than the average, and a plant food flown across the world is not automatically green. But across the board, plant foods tend to use less land, water and energy per meal. Even partial swaps add up, and you can start with the meals that are easiest for you.",
      },
      {
        t: "callout",
        text: "Switching one meal a day from animal products to plants is a real change, and it is a good place to start.",
      },
    ],
    sourceIds: ["fao2013", "poore2018", "owidFood", "water2012"],
  },
  {
    slug: "lives-saved-animals-and-people",
    title: "How many lives? Animals, people and the cost of a meal",
    excerpt: "Tens of billions of animals and the health of millions of people are connected to what we choose to eat. A careful look at the numbers.",
    category: "Lives",
    date: "2026-12-08",
    readMins: 5,
    tone: "amber",
    motif: "paw",
    coverStat: { value: "80B+", label: "land animals a year, worldwide" },
    blocks: [
      {
        t: "p",
        text: "\"How many lives could this save?\" is a fair question, and the honest answer has two parts: animals and people.",
      },
      { t: "h2", text: "Animals" },
      {
        t: "p",
        text: "According to UN Food and Agriculture Organization data, more than 80 billion land animals are slaughtered for food worldwide each year, most of them chickens. That does not count fish, which are usually measured by weight and number in the trillions by some estimates.",
      },
      {
        t: "stats",
        items: [
          { value: "80B+", label: "land animals slaughtered for food each year (FAO data)" },
        ],
      },
      { t: "h2", text: "The calf behind the glass of milk" },
      {
        t: "p",
        text: "Dairy is often seen as harmless because no animal is killed to get milk. But a cow only produces milk after giving birth, so a dairy herd means a constant cycle of calves. Female calves can join the herd; male calves have little use in the dairy system. Leather, in turn, comes mostly from animals raised for meat and dairy.",
      },
      { t: "h2", text: "People" },
      {
        t: "p",
        text: "A widely cited 2016 modelling study from the University of Oxford, published in PNAS, estimated that a global shift towards plant-based diets could prevent around 6 to 10 percent of deaths by 2050, mostly from heart disease, stroke, cancer and type 2 diabetes. It also found large drops in food-related emissions.",
      },
      {
        t: "p",
        text: "These are model estimates, not guarantees, and they depend on assumptions about how diets would change. But the direction is consistent across studies.",
      },
      { t: "h2", text: "Medicines and farms" },
      {
        t: "p",
        text: "The World Health Organization has warned that overusing antibiotics in farm animals contributes to drug-resistant infections, which are a growing global health threat. Eating fewer animal products does not solve this alone, but it reduces demand for animals raised this way.",
      },
      {
        t: "callout",
        title: "Not about blame",
        text: "Most of us grew up eating this way and were never shown the other side. The point of the numbers is to make the choice visible, not to make anyone feel judged.",
      },
    ],
    sourceIds: ["owidMeat", "dairy", "leather", "springmann2016", "whoAmr"],
  },
  {
    slug: "going-vegan-in-an-indian-kitchen",
    title: "Going vegan in an Indian kitchen: a simple first week",
    excerpt: "You already eat plenty of vegan food. Here is how to spot the dairy hiding in the rest, and a gentle plan for the first seven days.",
    category: "Getting started",
    date: "2026-12-08",
    readMins: 6,
    tone: "lime",
    motif: "bowl",
    coverStat: { value: "7", label: "days to a vegan week" },
    blocks: [
      {
        t: "p",
        text: "Indian cooking is one of the easiest places in the world to eat vegan. A lot of what we cook every day is already plant-based. The skill is learning where the dairy hides.",
      },
      { t: "h2", text: "Already vegan (check the fat you cook with)" },
      {
        t: "ul",
        items: [
          "Dal, rajma, chole and chana masala, when made with oil instead of ghee or butter",
          "Idli, sambar, rasam, dosa and uttapam, and coconut or peanut chutney",
          "Poha, upma, khichdi, vegetable pulao and jeera rice",
          "Aloo gobi, bhindi, baingan bharta and most seasonal sabzi",
          "Roti, bhakri and thepla made without ghee or curd",
          "Peanuts, roasted chana, fruit chaat, murmura and makhana",
        ],
      },
      { t: "h2", text: "Where dairy hides" },
      {
        t: "ul",
        items: [
          "Ghee on rotis, parathas, dal tadka and in sweets",
          "Curd and raita, and curd in marinades, kadhi and some breads (naan, kulcha)",
          "Paneer, cream and butter in restaurant gravies",
          "Milk powder or whey in biscuits, namkeen, chocolate and packaged mixes",
          "Tea and coffee: use soy, oat, almond or coconut milk instead",
        ],
      },
      {
        t: "callout",
        title: "A green dot does not mean vegan",
        text: "The green dot on Indian packaged food means vegetarian, which allows dairy. Read the ingredient list for milk, ghee, butter, curd, cream, whey, casein and honey.",
      },
      { t: "h2", text: "A gentle first week" },
      {
        t: "ul",
        items: [
          "**Day 1–2:** Keep your usual meals. Swap the milk in your tea and cook with oil instead of ghee.",
          "**Day 3:** Try a vegan breakfast: poha or idli-sambar.",
          "**Day 4:** Make a big pot of dal or rajma and eat it with rice and salad.",
          "**Day 5:** Try tofu or soya chunks in a familiar masala.",
          "**Day 6:** Try a vegan sweet, such as coconut ladoo or fruit with jaggery.",
          "**Day 7:** Eat out. Ask for no ghee, butter, curd or cream, and order something you already know is plant-based.",
        ],
      },
      { t: "h2", text: "Do not forget B12" },
      {
        t: "p",
        text: "Start a vitamin B12 supplement from day one. It is the one nutrient that plant foods cannot reliably provide. For everything else, a normal Indian plate of dal, grains, vegetables, nuts and seeds is a strong foundation.",
      },
      {
        t: "callout",
        text: "If you slip and have a paneer dinner, you have not failed. Come back to the next meal.",
      },
    ],
    sourceIds: ["and2016"],
  },
  {
    slug: "vegan-fashion-and-beauty",
    title: "Vegan beyond your plate: fashion and beauty",
    excerpt: "Leather, wool, silk and even some lipsticks come from animals. Here is what to look for, and what vegan does and does not guarantee.",
    category: "Fashion & beauty",
    date: "2026-12-08",
    readMins: 5,
    tone: "stone",
    motif: "hanger",
    coverStat: { value: "0", label: "animal materials" },
    blocks: [
      {
        t: "p",
        text: "Once you start reading ingredient lists, it is natural to start reading labels on bags, shoes and moisturisers too.",
      },
      { t: "h2", text: "Where animals hide in fashion" },
      {
        t: "ul",
        items: [
          "**Leather:** from cattle, buffalo, goat and other hides, mostly produced alongside meat and dairy.",
          "**Wool, cashmere and mohair:** shorn from sheep and goats.",
          "**Silk:** traditional silk is made by boiling the cocoons with the silkworms inside. Some \"peace silk\" and plant-based alternatives exist.",
          "**Down and feathers:** found in jackets and quilts.",
          "**Glues and dyes:** some use animal-derived ingredients.",
        ],
      },
      { t: "h2", text: "Where animals hide in beauty" },
      {
        t: "ul",
        items: [
          "**Beeswax and honey** in balms, lipsticks and cream",
          "**Carmine** (also called cochineal or E120), a red colour made from crushed insects",
          "**Lanolin** from sheep wool, common in lip care",
          "**Shellac**, a resin from lac insects, used in nail polish and some hair products",
          "**Gelatin and collagen** from animal bones and skin",
        ],
      },
      { t: "h2", text: "What to use instead" },
      {
        t: "p",
        text: "Cork, cotton canvas, organic cotton, hemp, linen, recycled fabrics, and newer materials such as plant-based leathers made from pineapple leaf, apple or cactus can all replace animal materials. Many Indian brands now use them.",
      },
      {
        t: "callout",
        title: "Vegan is not the same as eco-friendly",
        text: "Cheap \"vegan leather\" is often made from plastic such as PU or PVC. That is free of animal material but has its own environmental cost. Look for durable products made from plant-based or recycled materials and buy fewer, better things.",
      },
      { t: "h2", text: "How to check a product" },
      {
        t: "ul",
        items: [
          "Look for a third-party mark such as PETA-Approved Vegan or The Vegan Society.",
          "Check whether the brand says on the product page that the item is vegan.",
          "Read the materials and ingredients, not just the marketing.",
          "Ask the brand if you are unsure.",
        ],
      },
      {
        t: "p",
        text: "That is exactly what our badges show: a product is either certified by a third party or declared vegan by the brand, with the source saved. Browse the directory to find bags, shoes, wallets and beauty from Indian brands.",
      },
    ],
    sourceIds: ["leather"],
  },
];

export const getPost = (slug: string) => blogPosts.find((p) => p.slug === slug);
