import { ANON_ANIMALS, anonAnimalName } from "../src/core/AnonAnimals";
import { UsernameSchema } from "../src/core/Schemas";
import { MAX_USERNAME_LENGTH } from "../src/core/validations/username";

describe("ANON_ANIMALS", () => {
  it("has 125 unique, single-word entries", () => {
    expect(ANON_ANIMALS.length).toBe(125);
    expect(new Set(ANON_ANIMALS).size).toBe(ANON_ANIMALS.length);
    for (const a of ANON_ANIMALS) expect(a).toMatch(/^[A-Z][a-z]+$/);
  });

  it("has no two entries that SOUND alike", () => {
    // A player's animal is the only thing identifying them under the setting, so
    // names have to survive being said out loud in voice chat as well as read.
    // Three mechanical traps, all real: near-homophones (Moose/Mouse), a shared
    // opening (Puffin/Pufferfish), and one name opening another (Seal/Seagull).
    // Loose rhymes are fine — "Lion" and "Scorpion" are never confused — and so
    // are the -fish and -fly families, whose stems carry the difference.
    const editDistance = (a: string, b: string) => {
      const s1 = a.toLowerCase();
      const s2 = b.toLowerCase();
      let prev = Array.from({ length: s2.length + 1 }, (_, i) => i);
      for (let i = 1; i <= s1.length; i++) {
        const row = [i];
        for (let j = 1; j <= s2.length; j++) {
          row[j] = Math.min(
            prev[j] + 1,
            row[j - 1] + 1,
            prev[j - 1] + (s1[i - 1] === s2[j - 1] ? 0 : 1),
          );
        }
        prev = row;
      }
      return prev[s2.length];
    };

    const conflicts: string[] = [];
    for (let i = 0; i < ANON_ANIMALS.length; i++) {
      for (let j = i + 1; j < ANON_ANIMALS.length; j++) {
        const a = ANON_ANIMALS[i].toLowerCase();
        const b = ANON_ANIMALS[j].toLowerCase();
        const pair = `${ANON_ANIMALS[i]}/${ANON_ANIMALS[j]}`;
        if (editDistance(a, b) <= 1) conflicts.push(`${pair}: near-homophone`);
        else if (a.slice(0, 4) === b.slice(0, 4))
          conflicts.push(`${pair}: same opening`);
        else if (a.startsWith(b) || b.startsWith(a))
          conflicts.push(`${pair}: one opens the other`);
      }
    }
    expect(conflicts).toEqual([]);
  });

  it("holds no look-alike pairs", () => {
    // Each of these reads as an animal already in the bank, so it may not join it.
    // Two of a family are welcome when they look clearly different (Tiger's
    // stripes vs Lion's mane); these are the ones that do not.
    const lookAlikes = [
      "Leopard",
      "Jaguar",
      "Panther",
      "Cougar", // the spotted/plain cats -> Cheetah, Tiger, Lion, Lynx
      "Emu",
      "Kiwi",
      "Cassowary", // flightless -> Ostrich
      "Alligator",
      "Caiman", // -> Crocodile
      "Tortoise",
      "Terrapin", // -> Turtle
      "Chipmunk",
      "Gopher", // -> Squirrel
      "Porcupine",
      "Echidna", // -> Hedgehog
      "Pangolin", // -> Armadillo
      "Buffalo",
      "Yak", // -> Bison
      "Alpaca",
      "Vicuna", // -> Llama
      "Reindeer",
      "Elk", // -> Moose
      "Dove",
      "Crow", // -> Pigeon, Raven
      "Heron",
      "Crane", // -> Stork
      "Beetle", // -> Ladybug
      "Hornet",
      "Bumblebee", // -> Wasp, Bee
      "Locust", // -> Grasshopper
      "Newt", // -> Salamander
      "Millipede", // -> Centipede
      "Tarantula", // -> Spider
      "Squid",
      "Cuttlefish", // -> Octopus, Nautilus
      "Oyster", // -> Clam
      "Marlin", // -> Swordfish
    ];
    // Toad is deliberately present alongside Frog: warty and squat against smooth
    // and leggy, and the words sound nothing alike.
    expect(ANON_ANIMALS).toContain("Toad");
    expect(ANON_ANIMALS).toContain("Frog");
    for (const a of lookAlikes) expect(ANON_ANIMALS).not.toContain(a);
  });

  it("leaves room for a caller's prefix and round number", () => {
    // genAnonUsername prefixes "Anon" and anonAnimalName can append a round, so
    // the bank has to stay well inside the username limit on its own.
    for (const a of ANON_ANIMALS) {
      expect(`Anon${a}99`.length).toBeLessThanOrEqual(MAX_USERNAME_LENGTH);
    }
  });
});

describe("anonAnimalName", () => {
  it("is deterministic in (slot, offset)", () => {
    expect(anonAnimalName(5, 3)).toBe(anonAnimalName(5, 3));
  });

  it("returns a BARE animal name — the in-game setting adds no 'Anon'", () => {
    // Under the anonymise-names setting every player is anonymous, so the word
    // only eats name width on a crowded map. The prefix belongs to the signed-out
    // default handle instead (genAnonUsername).
    for (let slot = 0; slot < ANON_ANIMALS.length * 3; slot++) {
      expect(anonAnimalName(slot, 41)).not.toMatch(/^Anon/);
    }
    expect(anonAnimalName(0, 0)).toBe(ANON_ANIMALS[0]);
  });

  it("names the first 125 slots bare, then counts the round up", () => {
    expect(anonAnimalName(0, 0)).toBe(ANON_ANIMALS[0]);
    expect(anonAnimalName(124, 0)).toBe(ANON_ANIMALS[124]);
    expect(anonAnimalName(125, 0)).toBe(`${ANON_ANIMALS[0]}1`);
    expect(anonAnimalName(250, 0)).toBe(`${ANON_ANIMALS[0]}2`);
  });

  it("NEVER collides for distinct slots at a fixed offset (the guarantee)", () => {
    for (const offset of [0, 7, 12345]) {
      const names = new Set<string>();
      for (let slot = 0; slot < 400; slot++)
        names.add(anonAnimalName(slot, offset));
      expect(names.size).toBe(400); // 400 distinct players → 400 distinct names
    }
  });

  it("varies by offset (per-viewer): same slot, different viewers → different name", () => {
    const slot = 3;
    const names = new Set(
      Array.from({ length: 25 }, (_, v) => anonAnimalName(slot, v * 101)),
    );
    expect(names.size).toBeGreaterThan(1);
  });

  it("always produces a wire-valid handle within length limits", () => {
    for (let slot = 0; slot < ANON_ANIMALS.length * 3; slot++) {
      const name = anonAnimalName(slot, 999);
      expect(name).toMatch(/^[A-Z][a-z]+\d*$/);
      expect(name.length).toBeLessThanOrEqual(MAX_USERNAME_LENGTH);
      expect(UsernameSchema.safeParse(name).success).toBe(true);
    }
  });

  it("stays wire-valid once a caller prefixes it", () => {
    // genAnonUsername's output must survive the same validation.
    for (let slot = 0; slot < ANON_ANIMALS.length * 3; slot++) {
      const handle = `Anon${anonAnimalName(slot)}`;
      expect(handle.length).toBeLessThanOrEqual(MAX_USERNAME_LENGTH);
      expect(UsernameSchema.safeParse(handle).success).toBe(true);
    }
  });
});
