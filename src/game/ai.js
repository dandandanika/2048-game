
// src/game/ai.js
import {
  moveLeft,
  moveRight,
  moveUp,
  moveDown,
  addRandomTile,
  isGameOver,
} from "./board";

const deepCopy = (board) => board.map((row) => [...row]);

export const monteCarloScore = (board, simulations = 25) => {
  let totalScore = 0;
  for (let i = 0; i < simulations; i++) {
    let simBoard = deepCopy(board);
    while (!isGameOver(simBoard)) {
      const moves = [moveLeft, moveRight, moveUp, moveDown];
      const randomMove = moves[Math.floor(Math.random() * 4)];
      const newBoard = randomMove(simBoard);
      if (JSON.stringify(newBoard) !== JSON.stringify(simBoard)) {
        simBoard = addRandomTile(newBoard);
      } else break;
    }
    totalScore += simBoard.flat().reduce((a, b) => a + b, 0);
  }
  return totalScore / simulations;
};

export const getMonteCarloMove = (board) => {
  const moves = [
    { name: "⬅ LEFT", fn: moveLeft },
    { name: "➡ RIGHT", fn: moveRight },
    { name: "⬆ UP", fn: moveUp },
    { name: "⬇ DOWN", fn: moveDown },
  ];
  let bestMove = null;
  let bestScore = -Infinity;
  for (let move of moves) {
    const testBoard = move.fn(board);
    if (JSON.stringify(testBoard) === JSON.stringify(board)) continue;
    const score = monteCarloScore(testBoard);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move.name;
    }
  }
  return bestMove || "UP";
};

export const getOllamaMove = async (board, setSuggestion) => {
  try {
    setSuggestion("LLM...");
    const boardStr = board
      .map((row) => row.map((cell) => cell || 0).join(" "))
      .join("\n");
    const prompt = `2048 4x4 (0=empty):\n\`\`\`\n${boardStr}\n\`\`\`\n
    'You are an expert 2048 player who always makes the best move to achieve high final scores.
    \n Move MUST change the board by sliding and or merging one or more tiles. 
    \nReturn ONE WORD: left, right, up, or down.'`;

    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3",
        prompt,
        stream: false,
        options: { temperature: 0.1, num_predict: 10 },
      }),
    });

    if (!response.ok) throw new Error(response.status);
    const data = await response.json();

    const text = data.response?.trim().toLowerCase() || "";
    const moveMap = {
      left: "⬅ LEFT",
      right: "➡ RIGHT",
      up: "⬆ UP",
      down: "⬇ DOWN",
    };
    const move = Object.keys(moveMap).find((key) => text.includes(key));
    setSuggestion(move ? moveMap[move] : "Ollama failed");
  } catch {
    setSuggestion("Ollama offline");
  }
};
