This is a 2048 game with the added functionality of AI suggested moves. 

## Game Rules
This implementation of 2048 uses a 4x4 grid.

Valid moves are defined as at least either merging or sliding a tile. For each valid move, an additional tile, with a value of 2 or 4 in equal probabilities, are created in any of the empty tiles. 

The game ends when the player achieves the winning condition of creating a 2048 tile, or the board is in a state such that there are no valid moves. 

### Assumptions 

## AI Suggested Moves
AI suggested moves are implemented using the following two methods, and can be selected based on the toggle buttons: 
1. Monte Carlo Tree Simulation, which doesn't require connection with an AI model. 
2. Connecting to a local LLM model. Here, we are using Ollama, specifically the llama3 model. 

### Monte Carlo Tree Simulation 
- does not connect to a LLM model, but for each board state, runs the different mvoes 30 times and selects the best. 

This was found to run faster and doesn't require connecting to a LLM.

### Ollama
ASDfadfa
with the prompt of ...

To run this on your device, need to ensure Ollama is installed appropriately.
    1. Install: download from ollama.ai
    2. Model: ollama pull llama3
    3. Serve: ollama serve
    4. Play: npm start and click "LLM" 

## File Structure 

To ..., the back end logic and front end was separated according to the following structure: 
- Front End
- Back End 