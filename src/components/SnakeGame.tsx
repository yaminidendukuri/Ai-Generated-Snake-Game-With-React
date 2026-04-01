import { useState, useEffect, useCallback, useRef } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 }; // Up
const INITIAL_SPEED = 150;

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  
  const directionRef = useRef(direction);
  
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      isOccupied = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    }
    return newFood!;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setHasStarted(true);
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        e.preventDefault();
      }

      if (!hasStarted && !gameOver) {
        setHasStarted(true);
      }

      if (e.key === ' ' || e.key === 'Escape') {
        setIsPaused(prev => !prev);
        return;
      }

      if (gameOver) {
        if (e.key === 'Enter') resetGame();
        return;
      }

      const currentDir = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, hasStarted]);

  useEffect(() => {
    if (gameOver || isPaused || !hasStarted) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    const speed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
    const gameLoop = setInterval(moveSnake, speed);

    return () => clearInterval(gameLoop);
  }, [snake, direction, food, gameOver, isPaused, hasStarted, score, highScore, generateFood]);

  return (
    <div className="flex flex-col items-center w-full">
      <div className="flex justify-between w-full max-w-[400px] mb-6 text-[#00ffff] font-mono text-xl uppercase">
        <div className="bg-black px-4 py-2 jarring-border">
          DATA: <span className="text-[#ff00ff]">{score}</span>
        </div>
        <div className="bg-black px-4 py-2 jarring-border-alt">
          MAX: <span className="text-[#00ffff]">{highScore}</span>
        </div>
      </div>

      <div className="relative bg-black jarring-border p-1 overflow-hidden screen-tear">
        {/* Grid Background */}
        <div 
          className="grid"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, 20px)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 20px)`
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
            <div key={i} className="border-[1px] border-[#00ffff]/20" />
          ))}
        </div>

        {/* Snake & Food Overlay */}
        <div className="absolute inset-0 m-1">
          {/* Food */}
          <div 
            className="absolute bg-[#ff00ff] animate-pulse"
            style={{
              left: `${food.x * 20}px`,
              top: `${food.y * 20}px`,
              width: '20px',
              height: '20px',
            }}
          />
          
          {/* Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className={`absolute ${
                  isHead 
                    ? 'bg-[#ffffff] border-2 border-[#00ffff] z-10' 
                    : 'bg-[#00ffff]'
                }`}
                style={{
                  left: `${segment.x * 20}px`,
                  top: `${segment.y * 20}px`,
                  width: '20px',
                  height: '20px',
                }}
              />
            );
          })}
        </div>

        {/* Overlays */}
        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-4 border-[#ff00ff]">
            {!hasStarted && !gameOver && (
              <div className="text-center">
                <h2 
                  className="text-4xl font-mono text-[#00ffff] mb-4 glitch-text" 
                  data-text="AWAITING_INPUT"
                >
                  AWAITING_INPUT
                </h2>
                <p className="text-[#ff00ff] text-xl blink">EXECUTE: [ARROW_KEYS]</p>
              </div>
            )}
            
            {isPaused && hasStarted && !gameOver && (
              <div className="text-center">
                <h2 
                  className="text-4xl font-mono text-[#ff00ff] mb-4 glitch-text" 
                  data-text="SYSTEM_HALTED"
                >
                  SYSTEM_HALTED
                </h2>
                <p className="text-[#00ffff] text-xl blink">EXECUTE: [SPACE] TO RESUME</p>
              </div>
            )}

            {gameOver && (
              <div className="text-center">
                <h2 
                  className="text-5xl font-mono text-[#ff00ff] mb-6 glitch-text" 
                  data-text="FATAL_ERROR"
                >
                  FATAL_ERROR
                </h2>
                <p className="text-2xl text-[#00ffff] mb-8">DATA_CORRUPTED: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-8 py-4 bg-[#00ffff] text-black hover:bg-[#ff00ff] hover:text-white font-mono text-2xl transition-none uppercase border-2 border-black"
                >
                  REBOOT_SYSTEM
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="mt-8 text-[#ff00ff] text-lg flex gap-8 font-mono uppercase">
        <span><kbd className="bg-black text-[#00ffff] px-2 py-1 border-2 border-[#00ffff]">WASD</kbd> / <kbd className="bg-black text-[#00ffff] px-2 py-1 border-2 border-[#00ffff]">ARROWS</kbd> NAVIGATE</span>
        <span><kbd className="bg-black text-[#00ffff] px-2 py-1 border-2 border-[#00ffff]">SPACE</kbd> HALT</span>
      </div>
    </div>
  );
}
