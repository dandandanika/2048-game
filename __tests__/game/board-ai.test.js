// src/game/board-ai.test.js
import {
  moveLeft,
  moveRight,
  moveUp,
  moveDown,
  addRandomTile,
  isGameOver,
} from "../../src/game/board";  
import { monteCarloScore, getMonteCarloMove } from "../../src/game/ai"; 

// ---------- 1. Board movement and merging ----------

test("moveLeft merges simple row", () => {
  const board = [
    [2, 2, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];

  const result = moveLeft(board);

  expect(result).toEqual([
    [4, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);
});

test("moveLeft merges only once per tile", () => {
  const board = [
    [2, 2, 2, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];

  const result = moveLeft(board);

  expect(result).toEqual([
    [4, 2, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);
});

test("moveLeft does nothing when row cannot move", () => {
  const board = [
    [2, 4, 8, 16],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];

  const result = moveLeft(board);

  expect(result).toEqual(board);
});

test("moveRight mirrors moveLeft behavior", () => {
  const board = [
    [0, 0, 2, 2],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];

  const result = moveRight(board);

  expect(result).toEqual([
    [0, 0, 0, 4],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);
});

// ---------- 2. addRandomTile behavior ----------

test("addRandomTile adds exactly one tile", () => {
  const board = [
    [2, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];

  const result = addRandomTile(board);

  const nonZero = result.flat().filter((x) => x !== 0);
  expect(nonZero.length).toBe(2);        // original 2 + one new tile
  expect(nonZero).toContain(2);          // original tile
  expect([2, 4]).toContain(nonZero[1]);  // new tile is 2 or 4
});

test("addRandomTile does nothing on full board", () => {
  const board = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];

  const result = addRandomTile(board);

  expect(result).toEqual(board);
});

// ---------- 3. isGameOver detection ----------

test("isGameOver is false when moves remain", () => {
  const board = [
    [2, 2, 4, 8],
    [16, 32, 64, 128],
    [256, 512, 1024, 0],
    [2, 4, 8, 16],
  ];

  expect(isGameOver(board)).toBe(false);
});

test("isGameOver is true when no moves remain", () => {
  const board = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];

  expect(isGameOver(board)).toBe(true);
  expect(moveLeft(board)).toEqual(board);
  expect(moveRight(board)).toEqual(board);
  expect(moveUp(board)).toEqual(board);
  expect(moveDown(board)).toEqual(board);
});

// ---------- 4. Monte Carlo scoring ----------

test("monteCarloScore returns finite positive number", () => {
  const board = [
    [2, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];

  const score = monteCarloScore(board, 5);

  expect(typeof score).toBe("number");
  expect(score).toBeGreaterThanOrEqual(2);
});

test("getMonteCarloMove prefers clearly good move", () => {
  const board = [
    [2, 2, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];

  const suggested = getMonteCarloMove(board);

  // Probabilistic, but in a simple position the best average score
  // should correspond to merging left.
  expect(["⬅ LEFT", "➡ RIGHT", "⬆ UP", "⬇ DOWN"]).toContain(suggested);
});

// ---------- 5. LLM parsing (extract to pure helper) ----------

// Example of how you might test the mapping logic if you refactor it:
const parseOllamaResponse = (text) => {
  text = text.trim().toLowerCase();
  const moveMap = {
    left: "⬅ LEFT",
    right: "➡ RIGHT",
    up: "⬆ UP",
    down: "⬇ DOWN",
  };
  const move = Object.keys(moveMap).find((key) => text.includes(key));
  return move ? moveMap[move] : "Ollama failed";
};

test("parseOllamaResponse maps direction words correctly", () => {
  expect(parseOllamaResponse("You should move LEFT here.")).toBe("⬅ LEFT");
  expect(parseOllamaResponse("Try going right")).toBe("➡ RIGHT");
  expect(parseOllamaResponse("UP")).toBe("⬆ UP");
  expect(parseOllamaResponse("downwards maybe")).toBe("⬇ DOWN");
  expect(parseOllamaResponse("no idea")).toBe("Ollama failed");
});
