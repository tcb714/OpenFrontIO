// Word bank for anonymous player names. Each entry is a single, memorable animal
// word that is username-safe on its own (matches UsernameSchema's
// [a-zA-Z0-9_ üÜ.]) and short enough that callers can still prefix or suffix it
// within MAX_USERNAME_LENGTH. Order is irrelevant — callers index into this by a
// random value.
//
// Entries have to be distinct three ways over, because a player's animal is the
// only thing identifying them under the anonymisation setting:
//
//   LOOK  — no two entries share a silhouette. One spotted cat, not leopard +
//           jaguar + panther; one flightless bird, not ostrich + emu + kiwi.
//           Two of a family are fine when they read differently at a glance
//           (Tiger's stripes vs Lion's mane), which is why the bank reaches 125.
//   SOUND — no near-homophones (Moose/Mouse), no shared opening (Puffin/
//           Pufferfish), no word opening another (Seal/Seagull). Enforced by test.
//   SAYING IT — ordinary English words, nothing anyone has to spell out. This is
//           why Axolotl and Cassowary are absent despite being distinctive.
export const ANON_ANIMALS: readonly string[] = [
  "Tiger",
  "Lion",
  "Cheetah",
  "Lynx",
  "Wolf",
  "Fox",
  "Hyena",
  "Panda",
  "Bear",
  "Koala",
  "Sloth",
  "Squirrel",
  "Hamster",
  "Rabbit",
  "Hedgehog",
  "Otter",
  "Skunk",
  "Badger",
  "Raccoon",
  "Meerkat",
  "Bat",
  "Armadillo",
  "Aardvark",
  "Platypus",
  "Kangaroo",
  "Wombat",
  "Gorilla",
  "Monkey",
  "Orangutan",
  "Lemur",
  "Elephant",
  "Rhino",
  "Hippo",
  "Giraffe",
  "Zebra",
  "Horse",
  "Camel",
  "Llama",
  "Bison",
  "Moose",
  "Deer",
  "Goat",
  "Sheep",
  "Cow",
  "Warthog",
  "Tapir",
  "Eagle",
  "Falcon",
  "Vulture",
  "Owl",
  "Raven",
  "Magpie",
  "Duck",
  "Swan",
  "Ostrich",
  "Rooster",
  "Pheasant",
  "Pigeon",
  "Pelican",
  "Stork",
  "Albatross",
  "Toucan",
  "Parrot",
  "Robin",
  "Canary",
  "Woodpecker",
  "Kingfisher",
  "Hummingbird",
  "Penguin",
  "Flamingo",
  "Peacock",
  "Dodo",
  "Whale",
  "Dolphin",
  "Orca",
  "Narwhal",
  "Seal",
  "Walrus",
  "Shark",
  "Tuna",
  "Piranha",
  "Barracuda",
  "Swordfish",
  "Anglerfish",
  "Pufferfish",
  "Eel",
  "Stingray",
  "Octopus",
  "Nautilus",
  "Crab",
  "Lobster",
  "Shrimp",
  "Jellyfish",
  "Starfish",
  "Urchin",
  "Clam",
  "Crocodile",
  "Turtle",
  "Cobra",
  "Python",
  "Gecko",
  "Iguana",
  "Komodo",
  "Chameleon",
  "Frog",
  "Toad",
  "Salamander",
  "Bee",
  "Wasp",
  "Butterfly",
  "Caterpillar",
  "Ladybug",
  "Firefly",
  "Dragonfly",
  "Mantis",
  "Cicada",
  "Grasshopper",
  "Ant",
  "Termite",
  "Spider",
  "Scorpion",
  "Snail",
  "Slug",
  "Worm",
  "Centipede",
];

// A bare animal name plus an optional round number, from a slot index and a
// per-viewer offset (e.g. "Wolf", "Fox", … then "Wolf1" once all 125 are used).
//
// NO "Anon" prefix: this feeds the in-game anonymisation setting, where every
// player is anonymous, so the word adds nothing but noise to a crowded map and
// costs a third of the name's width. Callers that need to advertise anonymity —
// the default handle for a signed-out player — add the prefix themselves (see
// genAnonUsername).
//
// Consecutive slots map to DISTINCT handles: the 125 animals fill first (round 0
// → a bare name), then the round counts up. So for a fixed offset, two different
// slots can never collide — that is what lets the anonymisation overlay guarantee
// unique names by feeding it join-order slots. The offset rotates which animal
// each slot lands on, so different viewers see a different name for the same
// player. Output is always wire-valid (letters + optional digits).
export function anonAnimalName(slot: number, offset = 0): string {
  const s = Math.abs(Math.trunc(slot));
  const o = Math.abs(Math.trunc(offset));
  const animal = ANON_ANIMALS[(s + o) % ANON_ANIMALS.length];
  const round = Math.floor(s / ANON_ANIMALS.length);
  return round === 0 ? animal : `${animal}${round}`;
}
