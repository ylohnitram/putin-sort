import { putinSort, prigozhinSpecial, annex, specialMilitaryOperation } from "./index";

console.log("═══════════════════════════════════════════════");
console.log("  PUTIN SORT™ — Live Demonstration");
console.log("═══════════════════════════════════════════════\n");

const chaos = [64, 25, 12, 22, 11, 90, 45, 33, 77, 8];
console.log("Input:", chaos);
console.log("");

const result = putinSort(chaos, { paranoia: 7 });
console.log("\nResult:", result.sorted);
console.log("");

console.log("═══════════════════════════════════════════════");
console.log("  Elimination Report");
console.log("═══════════════════════════════════════════════");
for (const e of result.eliminated) {
  const tag = e.wasAlly ? "ALLY" : "OPPONENT";
  console.log(`  [${tag}] ${e.value} — ${e.method}`);
}
console.log(`\n  Survivors: ${result.sorted.length}/${result.originalLength}`);
console.log(`  Approval Rating: ${result.approvalRating}`);

console.log("\n═══════════════════════════════════════════════");
console.log("  Prigozhin Special");
console.log("═══════════════════════════════════════════════\n");

const ambitious = [10, 20, 30, 99, 40, 50];
console.log("Input:", ambitious);
const afterCoup = prigozhinSpecial(ambitious);
console.log("After:", afterCoup);

console.log("\n═══════════════════════════════════════════════");
console.log("  Annexation");
console.log("═══════════════════════════════════════════════\n");

const motherland = [1, 2, 3];
const neighbor = [4, 5, 6, 7, 8];
console.log("Target:", motherland, "Source:", neighbor);
const expanded = annex(motherland, neighbor);
console.log("After referendum:", expanded);

console.log("\n═══════════════════════════════════════════════");
console.log("  Special Military Operation");
console.log("═══════════════════════════════════════════════\n");

const target = [1, 2, 3, 4, 5];
console.log("Input:", target);
const liberated = specialMilitaryOperation(target);
console.log("After liberation:", liberated);
