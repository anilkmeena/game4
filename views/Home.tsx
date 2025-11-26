import React from 'react';
import { GameMode, LobbyMode } from '../types';
import { UserIcon, PlusIcon, UsersIcon } from '../components/Icons';

interface HomeProps {
  onNavigate: (mode: GameMode) => void;
  setLobbyMode: (mode: LobbyMode) => void;
}

const Card = ({ icon: Icon, title, desc, onClick, colorClass, bgClass }: any) => (
  <button
    onClick={onClick}
    className="w-full bg-white p-6 rounded-3xl shadow-lg border border-transparent hover:border-indigo-100 transition-all active:scale-95 group flex items-center justify-between mb-4"
  >
    <div className="flex items-center gap-5">
      <div className={`${bgClass} p-4 rounded-2xl ${colorClass} group-hover:rotate-6 transition-transform`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="text-left">
        <h3 className="font-extrabold text-lg text-slate-800">{title}</h3>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{desc}</p>
      </div>
    </div>
  </button>
);

const Home: React.FC<HomeProps> = ({ onNavigate, setLobbyMode }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-10 w-full max-w-md mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-slate-800 mb-2 tracking-tight">Number Mind</h1>
        <p className="text-slate-500 font-medium">Mythic Multiplayer Edition</p>
      </div>

      <div className="w-full space-y-4">
        <Card 
          icon={UserIcon}
          title="Single Player"
          desc="Solo Practice"
          colorClass="text-blue-600"
          bgClass="bg-blue-100"
          onClick={() => onNavigate('single')}
        />

        <Card 
          icon={PlusIcon}
          title="Create Room"
          desc="Host a Game"
          colorClass="text-purple-600"
          bgClass="bg-purple-100"
          onClick={() => {
            setLobbyMode('create');
            onNavigate('lobby');
          }}
        />

        <Card 
          icon={UsersIcon}
          title="Join Room"
          desc="Enter Code"
          colorClass="text-teal-600"
          bgClass="bg-teal-100"
          onClick={() => {
            setLobbyMode('join');
            onNavigate('lobby');
          }}
        />
      </div>
      
      <footer className="mt-auto pt-10 text-slate-400 text-xs text-center">
        Mobile First Experience
      </footer>
    </div>
  );
};

export default Home;
