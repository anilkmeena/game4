import React, { useRef, useEffect } from 'react';
import { GuessResult } from '../types';
import { MAX_DIGITS } from '../constants';
import { PlayIcon, InfoIcon, TrophyIcon } from './Icons';

interface GameBoardProps {
  history: GuessResult[];
  onGuess: (val: string) => void;
  currentInput: string;
  setInput: (val: string) => void;
  isMyTurn: boolean;
  isSpectating: boolean;
  gameStatus: 'playing' | 'won' | 'waiting';
  winnerName?: string;
  spectatingName?: string;
  errorMessage: string;
  onRestart?: () => void;
  isHost?: boolean;
}

const GameBoard: React.FC<GameBoardProps> = ({
  history,
  onGuess,
  currentInput,
  setInput,
  isMyTurn,
  isSpectating,
  gameStatus,
  winnerName,
  spectatingName,
  errorMessage,
  onRestart,
  isHost
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto scroll to bottom of history
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  useEffect(() => {
    if (isMyTurn && !isSpectating && gameStatus === 'playing') {
      inputRef.current?.focus();
    }
  }, [isMyTurn, isSpectating, gameStatus]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGuess(currentInput);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^\d+$/.test(val)) {
      setInput(val.slice(0, MAX_DIGITS));
    }
  };

  if (gameStatus === 'won') {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 animate-fade-in">
        <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm text-center border-4 border-yellow-200">
          <div className="mx-auto bg-yellow-100 w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <TrophyIcon className="w-10 h-10 text-yellow-600" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 mb-2">{winnerName} Wins!</h2>
          <p className="text-slate-500 mb-8">They cracked the mythic code.</p>
          
          {onRestart ? (
             <button 
             onClick={onRestart}
             className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transform transition active:scale-95"
           >
             Play Again
           </button>
          ) : (
            <p className="text-sm text-slate-400 italic">Waiting for new game...</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full max-w-lg mx-auto relative">
      {/* Header Info for Spectating */}
      {isSpectating && (
        <div className="bg-indigo-100 text-indigo-800 text-center py-2 text-sm font-semibold rounded-b-xl shadow-sm mb-4 mx-4">
          Viewing {spectatingName}'s Gameplay
        </div>
      )}

      {/* History Table */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-24 scrollbar-hide">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden min-h-[300px]">
          {/* Table Header */}
          <div className="grid grid-cols-4 bg-slate-50 p-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center border-b border-slate-100 sticky top-0 z-10">
            <div>#</div>
            <div>Guess</div>
            <div>Count</div>
            <div>Pos</div>
          </div>
          
          {/* Rows */}
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-300">
               <span className="text-4xl mb-2">🎲</span>
               <p>Make your first guess</p>
            </div>
          ) : (
            history.map((row, idx) => (
              <div key={idx} className="grid grid-cols-4 p-4 text-center border-b border-slate-50 items-center animate-fade-in hover:bg-slate-50/50 transition-colors">
                <div className="text-slate-400 font-mono text-sm">{idx + 1}</div>
                <div className="font-mono text-lg font-bold text-slate-700 tracking-[0.2em]">{row.guess}</div>
                <div className="text-blue-600 font-bold bg-blue-50 w-8 h-8 rounded-full flex items-center justify-center mx-auto shadow-sm">{row.count}</div>
                <div className={`font-bold w-8 h-8 rounded-full flex items-center justify-center mx-auto shadow-sm ${row.position === MAX_DIGITS ? 'bg-green-100 text-green-700' : 'bg-indigo-100 text-indigo-700'}`}>
                  {row.position}
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input Area (Sticky Bottom) */}
      {!isSpectating && (
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-[#E6E6FA]/90 backdrop-blur-sm z-20">
          <form onSubmit={handleSubmit} className="relative">
            {errorMessage && (
              <div className="absolute -top-12 left-0 right-0 bg-red-100 text-red-600 px-4 py-2 rounded-xl text-sm font-semibold flex items-center shadow-lg animate-bounce">
                <InfoIcon className="w-4 h-4 mr-2" />
                {errorMessage}
              </div>
            )}
            
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="tel"
                value={currentInput}
                onChange={handleChange}
                placeholder="1234"
                disabled={!isMyTurn}
                className={`flex-1 bg-white border-2 ${errorMessage ? 'border-red-300 ring-2 ring-red-100' : 'border-indigo-100 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100'} rounded-xl px-4 py-4 text-center font-mono text-xl tracking-[0.3em] shadow-lg focus:outline-none transition-all disabled:opacity-50 disabled:bg-slate-50`}
                maxLength={MAX_DIGITS}
              />
              <button
                type="submit"
                disabled={!isMyTurn || currentInput.length !== MAX_DIGITS}
                className="bg-indigo-600 disabled:bg-slate-400 hover:bg-indigo-700 text-white rounded-xl px-6 shadow-lg shadow-indigo-200 transform transition active:scale-95 flex items-center justify-center"
              >
                <PlayIcon className="w-6 h-6 fill-current" />
              </button>
            </div>
            {!isMyTurn && (
              <p className="text-center text-xs text-slate-500 mt-2 font-medium uppercase tracking-wide">
                Waiting for others...
              </p>
            )}
          </form>
        </div>
      )}
    </div>
  );
};

export default GameBoard;
