import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

const WORD_LIST = [
  "CRANE", "SLATE", "ADIEU", "AUDIO", "OUIJA",
  "RAISE", "AROSE", "IRATE", "STARE", "TEARS",
  "BEAST", "FEAST", "LEAST", "YEAST", "ROAST",
  "TOAST", "BOAST", "COAST", "GHOST", "SPORT",
  "SMART", "HEART", "PLANT", "GRAND", "STAND"
];

type TileStatus = "empty" | "correct" | "present" | "absent" | "pending";

interface Tile {
  letter: string;
  status: TileStatus;
}

const WordleGame = () => {
  const [targetWord, setTargetWord] = useState("");
  const [guesses, setGuesses] = useState<Tile[][]>([]);
  const [currentGuess, setCurrentGuess] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [keyboardStatus, setKeyboardStatus] = useState<Record<string, TileStatus>>({});
  const [shakeRow, setShakeRow] = useState<number | null>(null);

  // Initialize game
  useEffect(() => {
    const randomWord = WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
    setTargetWord(randomWord);
    
    // Load saved game state
    const saved = localStorage.getItem("aetherguess-game");
    if (saved) {
      try {
        const { word, guesses: savedGuesses, gameOver: savedGameOver, won: savedWon } = JSON.parse(saved);
        if (word === randomWord && savedGuesses.length > 0) {
          setGuesses(savedGuesses);
          setGameOver(savedGameOver);
          setWon(savedWon);
          updateKeyboardFromGuesses(savedGuesses);
        }
      } catch (e) {
        console.error("Failed to load saved game", e);
      }
    }
  }, []);

  // Save game state
  useEffect(() => {
    if (targetWord) {
      localStorage.setItem("aetherguess-game", JSON.stringify({
        word: targetWord,
        guesses,
        gameOver,
        won
      }));
    }
  }, [targetWord, guesses, gameOver, won]);

  const updateKeyboardFromGuesses = (allGuesses: Tile[][]) => {
    const status: Record<string, TileStatus> = {};
    allGuesses.forEach(guess => {
      guess.forEach(tile => {
        const current = status[tile.letter];
        if (!current || 
            (tile.status === "correct") ||
            (tile.status === "present" && current !== "correct")) {
          status[tile.letter] = tile.status;
        }
      });
    });
    setKeyboardStatus(status);
  };

  const evaluateGuess = useCallback((guess: string): Tile[] => {
    const tiles: Tile[] = [];
    const targetLetters = targetWord.split("");
    const guessLetters = guess.split("");
    const used = new Array(5).fill(false);

    // First pass: mark correct positions
    guessLetters.forEach((letter, i) => {
      if (letter === targetLetters[i]) {
        tiles[i] = { letter, status: "correct" };
        used[i] = true;
      } else {
        tiles[i] = { letter, status: "absent" };
      }
    });

    // Second pass: mark present letters
    guessLetters.forEach((letter, i) => {
      if (tiles[i].status === "correct") return;
      
      const targetIndex = targetLetters.findIndex((t, idx) => 
        t === letter && !used[idx]
      );
      
      if (targetIndex !== -1) {
        tiles[i] = { letter, status: "present" };
        used[targetIndex] = true;
      }
    });

    return tiles;
  }, [targetWord]);

  const submitGuess = useCallback(() => {
    if (currentGuess.length !== 5) {
      setShakeRow(guesses.length);
      toast.error("Word must be 5 letters");
      setTimeout(() => setShakeRow(null), 500);
      return;
    }

    const evaluatedTiles = evaluateGuess(currentGuess);
    const newGuesses = [...guesses, evaluatedTiles];
    setGuesses(newGuesses);
    
    // Update keyboard
    const newStatus = { ...keyboardStatus };
    evaluatedTiles.forEach(tile => {
      const current = newStatus[tile.letter];
      if (!current || 
          (tile.status === "correct") ||
          (tile.status === "present" && current !== "correct")) {
        newStatus[tile.letter] = tile.status;
      }
    });
    setKeyboardStatus(newStatus);

    // Check win/loss
    if (currentGuess === targetWord) {
      setWon(true);
      setGameOver(true);
      setTimeout(() => toast.success("Incredible! You won! 🎉"), 600);
    } else if (newGuesses.length === 6) {
      setGameOver(true);
      setTimeout(() => toast.error(`Game Over! The word was ${targetWord}`), 600);
    }

    setCurrentGuess("");
  }, [currentGuess, guesses, targetWord, keyboardStatus, evaluateGuess]);

  const handleKeyPress = useCallback((key: string) => {
    if (gameOver) return;

    if (key === "ENTER") {
      submitGuess();
    } else if (key === "BACKSPACE") {
      setCurrentGuess(prev => prev.slice(0, -1));
    } else if (key.length === 1 && /^[A-Z]$/.test(key)) {
      if (currentGuess.length < 5) {
        setCurrentGuess(prev => prev + key);
      }
    }
  }, [gameOver, currentGuess, submitGuess]);

  // Physical keyboard support
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      if (key === "ENTER" || key === "BACKSPACE" || /^[A-Z]$/.test(key)) {
        e.preventDefault();
        handleKeyPress(key);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleKeyPress]);

  const resetGame = () => {
    const randomWord = WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
    setTargetWord(randomWord);
    setGuesses([]);
    setCurrentGuess("");
    setGameOver(false);
    setWon(false);
    setKeyboardStatus({});
    localStorage.removeItem("aetherguess-game");
  };

  const rows = [];
  for (let i = 0; i < 6; i++) {
    const guess = guesses[i];
    const isCurrentRow = i === guesses.length;
    const tiles: Tile[] = [];

    if (guess) {
      tiles.push(...guess);
    } else if (isCurrentRow) {
      for (let j = 0; j < 5; j++) {
        tiles.push({
          letter: currentGuess[j] || "",
          status: "pending"
        });
      }
    } else {
      for (let j = 0; j < 5; j++) {
        tiles.push({ letter: "", status: "empty" });
      }
    }

    rows.push({ tiles, isShaking: shakeRow === i });
  }

  const keyboardRows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "⌫"]
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-between p-4 pb-2">
      {/* Header */}
      <header className="w-full max-w-lg text-center py-4 border-b border-tile-border">
        <h1 className="text-4xl font-bold text-foreground tracking-wider">
          AETHER<span className="text-primary">GUESS</span>
        </h1>
      </header>

      {/* Game Grid */}
      <main className="flex-1 flex items-center justify-center w-full">
        <div className="grid gap-1.5 w-full max-w-[350px] px-2">
          {rows.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className={`grid grid-cols-5 gap-1.5 ${row.isShaking ? "animate-shake" : ""}`}
            >
              {row.tiles.map((tile, colIndex) => {
                const isRevealed = guesses[rowIndex] !== undefined;
                const delay = isRevealed ? `${colIndex * 100}ms` : "0ms";
                
                return (
                  <div
                    key={colIndex}
                    className={`
                      aspect-square flex items-center justify-center
                      text-3xl font-bold uppercase
                      border-2 rounded-sm
                      transition-all duration-200
                      ${tile.letter && !isRevealed ? "animate-pop-in border-tile-text" : ""}
                      ${!tile.letter && tile.status === "empty" ? "border-tile-border bg-tile-empty" : ""}
                      ${tile.status === "pending" && tile.letter ? "border-tile-text bg-tile-empty" : ""}
                      ${tile.status === "correct" ? "bg-tile-correct border-tile-correct text-tile-text" : ""}
                      ${tile.status === "present" ? "bg-tile-present border-tile-present text-tile-text" : ""}
                      ${tile.status === "absent" ? "bg-tile-absent border-tile-absent text-tile-text" : ""}
                      ${isRevealed ? "animate-flip" : ""}
                    `}
                    style={{ animationDelay: delay }}
                  >
                    {tile.letter}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </main>

      {/* Keyboard */}
      <div className="w-full max-w-lg pb-2">
        <div className="flex flex-col gap-1.5">
          {keyboardRows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center gap-1">
              {row.map(key => {
                const status = keyboardStatus[key];
                const isSpecial = key === "ENTER" || key === "⌫";
                
                return (
                  <button
                    key={key}
                    onClick={() => handleKeyPress(key === "⌫" ? "BACKSPACE" : key)}
                    className={`
                      ${isSpecial ? "flex-[1.5]" : "flex-1"}
                      h-14 rounded font-bold text-sm
                      transition-all active:scale-95
                      ${!status ? "bg-key-bg text-key-text hover:bg-key-hover" : ""}
                      ${status === "correct" ? "bg-tile-correct text-tile-text" : ""}
                      ${status === "present" ? "bg-tile-present text-tile-text" : ""}
                      ${status === "absent" ? "bg-tile-absent text-tile-text opacity-50" : ""}
                    `}
                    disabled={gameOver}
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        
        {gameOver && (
          <button
            onClick={resetGame}
            className="w-full mt-4 py-3 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-opacity"
          >
            Play Again
          </button>
        )}
      </div>
    </div>
  );
};

export default WordleGame;
