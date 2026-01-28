import React, { useState } from 'react';
import { Tournament, TournamentPlayer, TournamentMatch, User } from '../types';
import { Trophy, UserPlus, Play, CheckCircle, XCircle } from 'lucide-react';
import { MOCK_USERS } from '../constants'; // Using mock users to populate tournament for demo

interface TournamentManagerProps {
  currentUser: User;
}

export const TournamentManager: React.FC<TournamentManagerProps> = ({ currentUser }) => {
  const [activeTournament, setActiveTournament] = useState<Tournament | null>(null);
  const [newTournamentName, setNewTournamentName] = useState('');
  const [numPlayers, setNumPlayers] = useState<number>(4);

  // Generate a Round Robin schedule
  const generateSchedule = (players: TournamentPlayer[]): TournamentMatch[] => {
    const matches: TournamentMatch[] = [];
    const n = players.length;
    // Round robin logic implementation
    // If odd number of players, add a dummy "BYE" player
    const workingPlayers = n % 2 === 0 ? [...players] : [...players, { id: 'bye', name: 'BYE', points: 0 }];
    const totalRounds = workingPlayers.length - 1;
    const half = workingPlayers.length / 2;

    for (let round = 0; round < totalRounds; round++) {
      for (let i = 0; i < half; i++) {
        const p1 = workingPlayers[i];
        const p2 = workingPlayers[workingPlayers.length - 1 - i];

        // Skip matches against the BYE
        if (p1.id !== 'bye' && p2.id !== 'bye') {
           matches.push({
             id: `m-${round}-${i}`,
             player1: p1,
             player2: p2,
             round: round + 1
           });
        }
      }
      // Rotate players array for next round (keep first fixed)
      workingPlayers.splice(1, 0, workingPlayers.pop()!);
    }
    return matches;
  };

  const createTournament = () => {
    if (!newTournamentName.trim()) return;

    // Simulate inviting players + current user
    const participants: TournamentPlayer[] = [
      { id: currentUser.id, name: currentUser.username, points: 0 },
      ...MOCK_USERS.slice(0, numPlayers - 1).map(u => ({ id: u.id, name: u.username, points: 0 }))
    ];

    const matches = generateSchedule(participants);

    const tournament: Tournament = {
      id: Date.now().toString(),
      name: newTournamentName,
      players: participants,
      matches: matches,
      status: 'active',
      rounds: participants.length % 2 === 0 ? participants.length - 1 : participants.length
    };

    setActiveTournament(tournament);
    setNewTournamentName('');
  };

  const handleResult = (matchId: string, result: '1-0' | '0-1' | '0.5-0.5' | 'WO-1' | 'WO-2') => {
    if (!activeTournament) return;

    const updatedMatches = activeTournament.matches.map(m => {
      if (m.id === matchId) return { ...m, result };
      return m;
    });

    // Update points
    // Re-calculate all points from scratch based on matches to be safe
    const updatedPlayers = activeTournament.players.map(p => ({ ...p, points: 0 }));
    
    updatedMatches.forEach(m => {
      if (!m.result) return;
      
      const p1Index = updatedPlayers.findIndex(p => p.id === m.player1.id);
      // Check if player2 is not 'BYE' (handled in generation but type safety)
      if (m.player2 === 'BYE') return;
      const p2Index = updatedPlayers.findIndex(p => p.id === (m.player2 as TournamentPlayer).id);

      if (p1Index === -1 || p2Index === -1) return;

      if (m.result === '1-0' || m.result === 'WO-1') {
        updatedPlayers[p1Index].points += 1;
      } else if (m.result === '0-1' || m.result === 'WO-2') {
        updatedPlayers[p2Index].points += 1;
      } else if (m.result === '0.5-0.5') {
        updatedPlayers[p1Index].points += 0.5;
        updatedPlayers[p2Index].points += 0.5;
      }
    });

    updatedPlayers.sort((a, b) => b.points - a.points); // Sort leader by points

    setActiveTournament({
      ...activeTournament,
      matches: updatedMatches,
      players: updatedPlayers
    });
  };

  if (!activeTournament) {
    return (
      <div className="bg-agil-dark border border-gray-800 rounded-lg p-6 max-w-2xl mx-auto mt-8">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
          <Trophy className="mr-2 text-agil-orange" /> Criar Torneio
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Nome do Torneio</label>
            <input
              type="text"
              value={newTournamentName}
              onChange={(e) => setNewTournamentName(e.target.value)}
              className="w-full bg-black border border-gray-700 rounded-md p-3 text-white focus:border-agil-orange focus:outline-none"
              placeholder="Ex: Campeonato de Belém 2024"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Número de Jogadores</label>
            <select
              value={numPlayers}
              onChange={(e) => setNumPlayers(Number(e.target.value))}
              className="w-full bg-black border border-gray-700 rounded-md p-3 text-white focus:border-agil-orange focus:outline-none"
            >
              {[4, 6, 8, 10, 20, 50, 100].map(n => (
                <option key={n} value={n}>{n} Jogadores</option>
              ))}
            </select>
          </div>

          <button
            onClick={createTournament}
            disabled={!newTournamentName}
            className="w-full bg-agil-orange text-black font-bold py-3 rounded-md hover:bg-white transition disabled:opacity-50 mt-4"
          >
            Iniciar Torneio Round-Robin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Standings */}
      <div className="bg-agil-dark border border-gray-800 rounded-lg p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-white">{activeTournament.name}</h3>
          <button onClick={() => setActiveTournament(null)} className="text-sm text-red-500 hover:text-red-400">Sair</button>
        </div>
        
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-400 border-b border-gray-700">
              <th className="pb-2 text-left">#</th>
              <th className="pb-2 text-left">Jogador</th>
              <th className="pb-2 text-right">Pts</th>
            </tr>
          </thead>
          <tbody>
            {activeTournament.players.map((p, idx) => (
              <tr key={p.id} className="border-b border-gray-800">
                <td className="py-2 text-gray-500 font-mono">{idx + 1}</td>
                <td className="py-2 text-white font-medium">{p.name} {p.id === currentUser.id && '(Você)'}</td>
                <td className="py-2 text-right text-agil-orange font-bold">{p.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Matches */}
      <div className="lg:col-span-2 bg-agil-dark border border-gray-800 rounded-lg p-4 overflow-y-auto max-h-[600px] custom-scrollbar">
        <h3 className="text-xl font-bold text-white mb-4">Partidas</h3>
        <div className="grid gap-3">
          {activeTournament.matches.map((match) => (
             <div key={match.id} className="bg-black border border-gray-800 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-center">
               <div className="flex items-center space-x-4 mb-3 sm:mb-0">
                 <span className="text-xs text-gray-500 font-mono bg-gray-900 px-2 py-1 rounded">R{match.round}</span>
                 <div className="text-center sm:text-left">
                   <div className={`font-bold ${match.result && (match.result === '1-0' || match.result === 'WO-1') ? 'text-green-500' : 'text-white'}`}>
                     {match.player1.name}
                   </div>
                   <div className="text-xs text-gray-500">vs</div>
                   <div className={`font-bold ${match.result && (match.result === '0-1' || match.result === 'WO-2') ? 'text-green-500' : 'text-white'}`}>
                     {(match.player2 as TournamentPlayer).name}
                   </div>
                 </div>
               </div>

               <div className="flex items-center space-x-2">
                 {match.result ? (
                   <span className="bg-gray-800 text-white px-3 py-1 rounded font-bold">{match.result}</span>
                 ) : (
                   <>
                     <button title="Vitória Brancas" onClick={() => handleResult(match.id, '1-0')} className="p-2 bg-gray-800 hover:bg-green-900 text-white rounded">1-0</button>
                     <button title="Empate" onClick={() => handleResult(match.id, '0.5-0.5')} className="p-2 bg-gray-800 hover:bg-blue-900 text-white rounded">½-½</button>
                     <button title="Vitória Pretas" onClick={() => handleResult(match.id, '0-1')} className="p-2 bg-gray-800 hover:bg-green-900 text-white rounded">0-1</button>
                     <div className="w-px h-6 bg-gray-700 mx-2"></div>
                     <button title="WO Brancas" onClick={() => handleResult(match.id, 'WO-1')} className="text-xs text-red-400 hover:text-red-300 border border-red-900 px-2 py-1 rounded">WO 1</button>
                     <button title="WO Pretas" onClick={() => handleResult(match.id, 'WO-2')} className="text-xs text-red-400 hover:text-red-300 border border-red-900 px-2 py-1 rounded">WO 2</button>
                   </>
                 )}
               </div>
             </div>
          ))}
        </div>
      </div>
    </div>
  );
};