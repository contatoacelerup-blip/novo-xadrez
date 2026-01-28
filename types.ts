export interface User {
  id: string;
  username: string;
  email: string;
  city: string;
  avatarUrl: string;
  rating: number;
  status: 'online' | 'busy' | 'offline';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  isSystem?: boolean;
}

export type TimeControl = 5 | 10 | 15 | 20 | 30;

export interface GameConfig {
  timeControl: TimeControl;
  opponentId?: string;
}

export interface TournamentPlayer {
  id: string;
  name: string;
  points: number;
}

export interface TournamentMatch {
  id: string;
  player1: TournamentPlayer;
  player2: TournamentPlayer | 'BYE';
  result?: '1-0' | '0-1' | '0.5-0.5' | 'WO-1' | 'WO-2'; // WO-1 means player 1 won by WO
  round: number;
}

export interface Tournament {
  id: string;
  name: string;
  players: TournamentPlayer[];
  matches: TournamentMatch[];
  status: 'registration' | 'active' | 'finished';
  rounds: number;
}