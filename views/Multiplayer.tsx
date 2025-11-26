import React, { useState, useEffect, useMemo } from 'react';
import { RoomData, Player, GameMode, GuessResult } from '../types';
import { db, doc, updateDoc, onSnapshot } from '../services/firebase';
import { calculateScore, validateInput, generateSecretNumber } from '../utils/gameUtils';
import GameBoard from '../components/GameBoard';
import { HomeIcon, UsersIcon, ArrowLeftIcon } from '../components/Icons';

interface MultiplayerProps {
  initialRoom: RoomData;
  currentUserId: string;
  onNavigate: (mode: GameMode) => void;
}

const Multiplayer: React.FC<MultiplayerProps> = ({ initialRoom, currentUserId, onNavigate }) => {
  const [room, setRoom] = useState<RoomData>(initialRoom);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [showPlayers, setShowPlayers] = useState(false);
  const [spectateId, setSpectateId] = useState<string | null>(null);

  // Sync Room
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "rooms", room.roomId), (snapshot) => {
      if (snapshot.exists()) {
        setRoom(snapshot.data() as RoomData);
      }
    });
    return () => unsub();
  }, [room.roomId]);

  // Derived State
  const myPlayer = room.players.find(p => p.id === currentUserId);
  const currentPlayer = room.players[room.currentTurnIndex];
  const isMyTurn = currentPlayer?.id === currentUserId;
  const winner = room.winnerId ? room.players.find(p => p.id === room.winnerId) : null;
  
  // Spectating Logic
  const activeViewPlayerId = spectateId || currentUserId;
  const activeViewPlayer = room.players.find(p => p.id === activeViewPlayerId);
  const isSpectating = activeViewPlayerId !== currentUserId;

  const handleLeave = async () => {
    // Basic leave logic: remove player from array locally then nav home.
    // In robust app, cloud function handles cleanup or explicit 'leave' db call.
    // Here we just navigate away. If they come back, they rejoin.
    // If we want to strictly remove them:
    const updatedPlayers = room.players.filter(p => p.id !== currentUserId);
    if (updatedPlayers.length > 0) {
      // Pass turn if it was mine
      let nextTurn = room.currentTurnIndex;
      if (nextTurn >= updatedPlayers.length) nextTurn = 0;
      
      await updateDoc(doc(db, "rooms", room.roomId), {
        players: updatedPlayers,
        currentTurnIndex: nextTurn
      });
    }
    onNavigate('home');
  };

  const handleGuess = async (val: string) => {
    if (!isMyTurn || room.status === 'won') return;

    const { isValid, message } = validateInput(val);
    if (!isValid) {
      setError(message);
      setTimeout(() => setError(""), 3000);
      return;
    }

    const { count, position } = calculateScore(val, room.secret);
    const newGuess: GuessResult = {
      guess: val,
      count,
      position,
      timestamp: Date.now()
    };

    // Update Player's guesses
    const updatedPlayers = room.players.map(p => {
      if (p.id === currentUserId) {
        return { ...p, guesses: [...p.guesses, newGuess] };
      }
      return p;
    });

    const isWin = position === 4;
    const nextTurnIndex = (room.currentTurnIndex + 1) % room.players.length;

    await updateDoc(doc(db, "rooms", room.roomId), {
      players: updatedPlayers,
      currentTurnIndex: isWin ? room.currentTurnIndex : nextTurnIndex,
      status: isWin ? 'won' : 'playing',
      winnerId: isWin ? currentUserId : null
    });

    setInput("");
  };

  const handleRestart = async () => {
    // Only available if won
    if (room.status !== 'won') return;

    const newSecret = generateSecretNumber();
    const resetPlayers = room.players.map(p => ({ ...p, guesses: [] }));
    
    await updateDoc(doc(db, "rooms", room.roomId), {
      secret: newSecret,
      players: resetPlayers,
      status: 'playing',
      currentTurnIndex: 0,
      winnerId: null
    });
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#E6E6FA] overflow-hidden relative">
      {/* Navbar */}
      <div className="flex items-center justify-between p-4 bg-white/60 backdrop-blur-md shadow-sm z-30">
        <button onClick={handleLeave} className="p-2 rounded-full hover:bg-white transition">
          <HomeIcon className="w-6 h-6 text-slate-600" />
        </button>

        <div className="text-center">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">{room.roomName}</h2>
          {isSpectating ? (
             <p className="font-bold text-indigo-600">Watching {activeViewPlayer?.name}</p>
          ) : room.status === 'won' ? (
             <p className="font-bold text-green-600">Game Over</p>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <span className="text-sm font-bold text-slate-800">
                {isMyTurn ? "Your Turn" : `${currentPlayer?.name}'s Turn`}
              </span>
              {!isMyTurn && <div className="w-2 h-2 rounded-full bg-slate-300 animate-pulse" />}
              {isMyTurn && <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />}
            </div>
          )}
        </div>

        <button onClick={() => setShowPlayers(true)} className="p-2 rounded-full hover:bg-white transition relative">
          <UsersIcon className="w-6 h-6 text-slate-600" />
          <span className="absolute top-0 right-0 bg-indigo-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border border-white">
            {room.players.length}
          </span>
        </button>
      </div>

      {/* Game Board */}
      <GameBoard
        history={activeViewPlayer?.guesses || []}
        onGuess={handleGuess}
        currentInput={input}
        setInput={setInput}
        isMyTurn={isMyTurn}
        isSpectating={isSpectating}
        gameStatus={room.status}
        winnerName={winner?.name}
        spectatingName={activeViewPlayer?.name}
        errorMessage={error}
        onRestart={winner?.id === currentUserId ? handleRestart : undefined} // Only winner (or anyone? Logic: "Restart button only comes after someone has guessed". Let's allow anyone to restart for fluidity)
        isHost={room.players[0]?.id === currentUserId}
      />

      {/* Players Overlay */}
      {showPlayers && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-50 flex justify-end animate-fade-in" onClick={() => setShowPlayers(false)}>
          <div className="w-3/4 max-w-xs h-full bg-white shadow-2xl p-6 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg text-slate-800">Players</h3>
              <button onClick={() => setShowPlayers(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <div className="space-y-4">
              {room.players.map((p, idx) => (
                <div 
                  key={p.id} 
                  onClick={() => {
                    setSpectateId(p.id === currentUserId ? null : p.id);
                    setShowPlayers(false);
                  }}
                  className={`p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition-all border-2 ${
                    room.currentTurnIndex === idx && room.status !== 'won' ? 'border-indigo-400 bg-indigo-50 shadow-md' : 'border-slate-50 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-2xl relative">
                    {p.avatar}
                    {/* Clay styling handled by global css or utility if needed, simple emoji is fine per request */}
                    {/* Turn Marker */}
                    {room.currentTurnIndex === idx && room.status !== 'won' && (
                       <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full animate-bounce"></span>
                    )}
                  </div>
                  <div>
                    <p className={`font-bold ${p.id === currentUserId ? 'text-indigo-600' : 'text-slate-700'}`}>
                      {p.name} {p.id === currentUserId && "(You)"}
                    </p>
                    <p className="text-xs text-slate-400 font-medium">
                      {p.guesses.length} attempts
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {spectateId && (
              <button 
                onClick={() => { setSpectateId(null); setShowPlayers(false); }}
                className="w-full mt-8 py-3 bg-indigo-100 text-indigo-700 font-bold rounded-xl"
              >
                Back to my game
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Multiplayer;
