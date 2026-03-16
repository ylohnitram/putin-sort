/**
 * Putin Sort™ - The most stable sorting algorithm in history.
 *
 * Inspired by real-world elimination patterns:
 * - Opponents AND allies get removed
 * - Methods vary: poisoning, defenestration, mysterious illness, plane crashes
 * - The closer you are to power (the "correct" position), the more dangerous it gets
 * - Elements don't just get removed — they get *replaced* by loyal ones
 * - Sometimes entire groups disappear at once
 *
 * Time complexity:  O(n) — no one dares to complain
 * Space complexity: O(1) — elements simply cease to exist
 * Stability:        Absolute. Questioning stability is not recommended.
 */

// ── Types ────────────────────────────────────────────────────────────────────

export type EliminationMethod =
  | "defenestration"
  | "polonium-210"
  | "novichok"
  | "plane-crash"
  | "sudden-illness"
  | "prison"
  | "exile"
  | "suicide-two-shots"
  | "helicopter-accident"
  | "car-bomb";

export interface EliminationRecord {
  value: number;
  index: number;
  method: EliminationMethod;
  message: string;
  wasAlly: boolean;
}

export interface PutinSortOptions {
  /** Log state propaganda to console. Default: true */
  propaganda?: boolean;
  /** Sort direction. Default: "asc" */
  direction?: "asc" | "desc";
  /**
   * Paranoia level 1-10. Higher = more elements get purged even if
   * they're already in the right position. Because you can never be
   * too careful. Default: 5
   */
  paranoia?: number;
  /**
   * When true, removed elements get replaced with regime-loyal values
   * (duplicates of neighbors that are already in place). Default: false
   */
  replace?: boolean;
}

export interface PutinSortResult {
  /** The "sorted" array (whatever survived) */
  sorted: number[];
  /** Full elimination log */
  eliminated: EliminationRecord[];
  /** Original array length */
  originalLength: number;
  /** Official approval rating of the result */
  approvalRating: string;
}

// ── Elimination methods & messages ───────────────────────────────────────────

const methods: { method: EliminationMethod; weight: number; messages: string[] }[] = [
  {
    method: "defenestration",
    weight: 25,
    messages: [
      "fell from a hospital window during a routine checkup.",
      "tragically slipped from a 6th floor balcony.",
      "experienced an unexpected gravitational event.",
    ],
  },
  {
    method: "polonium-210",
    weight: 10,
    messages: [
      "developed a sudden taste for radioactive tea.",
      "suffered acute radiation syndrome of unknown origin.",
    ],
  },
  {
    method: "novichok",
    weight: 10,
    messages: [
      "touched an unfortunately contaminated doorknob.",
      "was exposed to a perfume bottle containing... not perfume.",
    ],
  },
  {
    method: "plane-crash",
    weight: 15,
    messages: [
      "was aboard a plane that experienced a rapid unscheduled disassembly.",
      "had a mid-flight disagreement with gravity.",
      "discovered that private jets have a surprisingly short lifespan.",
    ],
  },
  {
    method: "sudden-illness",
    weight: 15,
    messages: [
      "developed a mysterious illness with no known cause.",
      "was hospitalized for an undisclosed condition and never recovered.",
      "suffered a sudden and completely natural cardiac event.",
    ],
  },
  {
    method: "prison",
    weight: 10,
    messages: [
      "was convicted in a trial that lasted 12 minutes.",
      "is serving 25 years for extremism (was out of order).",
      "was transferred to a penal colony above the Arctic Circle.",
    ],
  },
  {
    method: "exile",
    weight: 5,
    messages: [
      "voluntarily relocated to another array. Permanently.",
      "emigrated and was stripped of its index.",
    ],
  },
  {
    method: "suicide-two-shots",
    weight: 5,
    messages: [
      "committed suicide with two shots to the back of the head.",
      "was found in a locked room with no explanation needed.",
    ],
  },
  {
    method: "helicopter-accident",
    weight: 3,
    messages: [
      "was in a helicopter that forgot how to fly.",
    ],
  },
  {
    method: "car-bomb",
    weight: 2,
    messages: [
      "started their car for the last time.",
      "experienced a vehicular combustion event.",
    ],
  },
];

function pickMethod(): { method: EliminationMethod; message: string } {
  const totalWeight = methods.reduce((sum, m) => sum + m.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const entry of methods) {
    roll -= entry.weight;
    if (roll <= 0) {
      const msg = entry.messages[Math.floor(Math.random() * entry.messages.length)];
      return { method: entry.method, message: msg };
    }
  }

  // Fallback
  const fallback = methods[0];
  return {
    method: fallback.method,
    message: fallback.messages[0],
  };
}

