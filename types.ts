export interface GuessResult {
  guess: string;
  count: number;
  position: number;
  timestamp: number;
}

export interface Player {
  id: string;
  name: string;
  avatar: string; // Emoji char
  guesses: GuessResult[];
  joinedAt: number;
}

export interface RoomData {
  roomId: string;
  roomName: string; // Indian Mythology Name
  secret: string;
  status: 'waiting' | 'playing' | 'won';
  players: Player[];
  currentTurnIndex: number;
  winnerId: string | null;
  createdAt: number;
}

export type GameMode = 'home' | 'single' | 'lobby' | 'multiplayer';
export type LobbyMode = 'create' | 'join';

export interface ValidationResult {
  isValid: boolean;
  message: string;
}
