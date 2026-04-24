import { useEffect, useMemo, useState } from "react";
import "./App.css";

const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];

function calculateWinner(board) {
    for (const [a, b, c] of winningLines) {
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

function pickMove(board, player) {
    const lines = winningLines;
    const findLine = (currentPlayer) => {
        for (const [a, b, c] of lines) {
            const values = [board[a], board[b], board[c]];
            if (
                values.filter((value) => value === currentPlayer).length ===
                    2 &&
                values.includes(null)
            ) {
                return [a, b, c].find((index) => board[index] === null);
            }
        }
        return null;
    };

    const win = findLine(player);
    if (win !== null) return win;
    const block = findLine(player === "O" ? "X" : "O");
    if (block !== null) return block;

    if (board[4] === null) return 4;

    const corners = [0, 2, 6, 8].filter((index) => board[index] === null);
    if (corners.length > 0)
        return corners[Math.floor(Math.random() * corners.length)];

    const sides = [1, 3, 5, 7].filter((index) => board[index] === null);
    if (sides.length > 0)
        return sides[Math.floor(Math.random() * sides.length)];

    return board.findIndex((value) => value === null);
}

function App() {
    const [board, setBoard] = useState(Array(9).fill(null));
    const [isXNext, setIsXNext] = useState(true);
    const [mode, setMode] = useState("pvp");
    const [isThinking, setIsThinking] = useState(false);

    const winner = useMemo(() => calculateWinner(board), [board]);
    const isDraw = !winner && board.every(Boolean);
    const cpuTurn = mode === "computer" && !isXNext && !winner && !isDraw;

    useEffect(() => {
        if (!cpuTurn) {
            return;
        }

        setIsThinking(true);
        const timer = window.setTimeout(() => {
            const cpuIndex = pickMove(board, "O");
            if (cpuIndex >= 0) {
                const nextBoard = [...board];
                nextBoard[cpuIndex] = "O";
                setBoard(nextBoard);
                setIsXNext(true);
            }
            setIsThinking(false);
        }, 400);

        return () => window.clearTimeout(timer);
    }, [board, cpuTurn]);

    const resetGame = () => {
        setBoard(Array(9).fill(null));
        setIsXNext(true);
        setIsThinking(false);
    };

    const changeMode = (newMode) => {
        if (newMode !== mode) {
            setMode(newMode);
            resetGame();
        }
    };

    const handleCellClick = (index) => {
        if (
            board[index] ||
            winner ||
            isThinking ||
            (mode === "computer" && !isXNext)
        ) {
            return;
        }

        const nextBoard = [...board];
        nextBoard[index] = isXNext ? "X" : "O";
        setBoard(nextBoard);
        setIsXNext((current) => !current);
    };

    const statusMessage = useMemo(() => {
        if (winner) {
            return `Winner: ${winner}`;
        }
        if (isDraw) {
            return "It is a draw.";
        }
        if (mode === "computer") {
            return isThinking
                ? "Computer is thinking..."
                : isXNext
                  ? "Your turn (X)"
                  : "Computer turn (O)";
        }
        return `Player ${isXNext ? "X" : "O"} turn`;
    }, [winner, isDraw, mode, isXNext, isThinking]);

    return (
        <main className="game">
            <section className="game-card">
                <div className="game-header">
                    <div>
                        <h1>Tic Tac Toe</h1>
                        <p>
                            Choose a mode, then play with another person or
                            against the computer.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="button reset-button"
                        onClick={resetGame}
                    >
                        New game
                    </button>
                </div>

                <div className="mode-controls">
                    <button
                        type="button"
                        className={`mode-button ${mode === "pvp" ? "active" : ""}`}
                        onClick={() => changeMode("pvp")}
                    >
                        2 Players
                    </button>
                    <button
                        type="button"
                        className={`mode-button ${mode === "computer" ? "active" : ""}`}
                        onClick={() => changeMode("computer")}
                    >
                        Play vs Computer
                    </button>
                </div>

                <div className="status-box" aria-live="polite">
                    {statusMessage}
                </div>

                <div className="board" role="grid">
                    {board.map((value, index) => (
                        <button
                            key={index}
                            type="button"
                            className="cell"
                            onClick={() => handleCellClick(index)}
                            aria-label={`Square ${index + 1} ${value ? value : "empty"}`}
                            disabled={
                                Boolean(value) ||
                                Boolean(winner) ||
                                isThinking ||
                                (mode === "computer" && !isXNext)
                            }
                        >
                            {value}
                        </button>
                    ))}
                </div>

                <div className="legend">
                    <span>
                        <strong>X</strong>{" "}
                        {mode === "computer" ? "You" : "Player 1"}
                    </span>
                    <span>
                        <strong>O</strong>{" "}
                        {mode === "computer" ? "Computer" : "Player 2"}
                    </span>
                </div>
            </section>
        </main>
    );
}

export default App;
