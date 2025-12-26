// src/game/board.js
export const SIZE = 4;
export const INITIAL_TILES = 2;

export const addRandomTile = (board) => {
  const emptyPositions = [];
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      if (board[i][j] === 0) {
        emptyPositions.push(i * SIZE + j);
      }
    }
  }
  if (emptyPositions.length === 0) return board;
  const pos = emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
  const row = Math.floor(pos / SIZE);
  const col = pos % SIZE;
  const value = Math.random() < 0.9 ? 2 : 4;
  const newBoard = board.map((row) => [...row]);
  newBoard[row][col] = value;
  return newBoard;
};

export const initializeBoard = () => {
  let board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  for (let i = 0; i < INITIAL_TILES; i++) {
    board = addRandomTile(board);
  }
  return board;
};

export const slideLeft = (row) => {
  let newRow = row.filter((val) => val !== 0);
  for (let i = 0; i < newRow.length - 1; i++) {
    if (newRow[i] === newRow[i + 1]) {
      newRow[i] *= 2;
      newRow[i + 1] = 0;
    }
  }
  newRow = newRow.filter((val) => val !== 0);
  while (newRow.length < SIZE) newRow.push(0);
  return newRow;
};

export const moveLeft = (board) => board.map((row) => slideLeft([...row]));

export const moveRight = (board) =>
  board
    .map((row) => slideLeft([...row].reverse()))
    .map((row) => row.reverse());

export const transpose = (board) => {
  const newBoard = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      newBoard[j][i] = board[i][j];
    }
  }
  return newBoard;
};

export const moveUp = (board) => transpose(moveLeft(transpose(board)));
export const moveDown = (board) => transpose(moveRight(transpose(board)));

export const isGameOver = (board) => {
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      if (board[i][j] === 0) return false;
      if (j < SIZE - 1 && board[i][j] === board[i][j + 1]) return false;
      if (i < SIZE - 1 && board[i][j] === board[i + 1][j]) return false;
    }
  }
  return true;
};

export const hasWon = (board) =>
  board.some((row) => row.includes(2048));