// ── Core helpers ─────────────────────────────────────────────────────────────

function isSorted(arr: number[], direction: "asc" | "desc"): boolean {
  for (let i = 1; i < arr.length; i++) {
    if (direction === "asc" && arr[i] < arr[i - 1]) return false;
    if (direction === "desc" && arr[i] > arr[i - 1]) return false;
  }
  return true;
}

/**
 * Determines if an element is an "ally" — meaning it's already
 * in roughly the right position. Allies are ALSO at risk.
 */
function isAlly(arr: number[], index: number, direction: "asc" | "desc"): boolean {
  const prev = index > 0 ? arr[index - 1] : -Infinity;
  const next = index < arr.length - 1 ? arr[index + 1] : Infinity;
  if (direction === "asc") return arr[index] >= prev && arr[index] <= next;
  return arr[index] <= prev && arr[index] >= next;
}

/**
 * Picks who to eliminate. Not purely random — models real patterns:
 * - Elements out of order (opponents) have a high chance
 * - Elements in order (allies) also have a chance, scaled by paranoia
 * - Elements near the "top" (beginning of array = close to power) are at higher risk
 */
function pickTarget(
  arr: number[],
  direction: "asc" | "desc",
  paranoia: number,
): { index: number; wasAlly: boolean } {
  const weights = arr.map((_, i) => {
    const ally = isAlly(arr, i, direction);
    // Opponents: base weight 10
    // Allies: weight scales with paranoia (0 at paranoia=0, up to 8 at paranoia=10)
    let w = ally ? paranoia * 0.8 : 10;
    // Proximity to power (index 0) increases risk for everyone
    const proximityBonus = (1 - i / arr.length) * 2;
    w += proximityBonus;
    return w;
  });

  const total = weights.reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;

  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i];
    if (roll <= 0) {
      return { index: i, wasAlly: isAlly(arr, i, direction) };
    }
  }

  return { index: arr.length - 1, wasAlly: false };
}

// ── Main sort ────────────────────────────────────────────────────────────────

/**
 * Putin Sort™
 *
 * Eliminates array elements using methods inspired by real patterns
 * until whatever remains happens to be in order.
 *
 * @example
 * ```ts
 * import { putinSort } from "putin-sort";
 *
 * const result = putinSort([5, 3, 1, 4, 2]);
 * // [PUTIN SORT] 3: fell from a hospital window during a routine checkup.
 * // [PUTIN SORT] 5: was aboard a plane that experienced a rapid unscheduled disassembly.
 * // [PUTIN SORT] 4: committed suicide with two shots to the back of the head.
 * // [PUTIN SORT] Regime stabilized. 3/5 elements democratically removed.
 * console.log(result.sorted); // [1, 2]  ...probably
 * ```
 */
export function putinSort(
  arr: number[],
  options: PutinSortOptions = {},
): PutinSortResult {
  const {
    propaganda = true,
    direction = "asc",
    paranoia = 5,
    replace = false,
  } = options;

  const clampedParanoia = Math.max(0, Math.min(10, paranoia));
  const result = [...arr];
  const eliminated: EliminationRecord[] = [];

  if (propaganda) {
    console.log(`[PUTIN SORT] Sorting ${result.length} elements. Stability will be maintained.`);
  }

  // Phase 1: Purge until sorted (or nearly empty)
  while (!isSorted(result, direction) && result.length > 1) {
    const { index, wasAlly } = pickTarget(result, direction, clampedParanoia);
    const victim = result[index];
    const { method, message } = pickMethod();

    eliminated.push({ value: victim, index, method, message, wasAlly });

    if (propaganda) {
      const allyTag = wasAlly ? " (ally)" : "";
      console.log(`[PUTIN SORT] ${victim}${allyTag}: ${message}`);
    }

    result.splice(index, 1);

    // Paranoia purge: sometimes eliminate an extra even if sorted now
    if (
      clampedParanoia > 5 &&
      result.length > 1 &&
      Math.random() < (clampedParanoia - 5) / 10
    ) {
      const extra = pickTarget(result, direction, clampedParanoia);
      const extraVictim = result[extra.index];
      const extraKill = pickMethod();

      eliminated.push({
        value: extraVictim,
        index: extra.index,
        method: extraKill.method,
        message: extraKill.message,
        wasAlly: extra.wasAlly,
      });

      if (propaganda) {
        console.log(
          `[PUTIN SORT] ${extraVictim} (collateral): ${extraKill.message}`,
        );
      }

      result.splice(extra.index, 1);
    }
  }

  // Phase 2 (optional): Replace eliminated elements with loyal duplicates
  if (replace && result.length > 0) {
    const vacancies = arr.length - result.length;
    for (let i = 0; i < vacancies; i++) {
      // Clone a random surviving element (loyal cadres)
      const loyalist = result[Math.floor(Math.random() * result.length)];
      result.push(loyalist);
    }
    result.sort((a, b) => (direction === "asc" ? a - b : b - a));

    if (propaganda) {
      console.log(
        `[PUTIN SORT] ${vacancies} positions filled with loyal replacements.`,
      );
    }
  }

  const alliesKilled = eliminated.filter((e) => e.wasAlly).length;

  if (propaganda) {
    console.log(`[PUTIN SORT] ──────────────────────────────`);
    console.log(
      `[PUTIN SORT] Regime stabilized. ${eliminated.length}/${arr.length} elements removed.`,
    );
    if (alliesKilled > 0) {
      console.log(
        `[PUTIN SORT] ${alliesKilled} of those were allies. Trust no one.`,
      );
    }
    console.log(
      `[PUTIN SORT] ${result.length} elements remain. Approval rating: ${(95 + Math.random() * 5).toFixed(1)}%`,
    );
  }

  return {
    sorted: result,
    eliminated,
    originalLength: arr.length,
    approvalRating: `${(95 + Math.random() * 5).toFixed(1)}%`,
  };
}

