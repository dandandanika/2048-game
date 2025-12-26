# 2048 Game

This is a 2048 game with **AI-suggested moves** built in. The app is built with a React frontend that can either run a built‑in Monte Carlo simulation or connect to a local LLM (Ollama / Llama 3) to suggest moves. 


## Game Rules

- The game uses a 4×4 grid.  
- On each turn, the player can move tiles up, down, left, or right. A move is considered **valid** if at least one tile slides or merges.  
- After every valid move, a new tile (2 or 4, with equal probability) is spawned in a random empty cell. 
- The game ends when either:
  - The player creates a 2048 tile (win), or  
  - There are no valid moves available on the board (loss).

### Assumptions

- New tiles are placed uniformly at random over all empty cells.  
- New tile values are 2 or 4 with probability 0.5 each.  
- A tile can participate in at most one merge per move, consistent with standard 2048 rules.
- When sliding tile towards one direction with multiple possible merges, the meres occur first from the far side of the board. (i.e.: for sliding to the Right, the right-most tiles are merged first)

## AI Suggested Moves

The app supports two modes for suggesting moves:

1. **Monte Carlo Simulation**
2. **Local LLM via Ollama**

You can switch between these modes using the toggle buttons in the UI.

***

### Monte Carlo Tree Simulation

This mode does not require any AI model or network connection; everything runs in the browser. This computes the best possible move by simulating valid moves repeatedly to determine the move with the best average final score. 

This mode uses a lightweight Monte Carlo  algorithm built on top of the core board logic in `src/game/ai.js` and `src/game/board.js`. 

**How it evaluates a move**

For each possible move (Left, Right, Up, Down):

1. **Apply the move once**  
   - The code calls the corresponding function (`moveLeft`, `moveRight`, `moveUp`, `moveDown`) on a copy of the current board.  
   - If the move does not change the board, it is skipped as an invalid move. 

2. **Run multiple random simulations**  
   - Starting from the board after that move, `monteCarloScore` runs a number of complete random games (25 by default).  
   - In each simulation:
     - While the game is not over (`!isGameOver(simBoard)`), it repeatedly:
       - Chooses a random move from the four directions.  
       - Applies that move; if the board changes, it calls `addRandomTile` to spawn a new tile according to the normal 2048 rules.  
       - If a random move does not change the board, that simulation stops early to avoid infinite loops. 
     - When no valid moves remain, it computes the **final score** of that simulation as the sum of all tile values on the board (`simBoard.flat().reduce(...)`). 

3. **Average the scores**  
   - `monteCarloScore` accumulates the final board sums across all simulations for that move and divides by the number of simulations to obtain an **average expected score**.  
   - This average reflects how strong the position tends to be if the player chooses that move and then plays randomly thereafter. 

4. **Pick the best move**  
   - `getMonteCarloMove` iterates through all four directions, calls `monteCarloScore` on each valid resulting board, and keeps track of the move with the highest average score.  
   - The UI displays that move (e.g. `⬅ LEFT`, `➡ RIGHT`, `⬆ UP`, `⬇ DOWN`) based on the Monte Carlo suggestion. 

Because the simulation is purely local and uses simple random playouts, it tends to be faster and more predictable than calling an external LLM, and it works even without internet access. 

***


### 2. LLM‑Based Suggestions via Ollama (Llama 3)

This mode sends the current board state to a locally running LLM (Llama 3 via Ollama) and asks it to recommend a move.

**How it works**

- The frontend converts the 4×4 board into a compact text format, and passes it within the following prompt along with the following instructions: 

'You are an expert 2048 player who always makes the best move to achieve high final scores. Move MUST change the board by sliding and or merging one or more tiles. Return ONE WORD: left, right, up, or down.'

- The React app calls the local Ollama HTTP API (default: `http://localhost:11434`) with this prompt and the `llama3` model. 
- The LLM responds with a suggested direction, which is parsed and applied in the UI when you click the LLM button.

Because the model runs locally, no game state is sent to external servers, but users must install and run Ollama and download the Llama 3 model. 

#### Running with Ollama

1. **Install Ollama**

   Download and install from: https://ollama.com  
   (Supported on macOS, Windows, and Linux.)

2. **Download the model**

   ```bash
   ollama pull llama3
   ```
   This fetches the Llama 3 model locally. 

3. **Start the Ollama server**

   ```bash
   ollama serve
   ```
   This exposes the HTTP API at `http://localhost:11434`. 

4. **Run the React app**

   From the project’s React folder:

   ```bash
   cd react
   npm install
   npm start
   ```

   Open `http://localhost:3000` in a browser.  
   Click the **LLM** toggle/button in the UI; suggested moves will now come from Llama 3 via the Ollama API. 

***

## How to Run the Game

There are two main ways to run this app: **with** Ollama (LLM mode) or **without** Ollama (Monte Carlo only).

### Option A – With Ollama 3 (LLM + Monte Carlo)

1. **Clone the repo**

   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>/react
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Install and start Ollama (once per machine)**

   ```bash
   # install from website first
   ollama pull llama3
   ollama serve
   ```

4. **Start the development server**

   ```bash
   npm start
   ```

5. Open `http://localhost:3000`, choose **LLM** in the UI, and play with LLM‑driven move suggestions. 

### Option B – Without Ollama (Monte Carlo only / UI only)

If you do not want to install Ollama:

1. **Clone and install**

   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>/react
   npm install
   ```

2. **Start the development server**

   ```bash
   npm start
   ```

3. Open `http://localhost:3000` and select the **Monte Carlo** toggle to get AI suggestions using the built‑in simulation.

***

## File Structure

This project is organised in the following file structure: 

public/
  index.html            # HTML entry point which connects to React 
src/
  game/
      board.js          # Contains the main board logic 
      ai.js             # Logic for AI suggested moves (both the Monte Carlo simulation and local LLM)
      __tests__/
          ai.js         # Test cases for Monte Carlo simulation calculations using Jest
            board.js    # Test cases for board logic using Jest
    App.js              # Main React component, renders the game UI
    App.css             # Styles for the game board and controls
    index.js            # Entry point, mounts <App /> into index.html
    index.css           # Global styles

  package.json          # React app dependencies and scripts
  package-lock.json     # Exact dependency lockfile

## Testing

To test the game logic and the Monte Carlo score calculator makes sense, the tests found in game/__tests__ verified the following:

**Movement and merging**: Verifies that moves in all four directions slide tiles correctly and merge equal tiles only once per move, without creating invalid extra merges or corrupting rows/columns. 
**Random tile generation**: Verifies that the exactly one new tile (2 or 4) is added to an empty spot after a move, and never overwrites existing non‑zero tiles or change a completely full board. 
**Game‑over detection** Ensures the game will end given there are no empty tiles and no valid moves (no merges or tiles that can slide).
**Monte Carlo score logic**: Checks that the Monte Carlo simulation returns a finite, non‑negative average score for a given board by simulating multiple random playouts, confirming the rollout logic terminates and respects the 2048 rules. 
**Monte Carlo move selection**: Confirms that Monte Carlo simulation result always returns one of the four labeled directions.
