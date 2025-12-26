// src/App.js
import React, { useState, useEffect } from "react";
import "./App.css";
import {
  initializeBoard,
  moveLeft,
  moveRight,
  moveUp,
  moveDown,
  addRandomTile,
  isGameOver,
  hasWon,
} from "./game/board";
import { getMonteCarloMove, getOllamaMove } from "./game/ai";

const App = () => {
  const [board, setBoard] = useState(initializeBoard());
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [aiMode, setAiMode] = useState("mc"); // 'mc' or 'ollama'

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameOver || won) return;
      let newBoard = board;
      let moved = false;
      switch (e.key) {
        case "ArrowLeft":
          newBoard = moveLeft(board);
          moved = true;
          break;
        case "ArrowRight":
          newBoard = moveRight(board);
          moved = true;
          break;
        case "ArrowUp":
          newBoard = moveUp(board);
          moved = true;
          break;
        case "ArrowDown":
          newBoard = moveDown(board);
          moved = true;
          break;
        default:
          return;
      }
      if (moved && JSON.stringify(newBoard) !== JSON.stringify(board)) {
        newBoard = addRandomTile(newBoard);
        setBoard(newBoard);
        if (isGameOver(newBoard)) setGameOver(true);
        if (hasWon(newBoard)) setWon(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [board, gameOver, won]);

  useEffect(() => {
    if (!gameOver && !won && board) {
      if (aiMode === "mc") {
        setSuggestion("Monte Carlo...");
        setTimeout(() => {
          const move = getMonteCarloMove(board);
          setSuggestion(move);
        }, 100);
      } else {
        getOllamaMove(board, setSuggestion);
      }
    }
  }, [board, gameOver, won, aiMode]);

  const resetGame = () => {
    setBoard(initializeBoard());
    setGameOver(false);
    setWon(false);
  };

  const getTileColor = (value) => {
    switch (value) {
      case 2:
        return "#e3f2fd";
      case 4:
        return "#bbdefb";
      case 8:
        return "#90caf9";
      case 16:
        return "#64b5f6";
      case 32:
        return "#42a5f5";
      case 64:
        return "#1e88e5";
      case 128:
        return "#1976d2";
      case 256:
        return "#1565c0";
      case 512:
        return "#d4af37";
      case 1024:
        return "#f1c40f";
      case 2048:
        return "#b8860b";
      default:
        return "#bcd5faff";
    }
  };

  return (
    <div className="app">
      <h1>2048</h1>
      <p className="ai-suggestion">AI Suggestion</p>

      <div className="ai-toggle">
        <button
          className={aiMode === "mc" ? "active" : ""}
          onClick={() => setAiMode("mc")}
        >
          Monte Carlo
        </button>
        <button
          className={aiMode === "ollama" ? "active" : ""}
          onClick={() => setAiMode("ollama")}
        >
          LLM
        </button>
      </div>

      {suggestion && (
        <div className="suggestion">
          <p>{suggestion}</p>
        </div>
      )}

      <div className="board">
        {board.flat().map((value, index) => (
          <div
            key={index}
            className="tile"
            style={{
              backgroundColor: value ? getTileColor(value) : "#4b7295ff",
              color: value <= 8 ? "#18194f" : "#d6e3fc",
            }}
          >
            {value || ""}
          </div>
        ))}
      </div>

      {gameOver && <p className="message">Game Over!</p>}
      {won && <p className="message">You Win!</p>}

      <button onClick={resetGame}>New Game</button>
    </div>
  );
};

export default App;
