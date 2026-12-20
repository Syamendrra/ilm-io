import type { PocketsData } from "@/lib/store/types";

export const SAMPLE_KSSM_FILENAME = "Sample_Biology_Photosynthesis_Notes.md";

export const SAMPLE_KSSM_TEXT = `# Biology: Photosynthesis & Energy Conversion

## Overview of Photosynthesis
Photosynthesis is the biological process by which green plants, algae, and certain bacteria convert light energy from the sun into chemical energy stored as glucose. In Malaysia, tropical rainforests and major crops such as oil palm (Elaeis guineensis) and paddy (rice) depend on efficient photosynthesis to sustain ecosystems and food security.

The overall word equation is:
Carbon dioxide + Water --(light energy & chlorophyll)--> Glucose + Oxygen

The balanced chemical equation is:
6CO2 + 6H2O -> C6H12O6 + 6O2

## Site of Photosynthesis: The Chloroplast
Photosynthesis happens inside specialized organelles called chloroplasts, found mostly in palisade mesophyll cells of leaves.
- Thylakoids: Flat membrane sacs containing chlorophyll pigments that absorb red and blue light while reflecting green light.
- Grana (singular: granum): Stacks of thylakoid discs where the light-dependent reaction takes place.
- Stroma: The gel-like fluid surrounding the grana, where the light-independent reaction (Calvin cycle) occurs.

## Stage 1: Light-Dependent Reaction (In Thylakoids)
This first stage requires sunlight directly and occurs across the thylakoid membranes inside the grana.
1. Light Absorption: Chlorophyll traps light energy and excites electrons to a higher energy state.
2. Photolysis of Water: Light energy splits water molecules (H2O) into hydrogen ions (H+), electrons, and oxygen gas (O2). Oxygen diffuses out through the stomata into the atmosphere.
3. ATP and NADPH Formation: Energy released by excited electrons generates ATP (energy carrier) and reduces NADP+ into NADPH. Both ATP and NADPH move into the stroma to power Stage 2.

## Stage 2: Light-Independent Reaction / Calvin Cycle (In Stroma)
This stage does not require light directly, though it depends on ATP and NADPH produced during Stage 1. It takes place in the stroma.
1. Carbon Fixation: Carbon dioxide (CO2) enters the leaf through stomata and combines with a 5-carbon compound (RuBP) using the enzyme RuBisCO to form unstable 6-carbon intermediates, which quickly split into 3-carbon molecules (3-PGA).
2. Reduction: ATP supplies energy and NADPH supplies hydrogen/electrons to convert 3-PGA into G3P (a 3-carbon sugar).
3. Storage & Regeneration: Some G3P molecules combine to form glucose, which may be stored as starch in roots or tubers (such as ubi kayu / tapioca). The remaining G3P regenerates RuBP so the cycle can continue.

## Factors Affecting the Rate of Photosynthesis
Three main limiting factors control how fast photosynthesis runs:
- Light Intensity: Increasing light intensity speeds up photosynthesis up to the light saturation point, after which another factor becomes limiting.
- Carbon Dioxide Concentration: Higher CO2 levels increase the rate of carbon fixation in the stroma. Tropical greenhouses sometimes enrich CO2 to boost crop yields.
- Temperature: Enzymes like RuBisCO control the Calvin cycle. Most tropical plants photosynthesize best between 25°C and 35°C. Above 40°C, enzymes begin to denature and the rate drops sharply.

## Everyday Malaysian Context & Significance
During hot Malaysian afternoons around 1:00 PM to 2:30 PM, paddy leaves and garden plants may partially close their stomata to reduce water loss through transpiration. This temporarily lowers CO2 intake and slows photosynthesis. Farmers in Kedah and Sekinchan manage irrigation carefully so plants stay hydrated and keep converting sunlight into grain yield.
Oxygen produced by photosynthesis also supports cellular respiration for humans and animals, while glucose forms the base of every terrestrial food chain.
`;

