import React, { useState } from 'react';
import { GameMode, GuessResult } from '../types';
import { generateSecretNumber, calculateScore, validateInput } from '../utils/gameUtils';
import GameBoard from '../components/GameBoard';
import { HomeIcon } from '../components/Icons';

interface SinglePlayerProps {
  onNavigate: (mode: GameMode) => void;
}

const SinglePlayer: React.FC<SinglePlayerProps> = ({ onNavigate }) => {
  const [secret, setSecret] = useState(generateSecretNumber());
  const [history, setHistory] = useState<GuessResult[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [won, setWon] = useState(false);

  const handleGuess = (val: string) => {
    const { isValid, message } = validateInput(val);
    if (!isValid) {
      setError(message);
      setTimeout(() => setError(""), 3000);
      return;
    }

    const { count, position } = calculateScore(val, secret);
    const result: GuessResult = {
      guess: val,
      count,
      position,
      timestamp: Date.now()
    };

    setHistory(prev => [...prev, result]);
    setInput("");
    
    if (position === 4) {
      setWon(true);
    }
  };

  const restart = () => {
    setSecret(generateSecretNumber());
    setHistory([]);
    setWon(false);
    setInput("");
    setError("");
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#E6E6FA]">
      <div className="flex items-center p-4 bg-white/50 backdrop-blur-md sticky top-0 z-30">
        <button onClick={() => onNavigate('home')} className="p-2 rounded-full hover:bg-white/50 transition">
          <HomeIcon className="w-6 h-6 text-slate-600" />
        </button>
        <span className="ml-4 font-bold text-slate-700">Single Player</span>
      </div>

      <GameBoard
        history={history}
        onGuess={handleGuess}
        currentInput={input}
        setInput={setInput}
        isMyTurn={true}
        isSpectating={false}
        gameStatus={won ? 'won' : 'playing'}
        winnerName="You"
        errorMessage={error}
        onRestart={restart}
      />
    </div>
  );
};

export default SinglePlayer;
