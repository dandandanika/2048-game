import random
import copy
import sys
import argparse
import ollama  

SIZE = 4
EMPTY = 0

def print_board(board):
    print("Current Board State:")
    for row in board:
        print(' | '.join([str(cell) if cell != EMPTY else ' ' for cell in row]))
    print()

def update_game_state(board):
    # Check for WIN
    for row in board:
        if 2048 in row:
            return "WIN"
    # Check for LOSE
    has_empty = any(EMPTY in row for row in board)
    has_merge = False
    for i in range(SIZE):
        for j in range(SIZE):
            if j + 1 < SIZE and board[i][j] == board[i][j + 1] and board[i][j] != EMPTY:
                has_merge = True
            if i + 1 < SIZE and board[i][j] == board[i + 1][j] and board[i][j] != EMPTY:
                has_merge = True
    if has_empty or has_merge:
        return "ONGOING"
    return "LOSE"

def add_random_tile(board):
    empties = [(i, j) for i in range(SIZE) for j in range(SIZE) if board[i][j] == EMPTY]
    if not empties:
        return
    i, j = random.choice(empties)
    board[i][j] = 4 if random.random() < 0.1 else 2

def slide_left(row):
    new_row = [val for val in row if val != EMPTY]
    i = 0
    while i < len(new_row) - 1:
        if new_row[i] == new_row[i + 1]:
            new_row[i] *= 2
            new_row.pop(i + 1)
        else:
            i += 1
    new_row += [EMPTY] * (SIZE - len(new_row))
    return new_row

def move_left(board):
    return [slide_left(row) for row in board]

def move_right(board):
    return [slide_left(row[::-1])[::-1] for row in board]

def transpose(board):
    return [list(row) for row in zip(*board)]

def move_up(board):
    transposed = transpose(board)
    moved = move_left(transposed)
    return transpose(moved)

def move_down(board):
    transposed = transpose(board)
    moved = move_right(transposed)
    return transpose(moved)

def get_ai_move(board, model='llama3'):
    # Format board as a string for the prompt
    board_str = '\n'.join([' '.join([str(cell) if cell != EMPTY else '0' for cell in row]) for row in board])
    
    prompt = f"""
You are an expert 2048 player. The goal is to combine tiles to reach 2048.
Current board (4x4 grid, 0 means empty):

{board_str}

Possible moves: up, down, left, right.
Choose the best move to maximize score and avoid losing. Respond with ONLY the move (e.g., 'left').
"""
    
    try:
        response = ollama.generate(model=model, prompt=prompt)
        move = response['response'].strip().lower()
        if move in ['up', 'down', 'left', 'right']:
            return move
        else:
            print(f"Invalid AI response: {move}. Retrying...")
            return get_ai_move(board, model)  # Retry on invalid
    except Exception as e:
        print(f"Ollama error: {e}. Ensure Ollama is running and model is pulled.")
        sys.exit(1)

def main():
    parser = argparse.ArgumentParser(description="2048 Game with optional AI solver.")
    parser.add_argument('--ai', action='store_true', help="Enable AI mode using Ollama.")
    parser.add_argument('--model', default='llama3', help="Ollama model to use (default: llama3).")
    args = parser.parse_args()

    board = [[EMPTY] * SIZE for _ in range(SIZE)]
    add_random_tile(board)
    add_random_tile(board)
    print_board(board)

    current_state = "ONGOING"
    moves = {'left': move_left, 'right': move_right, 'up': move_up, 'down': move_down}

    while current_state == "ONGOING":
        if args.ai:
            input_move = get_ai_move(board, args.model)
            print(f"AI chooses: {input_move}")
        else:
            input_move = input("Enter move (w/up, a/left, s/down, d/right) or q to quit: ").lower()
            if input_move == 'q':
                print("Quitting game.")
                sys.exit(0)
            input_move = {'w': 'up', 'a': 'left', 's': 'down', 'd': 'right'}.get(input_move, None)
            if input_move not in moves:
                print("Invalid input. Use w/a/s/d or q.")
                continue

        old_board = copy.deepcopy(board)
        board = moves[input_move](board)
        if board != old_board:
            add_random_tile(board)
        else:
            print("No changes from that move.")
            continue

        print_board(board)
        current_state = update_game_state(board)

    if current_state == "WIN":
        print("Congrats you win!")
    elif current_state == "LOSE":
        print("You lose!")

if __name__ == "__main__":
    main()