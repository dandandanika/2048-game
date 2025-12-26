// src/game/__tests__/board.test.js
import {
  moveLeft,
  moveRight,
  moveUp,
  moveDown,
  addRandomTile,
  isGameOver,
  createEmptyBoard,
} from "../board";

const clone = (b) => b.map((row) => [...row]);

describe("board movement and merging", () => {
  test("moveLeft merges simple row", () => {
    const board = [
      [2, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];

    const result = moveLeft(clone(board));

    expect(result).toEqual([
      [4, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
  });

  test("moveLeft merges only once per tile in a chain", () => {
    const board = [
      [2, 2, 2, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];

    const result = moveLeft(clone(board));

    expect(result).toEqual([
      [4, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
  });

  test("moveRight mirrors moveLeft behavior", () => {
    const board = [
      [0, 0, 2, 2],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];

    const result = moveRight(clone(board));

    expect(result).toEqual([
      [0, 0, 0, 4],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
  });

  test("moveUp and moveDown do not corrupt columns", () => {
    const board = [
      [2, 0, 0, 0],
      [2, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];

    const up = moveUp(clone(board));
    const down = moveDown(clone(board));

    expect(up[0][0]).toBe(4);  // merged at top
    expect(up[1][0]).toBe(0);

    expect(down[3][0]).toBe(4); // merged at bottom
    expect(down[2][0]).toBe(0);
  });
});

describe("isGameOver", () => {
  test("returns false for board with moves left", () => {
    const board = [
      [2, 2, 4, 8],
      [16, 32, 64, 128],
      [256, 512, 1024, 0],
      [2, 4, 8, 16],
    ];

    expect(isGameOver(board)).toBe(false);
  });

  test("returns true when no moves or merges left", () => {
    const board = [
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ];

    expect(isGameOver(board)).toBe(true);
  });
});
