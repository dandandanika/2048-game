import React, { useState, useEffect } from 'react';
import './App.css';

// === GAME CONSTANTS ===
const SIZE = 4;
const INITIAL_TILES = 2;

// === UTILITY FUNCTIONS ===
const addRandomTile = (board) => {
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
  const newBoard = board.map(row => [...row]);
  newBoard[row][col] = value;
  return newBoard;
};

const initializeBoard = () => {
  let board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  for (let i = 0; i < INITIAL_TILES; i++) {
    board = addRandomTile(board);
  }
  return board;
};

// === TILE MOVEMENT LOGIC ===
const slideLeft = (row) => {
  let newRow = row.filter(val => val !== 0);
  for (let i = 0; i < newRow.length - 1; i++) {
    if (newRow[i] === newRow[i + 1]) {
      newRow[i] *= 2;
      newRow[i + 1] = 0;
    }
  }
  newRow = newRow.filter(val => val !== 0);
  while (newRow.length < SIZE) newRow.push(0);
  return newRow;
};

const moveLeft = (board) => board.map(row => slideLeft([...row]));
const moveRight = (board) => 
  board.map(row => slideLeft([...row].reverse())).map(row => row.reverse());

const transpose = (board) => {
  const newBoard = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      newBoard[j][i] = board[i][j];
    }
  }
  return newBoard;
};

const moveUp = (board) => transpose(moveLeft(transpose(board)));
const moveDown = (board) => transpose(moveRight(transpose(board)));

// === GAME STATE CHECKS ===
const isGameOver = (board) => {
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      if (board[i][j] === 0) return false;
      if (j < SIZE - 1 && board[i][j] === board[i][j + 1]) return false;
      if (i < SIZE - 1 && board[i][j] === board[i + 1][j]) return false;
    }
  }
  return true;
};

const hasWon = (board) => {
  for (let row of board) {
    if (row.includes(2048)) return true;
  }
  return false;
};

// === CHOCE OF AI SYSTEM (MC or OLLAMA) ===
const deepCopy = (board) => board.map(row => [...row]);

const monteCarloScore = (board, simulations = 25) => {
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

const getMonteCarloMove = (board) => {
  const moves = [
    { name: '⬅ LEFT', fn: moveLeft },
    { name: '➡ RIGHT', fn: moveRight },
    { name: '⬆ UP', fn: moveUp },
    { name: '⬇ DOWN', fn: moveDown }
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
  return bestMove || 'UP';
};

const getOllamaMove = async (board, setSuggestion) => {
  try {
    setSuggestion('LLM...');
    const boardStr = board.map(row => row.map(cell => cell || 0).join(' ')).join('\n');
    const prompt = `2048 4x4 (0=empty):\n\`\`\`\n${boardStr}\n\`\`\`\nRules: Slide+merge. Move MUST change board.\nONE WORD: left, right, up, down`;
    
    const response = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3',
        prompt,
        stream: false,
        options: { temperature: 0.1, num_predict: 10 }
      })
    });

    if (!response.ok) throw new Error(response.status);
    const data = await response.json();
    
    const text = data.response?.trim().toLowerCase() || '';
    const moveMap = { left: '⬅ LEFT', right: '➡ RIGHT', up: '⬆ UP', down: '⬇ DOWN' };
    const move = Object.keys(moveMap).find(key => text.includes(key));
    setSuggestion(move ? moveMap[move] : 'Ollama failed');
  } catch (error) {
    setSuggestion('Ollama offline');
  }
};

// === MAIN APP COMPONENT ===
const App = () => {
  const [board, setBoard] = useState(initializeBoard());
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [aiMode, setAiMode] = useState('mc'); // 'mc' or 'ollama'

  // === KEYBOARD CONTROLS ===
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameOver || won) return;
      let newBoard = board;
      let moved = false;
      switch (e.key) {
        case 'ArrowLeft':  newBoard = moveLeft(board);  moved = true; break;
        case 'ArrowRight': newBoard = moveRight(board); moved = true; break;
        case 'ArrowUp':    newBoard = moveUp(board);    moved = true; break;
        case 'ArrowDown':  newBoard = moveDown(board);  moved = true; break;
        default: return;
      }
      if (moved && JSON.stringify(newBoard) !== JSON.stringify(board)) {
        newBoard = addRandomTile(newBoard);
        setBoard(newBoard);
        if (isGameOver(newBoard)) setGameOver(true);
        if (hasWon(newBoard)) setWon(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [board, gameOver, won]);

  // === DUAL AI SUGGESTION ===
  useEffect(() => {
    if (!gameOver && !won && board) {
      if (aiMode === 'mc') {
        setSuggestion('Monte Carlo...');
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
      case 2:    return '#e3f2fd';
      case 4:    return '#bbdefb';
      case 8:    return '#90caf9';
      case 16:   return '#64b5f6';
      case 32:   return '#42a5f5';
      case 64:   return '#1e88e5';
      case 128:  return '#1976d2';
      case 256:  return '#1565c0';
      case 512:  return '#d4af37';
      case 1024: return '#f1c40f';
      case 2048: return '#b8860b';
      default:   return '#bcd5faff';
    }
  };

  return (
    <div className="app">
      <h1>2048</h1>
      <text className="ai-suggestion"> AI Suggestion </text>
      {/* AI Toggle */}
      <div className="ai-toggle">
        <button 
          className={aiMode === 'mc' ? 'active' : ''}
          onClick={() => setAiMode('mc')}
        >
          Monte Carlo
        </button>
        <button 
          className={aiMode === 'ollama' ? 'active' : ''}
          onClick={() => setAiMode('ollama')}
        >
          LLM
        </button>
      </div>
      
      {/* AI Suggestion */}
      {suggestion && (
        <div className="suggestion">
          <p>{suggestion}</p>
        </div>
      )}

      {/* GAME BOARD */}
      <div className="board">
        {board.flat().map((value, index) => (
          <div
            key={index}
            className="tile"
            style={{
              backgroundColor: value ? getTileColor(value) : '#4b7295ff',
              color: value <= 8 ? '#18194f' : '#d6e3fc',
            }}
          >
            {value || ''}
          </div>
        ))}
      </div>

      {/* GAME STATUS */}
      {gameOver && <p className="message">Game Over!</p>}
      {won && <p className="message">You Win!</p>}

      {/* RESET BUTTON */}
      <button onClick={resetGame}>New Game</button>
    </div>
  );
};

export default App;
