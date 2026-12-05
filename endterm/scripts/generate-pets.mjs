// Creates public/pets.json: the shelter's pets served by the fake API.
// The data is generated with a fixed seed, so every run gives the same 120 pets.
// Run:  npm run seed      (it also runs before dev and build when the file is missing)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const target = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/pets.json");
if (process.argv.includes("--if-missing") && fs.existsSync(target)) process.exit(0);

// A small random generator that always gives the same numbers for the same seed.
function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const random = mulberry32(2026);
const pick = (list) => list[Math.floor(random() * list.length)];
const chance = (p) => random() < p;
const between = (min, max) => min + Math.floor(random() * (max - min + 1));

// breed: [name, size, usual energy 1-5, good with kids, hypoallergenic]
const BREEDS = {
  Dog: [
    ["Labrador Retriever", "Large", 4, 0.9, false],
    ["Golden Retriever", "Large", 4, 0.9, false],
    ["German Shepherd", "Large", 5, 0.6, false],
    ["Siberian Husky", "Large", 5, 0.6, false],
    ["Border Collie", "Medium", 5, 0.7, false],
    ["Beagle", "Medium", 4, 0.8, false],
    ["Poodle", "Medium", 3, 0.8, true],
    ["Bulldog", "Medium", 2, 0.7, false],
    ["Corgi", "Small", 4, 0.8, false],
    ["Dachshund", "Small", 3, 0.6, false],
    ["Shih Tzu", "Small", 2, 0.7, true],
    ["Maltese", "Small", 2, 0.5, true],
    ["Pug", "Small", 2, 0.8, false],
    ["Chihuahua", "Small", 3, 0.4, false],
    ["Mixed breed", "Medium", 3, 0.7, false],
  ],
  Cat: [
    ["Domestic Shorthair", "Small", 3, 0.8, false],
    ["Siamese", "Small", 4, 0.7, false],
    ["Persian", "Small", 1, 0.7, false],
    ["British Shorthair", "Medium", 2, 0.8, false],
    ["Maine Coon", "Large", 3, 0.9, false],
    ["Bengal", "Medium", 5, 0.6, false],
    ["Sphynx", "Small", 4, 0.7, true],
    ["Ragdoll", "Medium", 2, 0.9, false],
  ],
  Rabbit: [
    ["Holland Lop", "Small", 2, 0.6, false],
    ["Netherland Dwarf", "Small", 3, 0.4, false],
    ["Rex", "Medium", 3, 0.6, false],
    ["Lionhead", "Small", 3, 0.5, false],
  ],
  "Guinea Pig": [
    ["Peruvian", "Small", 2, 0.8, false],
    ["Abyssinian", "Small", 3, 0.8, false],
  ],
};
const COUNTS = { Dog: 55, Cat: 40, Rabbit: 15, "Guinea Pig": 10 };

const NAMES = ["Bella", "Max", "Luna", "Charlie", "Milo", "Daisy", "Rocky", "Coco", "Buddy", "Lily", "Oliver", "Molly", "Teddy", "Nala", "Leo", "Ruby", "Jack", "Zoe", "Bruno", "Chloe", "Simba", "Maya", "Toby", "Willow", "Oscar", "Pepper", "Finn", "Sadie", "Ziggy", "Hazel", "Duke", "Penny", "Bear", "Cleo", "Loki", "Mia", "Sam", "Ginger", "Tiger", "Olive", "Zeus", "Poppy", "Rex", "Misty", "Cooper", "Stella", "Murphy", "Ivy", "Jasper", "Rosie", "Arlo", "Piper", "Sunny", "Biscuit", "Mochi", "Waffles", "Nugget", "Pumpkin", "Smokey", "Tango", "Aspen", "Kiwi", "Maple", "Juno", "Atlas", "Ember", "Clover", "Basil", "Pixel", "Comet", "Dot", "Echo", "Fudge", "Gizmo", "Honey", "Indie", "Jelly", "Koda", "Lucky", "Momo", "Nori"];
const SHELTERS = ["Almaty Central", "Astana North", "Shymkent South"];
const TRAITS = {
  low: ["Calm", "Gentle", "Quiet", "Relaxed", "Cuddly"],
  mid: ["Friendly", "Curious", "Affectionate", "Clever", "Loyal"],
  high: ["Playful", "Energetic", "Adventurous", "Athletic", "Bouncy"],
};
const traitFor = (energy) => pick(energy <= 2 ? TRAITS.low : energy === 3 ? TRAITS.mid : TRAITS.high);

const ageGroupOf = (years) => (years < 1 ? "Baby" : years < 3 ? "Young" : years < 8 ? "Adult" : "Senior");

function describe(pet) {
  const kids = pet.goodWithKids ? "gets along well with children" : "does best in a home without small children";
  const others = pet.goodWithPets ? "is fine with other animals" : "prefers to be the only pet";
  const energy = ["very relaxed", "relaxed", "moderately active", "active", "very energetic"][pet.energy - 1];
  const extras = [pet.trained ? "Already house-trained." : "Still learning the house rules.", pet.hypoallergenic ? "A good choice for allergy sufferers." : ""].filter(Boolean).join(" ");
  return `${pet.name} is ${/^[aeiou]/i.test(pet.ageGroup) ? "an" : "a"} ${pet.ageGroup.toLowerCase()} ${pet.breed.toLowerCase()} who is ${energy} and ${pet.traits[0].toLowerCase()}. ${pet.name} ${kids} and ${others}. ${extras}`.trim();
}

const pets = [];
let id = 1;
for (const [species, total] of Object.entries(COUNTS)) {
  for (let i = 0; i < total; i++) {
    const [breed, size, usualEnergy, kidsChance, hypoallergenic] = pick(BREEDS[species]);
    const years = chance(0.2) ? Math.round(random() * 9) / 10 + 0.1 : Math.round((1 + random() * 11) * 10) / 10;
    const ageYears = Math.min(years, species === "Dog" || species === "Cat" ? 15 : 8);
    const energy = Math.min(5, Math.max(1, usualEnergy + between(-1, 1) - (ageYears > 9 ? 1 : 0)));
    const pet = {
      id: String(id++),
      name: pick(NAMES),
      species,
      breed,
      gender: chance(0.5) ? "Male" : "Female",
      ageYears,
      ageGroup: ageGroupOf(ageYears),
      size,
      energy,
      goodWithKids: chance(kidsChance),
      goodWithPets: chance(species === "Dog" ? 0.65 : species === "Cat" ? 0.55 : 0.8),
      hypoallergenic,
      trained: chance(species === "Dog" ? 0.6 : 0.85),
      vaccinated: chance(0.9),
      shelter: pick(SHELTERS),
      arrivedOn: new Date(Date.UTC(2026, 0, 1) + between(0, 330) * 86400000).toISOString().slice(0, 10),
      traits: [traitFor(energy), pick(["Loyal", "Sweet", "Smart", "Funny", "Brave", "Shy", "Social"])],
    };
    pet.description = describe(pet);
    pets.push(pet);
  }
}

// Shuffle so that the species are mixed, then give new ids in that order.
for (let i = pets.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [pets[i], pets[j]] = [pets[j], pets[i]];
}
pets.forEach((pet, index) => (pet.id = String(index + 1)));

fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, JSON.stringify(pets));
console.log(`Saved ${pets.length} pets to public/pets.json`);
