import React, { useState, useEffect } from 'react';
import { GameMode, LobbyMode, RoomData, Player } from '../types';
import { generateRoomId, generateRoomName, generateSecretNumber } from '../utils/gameUtils';
import { db, doc, setDoc, getDoc, updateDoc, arrayUnion, signInUser, serverTimestamp } from '../services/firebase';
import { HomeIcon, CopyIcon, ArrowLeftIcon } from '../components/Icons';
import { AVATARS } from '../constants';

interface LobbyProps {
  mode: LobbyMode;
  onNavigate: (mode: GameMode) => void;
  onJoinRoom: (room: RoomData, userId: string) => void;
}

const Lobby: React.FC<LobbyProps> = ({ mode, onNavigate, onJoinRoom }) => {
  const [step, setStep] = useState<'init' | 'name'>('init');
  const [roomId, setRoomId] = useState("");
  const [roomName, setRoomName] = useState("");
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (mode === 'create') {
      const newId = generateRoomId();
      const rName = generateRoomName();
      setRoomId(newId);
      setRoomName(rName);
    }
  }, [mode]);

  const handleCreate = async () => {
    if (!userName.trim()) return;
    setLoading(true);

    try {
      const user = await signInUser();
      const secret = generateSecretNumber();

      const newPlayer: Player = {
        id: user.uid,
        name: userName.trim(),
        avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
        guesses: [],
        joinedAt: Date.now()
      };

      const roomData: RoomData = {
        roomId,
        roomName,
        secret,
        status: 'waiting',
        players: [newPlayer],
        currentTurnIndex: 0,
        winnerId: null,
        createdAt: Date.now() // using number for simpler type, but serverTimestamp preferred in real app
      };

      // Create doc
      await setDoc(doc(db, "rooms", roomId), {
        ...roomData,
        createdAt: serverTimestamp()
      });

      onJoinRoom(roomData, user.uid);
      
    } catch (err) {
      console.error(err);
      setError("Failed to create room.");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!userName.trim() || roomId.length !== 6) return;
    setLoading(true);

    try {
      const user = await signInUser();
      const roomRef = doc(db, "rooms", roomId);
      const roomSnap = await getDoc(roomRef);

      if (!roomSnap.exists()) {
        setError("Room not found!");
        setLoading(false);
        return;
      }

      const currentRoomData = roomSnap.data() as RoomData;
      
      // Check if already in
      const existingPlayer = currentRoomData.players.find(p => p.id === user.uid);
      
      if (existingPlayer) {
        onJoinRoom(currentRoomData, user.uid);
        return;
      }

      const newPlayer: Player = {
        id: user.uid,
        name: userName.trim(),
        avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
        guesses: [],
        joinedAt: Date.now()
      };

      await updateDoc(roomRef, {
        players: arrayUnion(newPlayer)
      });

      // Optimistic update for UI
      const updatedRoom = {
        ...currentRoomData,
        players: [...currentRoomData.players, newPlayer]
      };
      
      onJoinRoom(updatedRoom, user.uid);

    } catch (err) {
      console.error(err);
      setError("Failed to join room.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(roomId);
    alert("Room ID copied!");
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#E6E6FA] px-6 py-10">
       <button onClick={() => onNavigate('home')} className="self-start mb-8 p-2 rounded-full bg-white/50 hover:bg-white transition shadow-sm">
          <ArrowLeftIcon className="w-6 h-6 text-slate-600" />
      </button>

      <div className="w-full max-w-md mx-auto bg-white p-8 rounded-3xl shadow-xl">
        <h2 className="text-2xl font-black text-slate-800 mb-6 text-center">
          {mode === 'create' ? "Setup Room" : "Join Game"}
        </h2>

        {mode === 'create' && (
          <div className="mb-6">
            <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 mb-4">
              <label className="block text-xs font-bold text-purple-400 uppercase tracking-wider mb-1">Room ID</label>
              <div className="flex items-center justify-between">
                <span className="text-3xl font-mono font-bold text-purple-700 tracking-widest">{roomId}</span>
                <button onClick={copyToClipboard} className="p-2 hover:bg-purple-100 rounded-full text-purple-500 transition">
                  <CopyIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
            <p className="text-center text-sm font-semibold text-slate-400">Room Name: {roomName}</p>
          </div>
        )}

        <div className="space-y-4">
          {mode === 'join' && (
             <div>
             <label className="block text-sm font-bold text-slate-600 mb-2 ml-1">Room Code</label>
             <input 
               type="tel"
               maxLength={6}
               placeholder="6 Digit Code"
               value={roomId}
               onChange={(e) => setRoomId(e.target.value.replace(/\D/g,''))}
               className="w-full px-5 py-4 rounded-xl bg-slate-50 border-2 border-slate-100 focus:border-indigo-400 focus:outline-none text-xl font-mono tracking-widest text-center transition-colors"
             />
           </div>
          )}

          <div>
            <label className="block text-sm font-bold text-slate-600 mb-2 ml-1">Your Name</label>
            <input 
              type="text"
              maxLength={20}
              placeholder="Enter name (max 20 chars)"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-5 py-4 rounded-xl bg-slate-50 border-2 border-slate-100 focus:border-indigo-400 focus:outline-none text-lg transition-colors"
            />
          </div>

          {error && <p className="text-red-500 text-sm text-center font-bold">{error}</p>}

          <button
            onClick={mode === 'create' ? handleCreate : handleJoin}
            disabled={loading || !userName || (mode === 'join' && roomId.length !== 6)}
            className="w-full bg-indigo-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg mt-4 transform transition active:scale-95"
          >
            {loading ? "Loading..." : (mode === 'create' ? "Enter into Room" : "Join Room")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Lobby;
