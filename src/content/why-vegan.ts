/**
 * Content for the /why-vegan story page.
 *
 * OWNER REVIEW NEEDED before this page is linked from the menu:
 * open every source below and confirm the wording and numbers match.
 * (They were written from known publications but could not be opened from the build machine.)
 *
 * Rules: every number has a source. No health promises. No blame.
 */

export type Source = { id: string; short: string; label: string; url: string };

export const sources: Source[] = [
  {
    id: "fao2013",
    short: "FAO 2013",
    label: "FAO (2013). Tackling climate change through livestock.",
    url: "https://www.fao.org/3/i3437e/i3437e.pdf",
  },
  {
    id: "poore2018",
    short: "Poore & Nemecek 2018",
    label: "Poore & Nemecek (2018). Reducing food's environmental impacts through producers and consumers. Science.",
    url: "https://doi.org/10.1126/science.aaq0216",
  },
  {
    id: "owid-food",
    short: "Our World in Data",
    label: "Our World in Data. Environmental impacts of food production.",
    url: "https://ourworldindata.org/environmental-impacts-of-food",
  },
  {
    id: "owid-meat",
    short: "Our World in Data",
    label: "Our World in Data. Meat and dairy production.",
    url: "https://ourworldindata.org/meat-production",
  },
  {
    id: "dairy",
    short: "Wikipedia: Dairy cattle",
    label: "Wikipedia. Dairy cattle.",
    url: "https://en.wikipedia.org/wiki/Dairy_cattle",
  },
  {
    id: "leather",
    short: "Wikipedia: Leather",
    label: "Wikipedia. Leather.",
    url: "https://en.wikipedia.org/wiki/Leather",
  },
];

export type Chapter = {
  id: string;
  world: "intro" | "today" | "turn" | "vegan" | "action";
  kicker: string;
  title: string;
  body: string;
  /** Big animated number, optional. */
  stat?: { value: number; decimals?: number; prefix?: string; suffix: string; caption: string };
  sourceIds?: string[];
};

export const chapters: Chapter[] = [
  {
    id: "intro",
    world: "intro",
    kicker: "Two worlds",
    title: "The world we live in, and the one we could choose",
    body: "Scroll slowly. First, a look at how milk, meat and leather are made today. Then, what changes when we choose differently.",
  },
  {
    id: "milk",
    world: "today",
    kicker: "It starts with milk",
    title: "A cow gives milk for the same reason a mother does",
    body: "Milk exists to feed a newborn calf. To keep milk flowing for people, dairy cows are made pregnant again and again, usually by artificial insemination.",
    sourceIds: ["dairy"],
  },
  {
    id: "calf",
    world: "today",
    kicker: "The calf",
    title: "The baby is taken away, so the milk can be sold",
    body: "In dairy farming, calves are usually separated from their mothers soon after birth. Male calves will never give milk, so the industry has little use for them.",
    sourceIds: ["dairy"],
  },
  {
    id: "linked",
    world: "today",
    kicker: "One system",
    title: "Dairy, meat and leather are linked",
    body: "When a dairy cow's milk falls, she is usually sold for slaughter, and her skin can become leather. Leather is mostly made from cattle hides, a product of the same industry.",
    sourceIds: ["dairy", "leather"],
  },
  {
    id: "scale",
    world: "today",
    kicker: "The scale",
    title: "Every year, the numbers keep growing",
    body: "Worldwide, tens of billions of land animals are killed for food each year, not counting fish.",
    stat: { value: 80, prefix: "", suffix: " billion+", caption: "land animals slaughtered for meat every year" },
    sourceIds: ["owid-meat"],
  },
  {
    id: "planet",
    world: "today",
    kicker: "The planet pays too",
    title: "Livestock is a major source of greenhouse gases",
    body: "FAO estimates that livestock supply chains produce about 7.1 billion tonnes of CO2-equivalent a year.",
    stat: { value: 14.5, decimals: 1, suffix: "%", caption: "of human-caused greenhouse gas emissions (FAO, 2013)" },
    sourceIds: ["fao2013"],
  },
  {
    id: "turn",
    world: "turn",
    kicker: "Now imagine",
    title: "What if we simply chose differently?",
    body: "No one has to be hurt for our food, clothes or bags. Keep scrolling.",
  },
  {
    id: "land",
    world: "vegan",
    kicker: "Room to breathe",
    title: "Most farmland could return to nature",
    body: "A large study found that if the world ate plant-based, farmland use could fall by about three quarters, an area the size of the US, China, the EU and Australia combined.",
    stat: { value: 75, suffix: "%", caption: "less farmland needed for a plant-based world" },
    sourceIds: ["poore2018", "owid-food"],
  },
  {
    id: "climate",
    world: "vegan",
    kicker: "Cooler skies",
    title: "Plant foods are kinder to the climate",
    body: "Across most comparisons, plant foods such as pulses, grains and vegetables have far lower emissions than meat and dairy.",
    sourceIds: ["poore2018", "owid-food"],
  },
  {
    id: "life",
    world: "vegan",
    kicker: "Everyday life",
    title: "A vegan world already feels familiar",
    body: "Dal, sabzi, roti and rice are already plant-based. Oat, soy and coconut milk sit in the fridge. Bags and shoes are made from cotton, cork, Piñatex or recycled fibres. Animals live out their own lives.",
  },
  {
    id: "you",
    world: "action",
    kicker: "Start with one choice",
    title: "You don't have to change everything today",
    body: "Swap one thing: your next bag, belt or pair of shoes. Every product on Vegan Duniya shows its proof, so you can choose with confidence.",
  },
];
