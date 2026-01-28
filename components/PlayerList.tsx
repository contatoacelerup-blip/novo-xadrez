import React, { useState } from 'react';
import { User } from '../types';
import { PARA_CITIES } from '../constants';
import { Search, MapPin, Circle } from 'lucide-react';

interface PlayerListProps {
  players: readonly User[]; // Updated to readonly to match constants
  onChallenge: (playerId: string) => void;
}

export const PlayerList: React.FC<PlayerListProps> = ({ players, onChallenge }) => {
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPlayers = players.filter(p => {
    const matchesCity = selectedCity ? p.city === selectedCity : true;
    const matchesName = p.username.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCity && matchesName;
  });

  return (
    <div className="bg-agil-dark border border-gray-800 rounded-lg p-4 h-full flex flex-col">
      <h2 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">
        Jogadores Online <span className="text-agil-orange">({filteredPlayers.length})</span>
      </h2>

      {/* Filters */}
      <div className="space-y-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
          <input 
            type="text" 
            placeholder="Buscar jogador..." 
            className="w-full bg-black border border-gray-700 rounded-md py-2 pl-9 pr-3 text-sm focus:border-agil-orange focus:outline-none transition"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <select 
          className="w-full bg-black border border-gray-700 rounded-md py-2 px-3 text-sm focus:border-agil-orange focus:outline-none"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
        >
          <option value="">Todas as Cidades</option>
          {PARA_CITIES.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {filteredPlayers.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            Nenhum jogador encontrado.
          </div>
        ) : (
          filteredPlayers.map(player => (
            <div key={player.id} className="flex items-center justify-between bg-agil-gray p-3 rounded-md hover:bg-gray-700 transition group">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img src={player.avatarUrl} alt={player.username} className="w-10 h-10 rounded-full border border-gray-600" />
                  <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-agil-gray ${
                    player.status === 'online' ? 'bg-green-500' : 
                    player.status === 'busy' ? 'bg-yellow-500' : 'bg-gray-500'
                  }`}></div>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">{player.username}</h4>
                  <div className="flex items-center text-xs text-gray-400">
                    <MapPin size={10} className="mr-1" />
                    {player.city}
                    <span className="mx-1">•</span>
                    <span className="text-agil-orange font-mono">{player.rating}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => onChallenge(player.id)}
                className="opacity-0 group-hover:opacity-100 bg-agil-orange text-black text-xs font-bold py-1 px-3 rounded hover:bg-white transition"
              >
                Desafiar
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};