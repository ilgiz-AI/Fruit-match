import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, ArrowRight } from 'lucide-react';

const ALL_FRUITS = [
  '🍎', '🍌', '🍇', '🍉', '🍓', '🍒', '🍍', '🥝',
  '🥥', '🥭', '🍑', '🍈', '🍏', '🍐', '🍋', '🍊',
  '🫐', '🍅'
];

const LEVELS = [
  { level: 1, pairs: 8, cols: 'grid-cols-4' },
  { level: 2, pairs: 10, cols: 'grid-cols-4 sm:grid-cols-5' },
  { level: 3, pairs: 12, cols: 'grid-cols-4 sm:grid-cols-6' },
  { level: 4, pairs: 15, cols: 'grid-cols-5 sm:grid-cols-6' },
  { level: 5, pairs: 18, cols: 'grid-cols-6' },
];

interface CardData {
  id: number;
  fruit: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const generateCards = (numPairs: number): CardData[] => {
  const selectedFruits = ALL_FRUITS.slice(0, numPairs);
  const shuffled = [...selectedFruits, ...selectedFruits]
    .sort(() => Math.random() - 0.5)
    .map((fruit, index) => ({
      id: index,
      fruit,
      isFlipped: false,
      isMatched: false,
    }));
  return shuffled;
};

export default function App() {
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  const currentLevel = LEVELS[currentLevelIndex];

  useEffect(() => {
    setCards(generateCards(currentLevel.pairs));
  }, [currentLevelIndex]);

  const handleCardClick = (index: number) => {
    if (isLocked) return;
    if (cards[index].isFlipped || cards[index].isMatched) return;

    const newFlippedIndices = [...flippedIndices, index];
    setFlippedIndices(newFlippedIndices);

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    if (newFlippedIndices.length === 2) {
      setIsLocked(true);
      setMoves((m) => m + 1);

      const [firstIndex, secondIndex] = newFlippedIndices;
      if (newCards[firstIndex].fruit === newCards[secondIndex].fruit) {
        // Match
        newCards[firstIndex].isMatched = true;
        newCards[secondIndex].isMatched = true;
        setCards(newCards);
        setMatches((m) => m + 1);
        setFlippedIndices([]);
        setIsLocked(false);
      } else {
        // No match
        setTimeout(() => {
          const resetCards = [...newCards];
          resetCards[firstIndex].isFlipped = false;
          resetCards[secondIndex].isFlipped = false;
          setCards(resetCards);
          setFlippedIndices([]);
          setIsLocked(false);
        }, 1000);
      }
    }
  };

  const handleRestart = () => {
    setCards(generateCards(currentLevel.pairs));
    setFlippedIndices([]);
    setMoves(0);
    setMatches(0);
    setIsLocked(false);
  };

  const handleNextLevel = () => {
    if (currentLevelIndex < LEVELS.length - 1) {
      setCurrentLevelIndex((prev) => prev + 1);
      setFlippedIndices([]);
      setMoves(0);
      setMatches(0);
      setIsLocked(false);
    }
  };

  const isGameOver = matches === currentLevel.pairs;
  const isLastLevel = currentLevelIndex === LEVELS.length - 1;

  return (
    <div className="min-h-[100dvh] bg-emerald-50 flex flex-col items-center justify-center p-2 sm:p-4 font-sans text-slate-800 no-tap-highlight select-none touch-manipulation">
      <div className="max-w-3xl w-full">
        <div className="text-center mb-4 sm:mb-8 mt-4 sm:mt-0">
          <h1 className="text-3xl sm:text-4xl font-bold text-emerald-800 mb-1 sm:mb-2 tracking-tight">Fruit Match</h1>
          <p className="text-sm sm:text-base text-emerald-600 font-medium">Level {currentLevel.level} - Find all {currentLevel.pairs} pairs!</p>
        </div>

        <div className="flex justify-between items-center mb-4 sm:mb-6 bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm border border-emerald-100">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Moves</span>
            <span className="text-2xl font-bold text-slate-700">{moves}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Matches</span>
            <span className="text-2xl font-bold text-slate-700">{matches} / {currentLevel.pairs}</span>
          </div>
        </div>

        <div className={`grid ${currentLevel.cols} gap-2 sm:gap-3 md:gap-4 mb-6 sm:mb-8`}>
          {cards.map((card, index) => (
            <Card
              key={card.id}
              card={card}
              onClick={() => handleCardClick(index)}
            />
          ))}
        </div>

        {isGameOver && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8 bg-emerald-100 text-emerald-800 p-6 rounded-2xl border border-emerald-200"
          >
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
              КУТТУКТАЙМЫН, АКЫЛДУУ ИНСАН! {isLastLevel ? "🏆" : "🎉"}
            </h2>
            <p className="mb-6">Completed in {moves} moves.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={handleRestart}
                className="inline-flex items-center justify-center gap-2 bg-white text-emerald-700 px-6 py-3 rounded-xl font-semibold hover:bg-emerald-50 transition-colors active:scale-95 border border-emerald-200 w-full sm:w-auto"
              >
                <RotateCcw size={20} />
                Play Again
              </button>
              
              {!isLastLevel && (
                <button
                  onClick={handleNextLevel}
                  className="inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors active:scale-95 w-full sm:w-auto"
                >
                  Next Level
                  <ArrowRight size={20} />
                </button>
              )}
            </div>
          </motion.div>
        )}

        {!isGameOver && (
          <div className="text-center">
            <button
              onClick={handleRestart}
              className="inline-flex items-center justify-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-slate-100"
            >
              <RotateCcw size={18} />
              Restart Level
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const Card: React.FC<{ card: CardData; onClick: () => void }> = ({ card, onClick }) => {
  return (
    <div
      className="relative aspect-square cursor-pointer perspective-1000"
      onClick={onClick}
    >
      <motion.div
        className="w-full h-full relative preserve-3d"
        animate={{ rotateY: card.isFlipped || card.isMatched ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        {/* Front of card (hidden when flipped) */}
        <div className="absolute inset-0 backface-hidden bg-white rounded-lg sm:rounded-xl md:rounded-2xl shadow-sm border-2 border-emerald-100 flex items-center justify-center hover:bg-emerald-50 transition-colors">
          <span className="text-2xl sm:text-3xl md:text-4xl opacity-50 text-emerald-200">?</span>
        </div>

        {/* Back of card (shows fruit) */}
        <div className="absolute inset-0 backface-hidden bg-white rounded-lg sm:rounded-xl md:rounded-2xl shadow-md border-2 border-emerald-200 flex items-center justify-center rotate-y-180">
          <span className="text-2xl sm:text-4xl md:text-5xl select-none">{card.fruit}</span>
          {card.isMatched && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute inset-0 bg-white/40 rounded-lg sm:rounded-xl md:rounded-2xl"
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}