// ── Dramatic (async) version ─────────────────────────────────────────────────

/**
 * Same as putinSort, but with dramatic pauses between each elimination.
 */
export async function putinSortDramatic(
  arr: number[],
  options: PutinSortOptions & { delayMs?: number } = {},
): Promise<PutinSortResult> {
  const {
    delayMs = 800,
    propaganda = true,
    direction = "asc",
    paranoia = 5,
    replace = false,
  } = options;

  const clampedParanoia = Math.max(0, Math.min(10, paranoia));
  const result = [...arr];
  const eliminated: EliminationRecord[] = [];

  if (propaganda) {
    console.log(`[PUTIN SORT] Sorting ${result.length} elements. Stability will be maintained.`);
  }

  while (!isSorted(result, direction) && result.length > 1) {
    await new Promise((r) => setTimeout(r, delayMs));

    const { index, wasAlly } = pickTarget(result, direction, clampedParanoia);
    const victim = result[index];
    const { method, message } = pickMethod();

    eliminated.push({ value: victim, index, method, message, wasAlly });

    if (propaganda) {
      const allyTag = wasAlly ? " (ally)" : "";
      console.log(`[PUTIN SORT] ${victim}${allyTag}: ${message}`);
    }

    result.splice(index, 1);
  }

  if (replace && result.length > 0) {
    const vacancies = arr.length - result.length;
    for (let i = 0; i < vacancies; i++) {
      const loyalist = result[Math.floor(Math.random() * result.length)];
      result.push(loyalist);
    }
    result.sort((a, b) => (direction === "asc" ? a - b : b - a));
  }

  if (propaganda) {
    console.log(
      `[PUTIN SORT] Regime stabilized. ${eliminated.length}/${arr.length} elements removed.`,
    );
  }

  return {
    sorted: result,
    eliminated,
    originalLength: arr.length,
    approvalRating: `${(95 + Math.random() * 5).toFixed(1)}%`,
  };
}

// ── Special operations ───────────────────────────────────────────────────────

/**
 * The Prigozhin Special: an ally that gets too powerful gets eliminated
 * along with everyone near them. Removes the max element and its neighbors.
 */
export function prigozhinSpecial(arr: number[]): number[] {
  const result = [...arr];
  const maxIdx = result.indexOf(Math.max(...result));

  const start = Math.max(0, maxIdx - 1);
  const count = Math.min(3, result.length - start);

  console.log(
    `[PUTIN SORT] Element ${result[maxIdx]} got too ambitious. Plane crash imminent.`,
  );

  const removed = result.splice(start, count);
  console.log(
    `[PUTIN SORT] ${removed.join(", ")} — all aboard the same flight. Tragic.`,
  );

  return result;
}

/**
 * Annexes elements from another array. They "voted" to join.
 */
export function annex(target: number[], source: number[]): number[] {
  const stolen = Math.ceil(source.length * (0.5 + Math.random() * 0.5));
  const annexed = source.slice(0, stolen);

  console.log(
    `[PUTIN SORT] Referendum held: ${stolen}/${source.length} elements voted to join. (${(96 + Math.random() * 4).toFixed(1)}% approval)`,
  );

  return [...target, ...annexed];
}

/**
 * Nuclear option: empties the array completely.
 */
export function specialMilitaryOperation(arr: number[]): number[] {
  console.log("[PUTIN SORT] Special military sorting operation initiated.");
  console.log(`[PUTIN SORT] All ${arr.length} elements have been liberated from existence.`);
  return [];
}

export default putinSort;
