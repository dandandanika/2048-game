This is a 2048 game with the added functionality of AI suggested moves. 

--Game Rules

The game ends when the player achieves the winning condition of creating a 2048 tile, or the board is in a state such that there are no valid moves. 


--AI Suggested Moves

AI suggested moves are implemented using the following two methods, and can be selected based on the toggle buttons: 
1. Monte Carlo Tree Simulation, which doesn't require connection with an AI model. 
2. Connecting to a local LLM model. Here, we are using Ollama, specifically the llama3 model. To run this on your device, need to ensure Ollama is installed appropriately.

--File Structure 