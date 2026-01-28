import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Chat } from './components/Chat';
import { TournamentManager } from './components/TournamentManager';
import { VoiceAssistant } from './components/VoiceAssistant';
import { User, ChatMessage } from './types';
import { PARA_CITIES } from './constants';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import { MapPin, Zap, Trophy, ChevronDown, MessageSquare, Users, Mail, Lock, User as UserIcon, ArrowLeft, KeyRound } from 'lucide-react';
import { supabase } from './services/supabase';

// --- Components for the Dashboard ---

// 1. Online Player Card (Left Column)
const OnlinePlayerCard: React.FC<{ player: any, onChallenge: (id: string) => void }> = ({ player, onChallenge }) => (
  <div className="flex items-center justify-between bg-agil-card p-4 rounded-xl border border-white/5 hover:border-agil-orange/50 transition-all group mb-3">
    <div className="flex items-center gap-3">
      <div className="relative">
        <img src={player.avatarUrl || player.avatar_url} className="w-12 h-12 rounded-full border border-gray-700" alt={player.username} />
        <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-agil-card ${player.status === 'online' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
      </div>
      <div>
        <h4 className="font-bold text-white text-sm leading-tight">{player.username}</h4>
        <div className="flex items-center text-[10px] text-gray-500 mt-0.5 uppercase tracking-wide font-bold">
          <MapPin size={10} className="mr-1 text-agil-orange" />
          {player.city}
          <span className="mx-2 text-gray-700">|</span>
          <span className="text-white">{player.rating} PTS</span>
        </div>
      </div>
    </div>
    <button
      onClick={() => onChallenge(player.id)}
      className="bg-agil-orange text-black text-xs font-bold px-4 py-2 rounded-md hover:bg-white transition-colors uppercase"
    >
      Jogar
    </button>
  </div>
);

// 2. Hero Card (Center Column)
const InstantChallengeCard = ({ onPlay }: { onPlay: () => void }) => (
  <div className="bg-gradient-to-br from-[#ff6600] to-[#cc4400] rounded-2xl p-8 relative overflow-hidden shadow-glow-strong h-full min-h-[400px] flex flex-col justify-center">
    {/* Decorative Elements */}
    <div className="absolute -right-10 -bottom-10 opacity-20">
      <svg width="300" height="300" viewBox="0 0 24 24" fill="black"><path d="M19,22H5V20H19V22M17,2H13.5C12.5,2 11,2.5 10,4C9,5.5 8,9 8,9L6,8L4,10C4,10 7,12 8,14C9,16 9,18 9,18L7,20H17L19,18C19,18 18,13 19,10C20,7 19,2 17,2Z" /></svg>
    </div>

    <div className="relative z-10 max-w-md">
      <h2 className="text-5xl font-display font-bold text-white italic leading-none mb-2 transform -skew-x-6">
        DESAFIO<br />INSTANTÂNEO
      </h2>
      <p className="text-black/80 font-medium text-lg mb-8 max-w-xs leading-snug">
        Jogue agora com jogadores de todas as regiões do Pará em partidas rápidas.
      </p>

      <button
        onClick={onPlay}
        className="bg-black text-white px-8 py-4 rounded-lg font-bold text-lg hover:scale-105 transition-transform flex items-center gap-2 shadow-xl"
      >
        <Zap className="text-agil-orange" fill="currentColor" />
        BUSCAR OPONENTE
      </button>
    </div>
  </div>
);

// 3. Tournament Creator Widget (Right Column)
const QuickTournamentWidget = () => (
  <div className="bg-agil-card rounded-2xl p-8 border border-white/5 h-full min-h-[400px] flex flex-col items-center justify-center text-center relative overflow-hidden">
    <div className="mb-6 p-4 bg-black/50 rounded-full border border-white/10">
      <Trophy size={32} className="text-agil-orange" />
    </div>

    <h3 className="text-2xl font-display font-bold text-white italic mb-2">NOVO TORNEIO</h3>
    <p className="text-gray-500 text-sm mb-8 px-4">
      Formato Round Robin: Cada ponto conta para o ranking estadual.
    </p>

    <div className="grid grid-cols-3 gap-3 w-full max-w-xs mb-8">
      {['3p', '4p', '5p', '6p', '7p', '8p'].map(p => (
        <button key={p} className="bg-black border border-white/10 text-gray-400 hover:text-white hover:border-agil-orange py-2 rounded font-bold text-sm transition-colors">
          {p}
        </button>
      ))}
    </div>
  </div>
);


// --- Main Logic & App ---

const LoginScreen = ({ loading }: { loading: boolean }) => {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'recovery'>('login');
  const [emailOrUser, setEmailOrUser] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [city, setCity] = useState(PARA_CITIES[0]);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [localLoading, setLocalLoading] = useState(false);

  // Clear messages on mode switch
  useEffect(() => {
    setErrorMessage('');
    setSuccessMessage('');
  }, [authMode]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLocalLoading(true);

    try {
      if (authMode === 'register') {
        // REGISTER FLOW
        if (!username) throw new Error("Nome de usuário é obrigatório.");

        // Check if email format is valid for registration
        if (!emailOrUser.includes('@')) throw new Error("Por favor, insira um e-mail válido para cadastro.");

        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: emailOrUser,
          password,
          options: {
            emailRedirectTo: window.location.origin, // Ensure user comes back to this app
            data: {
              username,
              city,
              avatar_url: `https://ui-avatars.com/api/?name=${username}&background=ff6600&color=000&bold=true`,
            }
          }
        });

        if (authError) throw authError;

        if (authData.user && authData.session) {
          // Auto-login success (if email confirmation is off)
          // Profile is created by trigger
        } else if (authData.user && !authData.session) {
          // Email confirmation required
          setSuccessMessage("Conta criada! Verifique seu e-mail para confirmar.");
          return;
        }
      } else if (authMode === 'login') {
        // LOGIN FLOW (Email OR Username)
        let loginEmail = emailOrUser;

        // If input doesn't look like an email, assume it's a username and lookup the email
        if (!emailOrUser.includes('@')) {
          const { data, error } = await supabase
            .from('profiles')
            .select('email')
            .ilike('username', emailOrUser)
            .single();

          if (error || !data) throw new Error("Usuário não encontrado.");
          loginEmail = data.email;
        }

        const { error } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password,
        });
        if (error) throw error;

      } else if (authMode === 'recovery') {
        // RECOVERY FLOW
        if (!emailOrUser.includes('@')) throw new Error("Por favor, insira seu e-mail cadastrado.");

        const { error } = await supabase.auth.resetPasswordForEmail(emailOrUser, {
          redirectTo: window.location.origin, // Redirects back to the app
        });

        if (error) throw error;
        setSuccessMessage("Link de recuperação enviado! Verifique seu e-mail.");
      }

    } catch (err: any) {
      setErrorMessage(err.message || "Ocorreu um erro. Verifique seus dados.");
    } finally {
      setLocalLoading(false);
    }
  };

  const isLoading = loading || localLoading;

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-agil-orange/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[30%] h-[30%] bg-blue-900/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="bg-agil-card/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl relative z-10 animate-fade-in">
        <div className="text-center mb-8">
          <div className="h-20 w-20 bg-black rounded-full mx-auto mb-4 flex items-center justify-center border-2 border-agil-orange p-3 shadow-glow">
            <svg viewBox="0 0 24 24" fill="white" className="w-full h-full">
              <path d="M19,22H5V20H19V22M17,2H13.5C12.5,2 11,2.5 10,4C9,5.5 8,9 8,9L6,8L4,10C4,10 7,12 8,14C9,16 9,18 9,18L7,20H17L19,18C19,18 18,13 19,10C20,7 19,2 17,2Z" />
            </svg>
          </div>
          <h1 className="text-3xl font-display font-bold text-white italic mb-1 tracking-tight">XADREZ <span className="text-agil-orange">PARÁ</span></h1>
          <p className="text-gray-500 font-medium text-sm">A comunidade oficial de enxadristas.</p>
        </div>

        {/* Auth Mode Tabs (Only show for Login/Register) */}
        {authMode !== 'recovery' && (
          <div className="flex mb-6 bg-black p-1 rounded-lg border border-white/10">
            <button
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${authMode === 'login' ? 'bg-agil-card text-white border border-white/10' : 'text-gray-500 hover:text-white'}`}
            >
              ENTRAR
            </button>
            <button
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${authMode === 'register' ? 'bg-agil-card text-white border border-white/10' : 'text-gray-500 hover:text-white'}`}
            >
              CRIAR CONTA
            </button>
          </div>
        )}

        {/* Back Button for Recovery */}
        {authMode === 'recovery' && (
          <button
            onClick={() => setAuthMode('login')}
            className="mb-4 text-gray-500 hover:text-white flex items-center gap-2 text-sm font-bold transition-colors"
          >
            <ArrowLeft size={16} /> Voltar para Login
          </button>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {authMode === 'register' && (
            <>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 ml-1">Nome de Usuário</label>
                <div className="relative">
                  <UserIcon size={16} className="absolute left-3 top-3.5 text-gray-500" />
                  <input
                    className="w-full bg-black border border-gray-800 p-3 pl-10 rounded-lg text-white focus:border-agil-orange focus:outline-none focus:ring-1 focus:ring-agil-orange transition-all font-medium text-sm"
                    placeholder="Ex: MestreTucupi"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 ml-1">Cidade</label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3 top-3.5 text-gray-500" />
                  <select
                    className="w-full bg-black border border-gray-800 p-3 pl-10 rounded-lg text-white focus:border-agil-orange focus:outline-none transition-all text-sm appearance-none"
                    value={city}
                    onChange={e => setCity(e.target.value)}
                  >
                    {PARA_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 ml-1">
              {authMode === 'register' || authMode === 'recovery' ? 'Email' : 'Email ou Usuário'}
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-3.5 text-gray-500" />
              <input
                type={authMode === 'register' || authMode === 'recovery' ? "email" : "text"}
                className="w-full bg-black border border-gray-800 p-3 pl-10 rounded-lg text-white focus:border-agil-orange focus:outline-none focus:ring-1 focus:ring-agil-orange transition-all font-medium text-sm"
                placeholder={authMode === 'login' ? "seu@email.com ou usuario" : "seu@email.com"}
                value={emailOrUser}
                onChange={e => setEmailOrUser(e.target.value)}
                required
              />
            </div>
          </div>

          {authMode !== 'recovery' && (
            <div>
              <div className="flex justify-between items-center mb-1 ml-1">
                <label className="block text-[10px] font-bold text-gray-500 uppercase">Senha</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setAuthMode('recovery')}
                    className="text-[10px] text-agil-orange hover:underline font-bold"
                  >
                    Esqueci minha senha
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3.5 text-gray-500" />
                <input
                  type="password"
                  className="w-full bg-black border border-gray-800 p-3 pl-10 rounded-lg text-white focus:border-agil-orange focus:outline-none focus:ring-1 focus:ring-agil-orange transition-all font-medium text-sm"
                  placeholder="******"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-3 rounded-lg text-center animate-fade-in">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="bg-green-500/10 border border-green-500/50 text-green-400 text-xs p-3 rounded-lg text-center animate-fade-in">
              {successMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-agil-orange text-black font-bold py-3.5 rounded-lg hover:bg-white transition-all shadow-glow mt-2 uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <span className="animate-pulse">Processando...</span>
            ) : (
              authMode === 'register' ? 'Cadastrar e Jogar' :
                authMode === 'recovery' ? 'Enviar Link' : 'Entrar na Arena'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

const UpdatePasswordScreen = ({ onCancel }: { onCancel: () => void }) => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setMessage("Senha atualizada com sucesso! Você já pode usar sua nova senha.");
      // Optional: Clear URL hash
      window.history.replaceState(null, '', window.location.pathname);
      setTimeout(() => onCancel(), 2000); // Go back to app
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4">
      <div className="bg-agil-card/90 border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <KeyRound className="text-agil-orange" /> Nova Senha
        </h2>
        <p className="text-gray-400 text-sm mb-6">Digite sua nova senha abaixo para recuperar o acesso.</p>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 ml-1">Nova Senha</label>
            <input
              type="password"
              className="w-full bg-black border border-gray-800 p-3 rounded-lg text-white focus:border-agil-orange focus:outline-none transition-all"
              placeholder="******"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          {error && <div className="text-red-400 text-xs p-2 bg-red-900/20 rounded border border-red-500/20">{error}</div>}
          {message && <div className="text-green-400 text-xs p-2 bg-green-900/20 rounded border border-green-500/20">{message}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-agil-orange text-black font-bold py-3 rounded-lg hover:bg-white transition-colors"
          >
            {loading ? 'Atualizando...' : 'Definir Nova Senha'}
          </button>

          {!loading && !message && (
            <button type="button" onClick={onCancel} className="w-full text-gray-500 text-xs hover:text-white py-2">Cancelar</button>
          )}
        </form>
      </div>
    </div>
  );
};

const GameBoard = ({ timeControl, onExit }: { timeControl: number, onExit: () => void }) => {
  const [game, setGame] = useState(new Chess());
  const [gameStatus, setGameStatus] = useState<string>('Partida em andamento');

  function makeAMove(move: any) {
    const gameCopy = new Chess(game.fen());
    try {
      const result = gameCopy.move(move);
      setGame(gameCopy);
      return result;
    } catch (e) {
      return null;
    }
  }

  function onDrop(sourceSquare: string, targetSquare: string) {
    const move = makeAMove({
      from: sourceSquare,
      to: targetSquare,
      promotion: 'q',
    });

    if (move === null) return false;
    return true;
  }

  useEffect(() => {
    if (game.isGameOver()) {
      if (game.isCheckmate()) setGameStatus("Xeque-mate!");
      else if (game.isDraw()) setGameStatus("Empate!");
      else setGameStatus("Fim de Jogo");
    } else if (game.turn() === 'b') {
      const timeoutId = setTimeout(() => {
        const moves = game.moves();
        if (moves.length > 0) {
          const randomMove = moves[Math.floor(Math.random() * moves.length)];
          makeAMove(randomMove);
        }
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [game]);

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[600px]">
      <div className="flex justify-between items-center w-full max-w-[500px] mb-6">
        <button onClick={onExit} className="text-gray-500 hover:text-white text-sm font-bold uppercase flex items-center gap-2">
          &larr; Voltar ao Dashboard
        </button>
        <div className="text-agil-orange font-mono text-xl font-bold">{timeControl}:00</div>
      </div>

      <div className="w-full max-w-[500px] aspect-square border-8 border-agil-card rounded-lg overflow-hidden shadow-2xl relative">
        <Chessboard
          position={game.fen()}
          onPieceDrop={onDrop}
          boardOrientation="white"
          customDarkSquareStyle={{ backgroundColor: '#ff6600' }}
          customLightSquareStyle={{ backgroundColor: '#1a1a1a' }}
          customBoardStyle={{ borderRadius: '4px', boxShadow: '0 5px 15px rgba(0,0,0,0.5)' }}
        />
      </div>

      <div className="mt-8 bg-agil-card border border-white/10 px-6 py-3 rounded-full text-white font-display font-bold tracking-widest uppercase">
        {gameStatus}
      </div>
    </div>
  );
}

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [activeTimeControl, setActiveTimeControl] = useState<number>(10);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [appLoading, setAppLoading] = useState(true);
  const [showPasswordUpdate, setShowPasswordUpdate] = useState(false);

  // Check active session on load
  useEffect(() => {
    // Failsafe timeout: force stop loading after 8 seconds
    const timeoutId = setTimeout(() => {
      setAppLoading(false);
      console.warn("Loading timed out - forcing app load");
    }, 8000);

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        fetchUserProfile(session.user.id, session.user.email || '');
      } else {
        setAppLoading(false);
      }
    }).catch(err => {
      console.error("Session check failed", err);
      setAppLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setShowPasswordUpdate(true);
      }

      if (session) {
        // If we are already loaded and just switching/updating session, we might not want to full-screen load
        // But for initial load, fetchUserProfile handles turning off loading
        if (appLoading) {
          fetchUserProfile(session.user.id, session.user.email || '');
        } else {
          // Background update if needed, or just set user
          // Optional: update user state without full reload
        }
      } else {
        setCurrentUser(null);
        setAppLoading(false);
      }
    });

    return () => {
      clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, []);

  const fetchUserProfile = async (userId: string, email: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (data) {
        setCurrentUser({
          id: data.id,
          username: data.username,
          city: data.city,
          email: email,
          avatarUrl: data.avatar_url || `https://ui-avatars.com/api/?name=${data.username}&background=ff6600&color=000&bold=true`,
          rating: data.rating,
          status: 'online'
        });
      }
    } catch (e) {
      console.error("Error fetching profile", e);
    } finally {
      setAppLoading(false);
    }
  };

  // Fetch online users from Supabase Realtime
  useEffect(() => {
    if (!currentUser) return;

    // Initial fetch
    const fetchUsers = async () => {
      const { data } = await supabase.from('profiles').select('*').order('last_seen', { ascending: false }).limit(20);
      if (data) setOnlineUsers(data as any);
    };

    fetchUsers();

    // Realtime subscription
    const channel = supabase.channel('public:profiles')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, (payload) => {
        fetchUsers(); // Simple refresh on any change
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser]);


  const handleChallenge = (playerId: string) => {
    alert(`Iniciando protocolo de desafio contra ${playerId}...`);
    setCurrentPage('game');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  };

  // Loading Screen Wrapper with manual escape hatch
  const [showReset, setShowReset] = useState(false);
  useEffect(() => {
    let t: any;
    if (appLoading) {
      t = setTimeout(() => setShowReset(true), 5000); // Show reset button after 5s
    } else {
      setShowReset(false);
    }
    return () => clearTimeout(t);
  }, [appLoading]);

  const handleForceReset = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  if (appLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <div className="text-agil-orange animate-pulse font-bold text-xl">Carregando Xadrez Pará...</div>
        {showReset && (
          <button
            onClick={handleForceReset}
            className="text-gray-500 text-xs hover:text-white underline mt-4 transition-colors"
          >
            Demorando muito? Tentar novamente
          </button>
        )}
      </div>
    );
  }

  // Show Password Update screen if recovery event was triggered
  if (showPasswordUpdate) {
    return <UpdatePasswordScreen onCancel={() => setShowPasswordUpdate(false)} />;
  }

  if (!currentUser) {
    return <LoginScreen loading={appLoading} />;
  }

  return (
    <Layout
      currentUser={currentUser}
      onNavigate={setCurrentPage}
      onLogout={handleLogout}
      currentPage={currentPage}
    >
      <div className="h-full">

        {currentPage === 'home' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">

            {/* COLUMN 1: PLAYERS & CHAT (Left - span 3) */}
            <div className="lg:col-span-3 flex flex-col gap-6 h-full overflow-hidden">
              {/* Online Players Widget */}
              <div className="bg-black/40 border border-white/5 rounded-2xl flex-1 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-white/5 flex justify-between items-center">
                  <h3 className="text-agil-textGray font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                    <Users size={14} className="text-agil-orange" /> Pará Online
                  </h3>
                  <div className="bg-agil-card border border-white/10 px-2 py-1 rounded text-[10px] text-white flex items-center gap-1 cursor-pointer">
                    Todas <ChevronDown size={10} />
                  </div>
                </div>
                <div className="p-4 overflow-y-auto custom-scrollbar flex-1">
                  {onlineUsers.length === 0 ? (
                    <div className="text-gray-500 text-xs text-center mt-4">Ninguém online agora...</div>
                  ) : (
                    onlineUsers.map(user => (
                      <OnlinePlayerCard key={user.id} player={user} onChallenge={handleChallenge} />
                    ))
                  )}
                </div>
              </div>

              {/* Chat Mini Widget */}
              <div className="bg-black/40 border border-white/5 rounded-2xl h-1/3 flex flex-col overflow-hidden">
                <div className="p-3 border-b border-white/5 bg-agil-card/50">
                  <h3 className="text-agil-textGray font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                    <MessageSquare size={14} className="text-agil-orange" /> Chat do Estado
                  </h3>
                </div>
                <div className="flex-1 overflow-hidden">
                  <Chat currentUser={currentUser} />
                </div>
              </div>
            </div>

            {/* COLUMN 2: HERO ACTION (Center - span 5) */}
            <div className="lg:col-span-5 h-full">
              <InstantChallengeCard onPlay={() => setCurrentPage('game')} />
            </div>

            {/* COLUMN 3: TOURNAMENTS (Right - span 4) */}
            <div className="lg:col-span-4 h-full">
              <QuickTournamentWidget />
            </div>

          </div>
        )}

        {currentPage === 'game' && (
          <GameBoard timeControl={activeTimeControl} onExit={() => setCurrentPage('home')} />
        )}

        {currentPage === 'tournaments' && <TournamentManager currentUser={currentUser} />}

        {currentPage === 'profile' && (
          <div className="flex items-center justify-center h-full">
            <div className="bg-agil-card p-12 rounded-3xl border border-white/5 text-center shadow-2xl">
              <div className="relative inline-block">
                <img src={currentUser.avatarUrl} className="w-40 h-40 rounded-full mx-auto mb-6 border-4 border-agil-orange p-1 bg-black" />
                <div className="absolute bottom-2 right-2 bg-green-500 text-black text-xs font-bold px-3 py-1 rounded-full border-2 border-black">ONLINE</div>
              </div>
              <h2 className="text-4xl font-display font-bold text-white italic">{currentUser.username}</h2>
              <p className="text-agil-orange font-mono text-2xl mt-2 font-bold tracking-widest">{currentUser.rating} MMR</p>
              <p className="text-gray-500 mt-2 font-medium uppercase text-sm tracking-wide">{currentUser.city}, Pará</p>
              <p className="text-gray-600 mt-4 text-xs">{currentUser.email}</p>
            </div>
          </div>
        )}

      </div>

      {/* Voice Assistant Overlay */}
      <VoiceAssistant />
    </Layout>
  );
}

export default App;