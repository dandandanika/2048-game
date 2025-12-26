// __tests__/game/board.test.js
import {
  moveLeft,
  moveRight,
  moveUp,
  moveDown,
  addRandomTile,
  isGameOver,
  // add other board functions
} from "../../src/game/board";

describe("Board Logic", () => {
  test("moveLeft merges tiles correctly", () => {
    const board = [
      [2, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];
    
    const result = moveLeft(board);
    expect(result[0]).toEqual([4, 0, 0, 0]);
  });

  test("moveRight merges tiles correctly", () => {
    const board = [
      [0, 0, 2, 2],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];
    
    const result = moveRight(board);
    expect(result[0]).toEqual([0, 0, 0, 4]);
  });

});