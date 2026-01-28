import React from 'react';
import { SPONSOR_LINK, SPONSOR_NAME } from '../constants';
import { Menu, User as UserIcon, LogOut, MapPin, Trophy, Users, Bell, MicOff } from 'lucide-react';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User | null;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  currentPage: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentUser, onNavigate, onLogout, currentPage }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [quickTime, setQuickTime] = React.useState(10);

  return (
    <div className="min-h-screen flex flex-col bg-agil-black text-gray-200 font-sans">
      {/* Header */}
      <header className="bg-black/90 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo Section */}
            <div className="flex items-center cursor-pointer group" onClick={() => onNavigate('home')}>
               <div className="mr-8 flex items-center">
                 <h1 className="text-2xl font-bold italic tracking-tighter text-white font-display">
                   XADREZ <span className="text-agil-orange">PARÁ</span>
                 </h1>
                 <div className="h-4 w-px bg-gray-700 mx-4"></div>
                 <div className="text-[10px] font-bold tracking-widest text-gray-500 uppercase">
                   Sponsor: <a href={SPONSOR_LINK} target="_blank" className="text-white hover:text-agil-orange transition-colors">{SPONSOR_NAME}</a>
                 </div>
               </div>
            </div>

            {/* Center: Quick Game Modes (Like screenshot) */}
            {currentUser && (
              <div className="hidden md:flex items-center bg-agil-card rounded-lg p-1 border border-white/10">
                {[5, 10, 15, 20].map((t) => (
                  <button 
                    key={t}
                    onClick={() => setQuickTime(t)}
                    className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${
                      quickTime === t 
                      ? 'bg-agil-orange text-black shadow-lg' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {t}M
                  </button>
                ))}
              </div>
            )}

            {/* Right: Actions & Profile */}
            {currentUser && (
              <div className="hidden md:flex items-center space-x-4">
                {/* Icons */}
                <div className="flex items-center space-x-2 mr-4">
                  <button className="p-2.5 rounded-lg bg-agil-card hover:bg-agil-orange hover:text-black text-gray-400 transition-colors border border-white/5">
                    <Users size={18} />
                  </button>
                  <button 
                    onClick={() => onNavigate('tournaments')}
                    className={`p-2.5 rounded-lg hover:bg-agil-orange hover:text-black transition-colors border border-white/5 ${currentPage === 'tournaments' ? 'bg-agil-orange text-black' : 'bg-agil-card text-gray-400'}`}
                  >
                    <Trophy size={18} />
                  </button>
                  <button className="p-2.5 rounded-lg bg-agil-card hover:bg-agil-orange hover:text-black text-gray-400 transition-colors border border-white/5">
                    <UserIcon size={18} />
                  </button>
                   <button className="p-2.5 rounded-lg bg-agil-card hover:bg-red-500 hover:text-white text-gray-400 transition-colors border border-white/5">
                    <MicOff size={18} />
                  </button>
                </div>

                {/* Profile Pill */}
                <div className="flex items-center pl-4 border-l border-white/10">
                  <div className="text-right mr-3 hidden lg:block">
                    <p className="text-sm font-bold text-white font-display leading-tight">{currentUser.username}</p>
                    <p className="text-[10px] text-agil-orange uppercase tracking-wider font-bold">
                       Rating: {currentUser.rating}
                    </p>
                  </div>
                  <div className="relative group cursor-pointer" onClick={onLogout} title="Sair">
                    <div className="h-10 w-10 rounded-full border-2 border-agil-orange p-0.5 bg-black">
                       <img src={currentUser.avatarUrl} alt="Avatar" className="h-full w-full rounded-full object-cover" />
                    </div>
                    <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-black"></div>
                  </div>
                </div>
              </div>
            )}

            {/* Mobile menu button */}
            {currentUser && (
              <div className="md:hidden flex items-center">
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-white">
                  <Menu size={28} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && currentUser && (
          <div className="md:hidden bg-black border-b border-gray-800 absolute w-full z-50">
             <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                <button onClick={() => { onNavigate('home'); setMobileMenuOpen(false); }} className="block px-3 py-4 rounded text-base font-bold text-white hover:text-agil-orange w-full text-left border-b border-white/5">DASHBOARD</button>
                <button onClick={() => { onNavigate('tournaments'); setMobileMenuOpen(false); }} className="block px-3 py-4 rounded text-base font-bold text-white hover:text-agil-orange w-full text-left border-b border-white/5">TORNEIOS</button>
                <button onClick={() => { onNavigate('profile'); setMobileMenuOpen(false); }} className="block px-3 py-4 rounded text-base font-bold text-white hover:text-agil-orange w-full text-left border-b border-white/5">PERFIL</button>
                <button onClick={onLogout} className="block px-3 py-4 rounded text-base font-bold text-red-500 w-full text-left">SAIR DA CONTA</button>
             </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer (Simplified) */}
      <footer className="border-t border-white/5 py-6 mt-auto bg-black">
        <div className="max-w-[1600px] mx-auto px-4 flex justify-between items-center text-xs text-gray-600">
           <span>© 2024 Xadrez Pará. Todos os direitos reservados.</span>
           <span className="flex items-center gap-2">
             Patrocínio <span className="text-agil-orange font-bold">{SPONSOR_NAME}</span>
           </span>
        </div>
      </footer>
    </div>
  );
};