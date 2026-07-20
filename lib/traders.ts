// Flat pool of 50 trader first names. Doubles as the "she didn't text back"
// universe for COMMUNICATION LATENCY flavor.

export const TRADER_NAMES: string[] = [
  "Madison", "Sofia", "Ava", "Isabella", "Mia", "Charlotte", "Amelia",
  "Harper", "Evelyn", "Abigail", "Emily", "Ella", "Scarlett", "Grace",
  "Chloe", "Victoria", "Riley", "Aria", "Lily", "Nora", "Hailey", "Layla",
  "Brooke", "Zoey", "Paige", "Lauren", "Sydney", "Kaylee", "Peyton",
  "Savannah", "Delilah", "Naomi", "Reese", "Quinn", "Skylar", "Jade",
  "Maya", "Autumn", "Piper", "Genesis", "Kennedy", "Alexis", "Morgan",
  "Taylor", "Hazel", "Aubrey", "Bailey", "Jordan", "Sadie", "Presley",
];

// Turn a name into a randomized social-style handle so the tape doesn't look
// uniform: @madison, @madison_k, @maddie.02, @notmadison, @madison_sd, etc.
export function makeHandle(name: string, rng: () => number = Math.random): string {
  const lower = name.toLowerCase();
  const styles: Array<() => string> = [
    () => lower,
    () => `${lower}_${String.fromCharCode(97 + Math.floor(rng() * 26))}`,
    () => `${lower}.${String(Math.floor(rng() * 100)).padStart(2, "0")}`,
    () => `${lower}_${String(Math.floor(rng() * 100)).padStart(2, "0")}`,
    () => `not${lower}`,
    () => `${lower}sd`,
    () => `${lower}.wav`,
    () => `real${lower}`,
    () => `${lower}xo`,
    () => `${lower}_${["sd", "oc", "la", "iv"][Math.floor(rng() * 4)]}`,
  ];
  const pick = styles[Math.floor(rng() * styles.length)];
  return "@" + pick();
}
