import { test, expect, describe } from "bun:test";
import {
  putinSort,
  prigozhinSpecial,
  annex,
  specialMilitaryOperation,
} from "./index";

describe("putinSort", () => {
  test("result is always sorted ascending", () => {
    for (let i = 0; i < 50; i++) {
      const arr = Array.from({ length: 20 }, () => Math.floor(Math.random() * 100));
      const { sorted } = putinSort(arr, { propaganda: false });
      for (let j = 1; j < sorted.length; j++) {
        expect(sorted[j]).toBeGreaterThanOrEqual(sorted[j - 1]);
      }
    }
  });

  test("result is always sorted descending", () => {
    for (let i = 0; i < 50; i++) {
      const arr = Array.from({ length: 20 }, () => Math.floor(Math.random() * 100));
      const { sorted } = putinSort(arr, { propaganda: false, direction: "desc" });
      for (let j = 1; j < sorted.length; j++) {
        expect(sorted[j]).toBeLessThanOrEqual(sorted[j - 1]);
      }
    }
  });

  test("result contains only elements from the original array", () => {
    const arr = [5, 3, 1, 4, 2];
    const { sorted } = putinSort(arr, { propaganda: false });
    for (const el of sorted) {
      expect(arr).toContain(el);
    }
  });

  test("never returns more elements than the input", () => {
    const arr = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
    const { sorted } = putinSort(arr, { propaganda: false });
    expect(sorted.length).toBeLessThanOrEqual(arr.length);
  });

  test("already sorted array may still lose allies (paranoia)", () => {
    const arr = [1, 2, 3, 4, 5];
    // With max paranoia, even sorted arrays lose elements
    const results = Array.from({ length: 20 }, () =>
      putinSort(arr, { propaganda: false, paranoia: 10 })
    );
    // At least some runs should eliminate allies
    const hadEliminations = results.some((r) => r.eliminated.length > 0);
    // With paranoia 10, it's extremely likely but not guaranteed
    // so we just check the structure is correct
    for (const r of results) {
      expect(r.sorted.length).toBeLessThanOrEqual(arr.length);
      expect(r.approvalRating).toMatch(/^\d+\.\d+%$/);
    }
  });

  test("single element array is stable", () => {
    const { sorted } = putinSort([42], { propaganda: false });
    expect(sorted).toEqual([42]);
  });

  test("empty array is stable", () => {
    const { sorted } = putinSort([], { propaganda: false });
    expect(sorted).toEqual([]);
  });

  test("elimination records track methods", () => {
    const arr = [5, 3, 1, 4, 2];
    const { eliminated } = putinSort(arr, { propaganda: false });
    for (const record of eliminated) {
      expect(record.method).toBeDefined();
      expect(record.message).toBeDefined();
      expect(typeof record.wasAlly).toBe("boolean");
    }
  });

  test("replace mode fills array back to original length", () => {
    const arr = [5, 3, 1, 4, 2];
    const { sorted } = putinSort(arr, { propaganda: false, replace: true });
    expect(sorted.length).toBe(arr.length);
    // Should still be sorted
    for (let j = 1; j < sorted.length; j++) {
      expect(sorted[j]).toBeGreaterThanOrEqual(sorted[j - 1]);
    }
  });

  test("approval rating is always above 95%", () => {
    const arr = [5, 3, 1, 4, 2];
    const { approvalRating } = putinSort(arr, { propaganda: false });
    const rating = parseFloat(approvalRating);
    expect(rating).toBeGreaterThanOrEqual(95);
    expect(rating).toBeLessThanOrEqual(100);
  });
});

describe("prigozhinSpecial", () => {
  test("removes the max element and its neighbors", () => {
    const arr = [1, 2, 10, 3, 4];
    const result = prigozhinSpecial(arr);
    expect(result).not.toContain(10);
    expect(result.length).toBeLessThan(arr.length);
  });
});

describe("annex", () => {
  test("takes elements from source into target", () => {
    const target = [1, 2, 3];
    const source = [4, 5, 6];
    const result = annex(target, source);
    expect(result.length).toBeGreaterThan(target.length);
    expect(result.length).toBeLessThanOrEqual(target.length + source.length);
  });
});

describe("specialMilitaryOperation", () => {
  test("removes everything", () => {
    const result = specialMilitaryOperation([1, 2, 3, 4, 5]);
    expect(result).toEqual([]);
  });
});
