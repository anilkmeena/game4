import React, { useState } from 'react';
import Home from './views/Home';
import SinglePlayer from './views/SinglePlayer';
import Lobby from './views/Lobby';
import Multiplayer from './views/Multiplayer';
import { GameMode, LobbyMode, RoomData } from './types';

const App = () => {
  const [view, setView] = useState<GameMode>('home');
  const [lobbyMode, setLobbyMode] = useState<LobbyMode>('create');
  const [roomData, setRoomData] = useState<RoomData | null>(null);
  const [userId, setUserId] = useState<string>("");

  const handleNavigate = (mode: GameMode) => {
    setView(mode);
  };

  const handleJoinRoom = (data: RoomData, uid: string) => {
    setRoomData(data);
    setUserId(uid);
    setView('multiplayer');
  };

  return (
    <div className="min-h-screen w-full bg-[#E6E6FA] text-slate-800 font-sans antialiased">
      {view === 'home' && (
        <Home 
          onNavigate={handleNavigate} 
          setLobbyMode={setLobbyMode} 
        />
      )}
      
      {view === 'single' && (
        <SinglePlayer 
          onNavigate={handleNavigate} 
        />
      )}
      
      {view === 'lobby' && (
        <Lobby 
          mode={lobbyMode} 
          onNavigate={handleNavigate} 
          onJoinRoom={handleJoinRoom} 
        />
      )}
      
      {view === 'multiplayer' && roomData && (
        <Multiplayer 
          initialRoom={roomData}
          currentUserId={userId}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
};

export default App;
