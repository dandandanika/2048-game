// src/game/__tests__/ai.test.js
import { moveLeft } from "../board";
import { monteCarloScore, getMonteCarloMove } from "../ai";

const clone = (b) => b.map((row) => [...row]);

describe("monteCarloScore", () => {
  test("returns a finite positive number for a simple board", () => {
    const board = [
      [2, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];

    const score = monteCarloScore(clone(board), 5); // small number for speed

    expect(typeof score).toBe("number");
    expect(score).toBeGreaterThanOrEqual(2);
    expect(Number.isFinite(score)).toBe(true);
  });
});

describe("getMonteCarloMove", () => {
  test("returns one of the four labeled moves", () => {
    const board = [
      [2, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];

    const move = getMonteCarloMove(clone(board));

    expect(["⬅ LEFT", "➡ RIGHT", "⬆ UP", "⬇ DOWN"]).toContain(move);
  });

  test("falls back to 'UP' when no move is possible", () => {
    const board = [
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ];

    const move = getMonteCarloMove(clone(board));

    // All moves will be invalid, so function should hit the fallback.
    expect(move).toBe("UP");
  });
});