export const SAMPLE_KSSM_POCKETS: PocketsData = {
  topic: "Biology: Photosynthesis & Energy Conversion",
  summary:
    "How green plants in Malaysia turn sunlight, water, and carbon dioxide into glucose and oxygen inside chloroplasts, covering both light-dependent and light-independent (Calvin cycle) reactions plus limiting factors.",
  learning_objectives: [
    "Write the balanced equation for photosynthesis (6CO2 + 6H2O -> C6H12O6 + 6O2).",
    "Identify where the light-dependent reaction (thylakoids/grana) and Calvin cycle (stroma) happen.",
    "Explain the role of photolysis, ATP, and NADPH.",
    "Describe how light intensity, CO2 concentration, and temperature affect photosynthesis rate.",
  ],
  vocabulary: [
    {
      term: "Chlorophyll",
      definition: "Green pigment inside chloroplasts that absorbs sunlight (mostly red and blue light).",
    },
    {
      term: "Photolysis",
      definition: "Splitting of water molecules using light energy to release oxygen, electrons, and hydrogen ions.",
    },
    {
      term: "Thylakoid / Grana",
      definition: "Stacked disc membranes inside a chloroplast where the light-dependent reaction occurs.",
    },
    {
      term: "Stroma",
      definition: "Fluid space inside a chloroplast where carbon dioxide is turned into sugar during the Calvin cycle.",
    },
    {
      term: "RuBisCO",
      definition: "Key enzyme that fixes carbon dioxide onto RuBP in the Calvin cycle.",
    },
    {
      term: "Limiting Factor",
      definition: "The resource in shortest supply (light, CO2, or temperature) that restricts the reaction speed.",
    },
  ],
  pockets: [
    {
      id: 1,
      concept: "Photosynthesis Overview",
      key_points: [
        "Plants turn sunlight into chemical energy stored as glucose.",
        "Inputs are carbon dioxide, water, light energy, and chlorophyll.",
        "Outputs are glucose (food) and oxygen gas (air).",
      ],
      examples: [
        "Oil palm trees and Kedah paddy fields convert tropical sunlight into energy every day.",
      ],
      complexity: 1,
      pocket_type: "concept",
    },
    {
      id: 2,
      concept: "Inside the Chloroplast",
      key_points: [
        "Chloroplasts sit inside palisade mesophyll cells of leaves.",
        "Grana are stacks of thylakoid discs containing chlorophyll.",
        "Stroma is the gel-like fluid surrounding the grana.",
      ],
      examples: [
        "Think of grana as solar panels and the stroma as the sugar-packing kitchen.",
      ],
      complexity: 2,
      pocket_type: "fact",
    },
    {
      id: 3,
      concept: "Light-Dependent Reaction",
      key_points: [
        "Occurs in thylakoid membranes and directly needs sunlight.",
        "Photolysis splits water into H+, electrons, and O2 gas.",
        "Produces ATP and NADPH energy carriers for Stage 2.",
      ],
      examples: [
        "Just like charging a power bank, Stage 1 charges ATP and NADPH using solar power.",
      ],
      complexity: 3,
      pocket_type: "process",
    },
    {
      id: 4,
      concept: "Calvin Cycle (Stage 2)",
      key_points: [
        "Occurs in the stroma; does not need light directly.",
        "RuBisCO fixes CO2 into 3-carbon sugar molecules (G3P).",
        "Uses ATP and NADPH from Stage 1 to build glucose.",
      ],
      examples: [
        "Excess glucose is stored as starch in ubi kayu (tapioca) roots.",
      ],
      complexity: 4,
      pocket_type: "process",
    },
    {
      id: 5,
      concept: "Three Limiting Factors",
      key_points: [
        "Light intensity speeds up reaction until saturation point.",
        "Higher CO2 boosts carbon fixation inside the stroma.",
        "Optimal temperature is 25°C–35°C; above 40°C enzymes denature.",
      ],
      examples: [
        "On hot 2:00 PM afternoons, Malaysian paddy leaves partially close stomata to save water.",
      ],
      complexity: 3,
      pocket_type: "example",
    },
  ],
};
