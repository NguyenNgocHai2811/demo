import React, { useState } from 'react';
import { GraduationCap, Wallet, LogOut, Menu, X, UserCircle, ShieldCheck, Search } from 'lucide-react';

interface NavbarProps {
  account: string | null;
  isOwner: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  activeTab: 'issue' | 'verify' | 'dashboard';
  setActiveTab: (tab: 'issue' | 'verify' | 'dashboard') => void;
}

const Navbar: React.FC<NavbarProps> = ({ account, isOwner, onConnect, onDisconnect, activeTab, setActiveTab }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  return (
    <nav className="bg-academic-900 text-white shadow-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo */}
          <div 
            className={`flex items-center space-x-3 ${account ? 'cursor-pointer' : ''}`} 
            onClick={() => account && setActiveTab('dashboard')}
          >
            <div className="bg-white/10 p-2 rounded-lg">
                <GraduationCap className="h-8 w-8 text-gold-500" />
            </div>
            <span className="text-xl md:text-2xl font-bold tracking-wider font-serif">CertChain</span>
          </div>

          {/* Desktop Navigation - ONLY SHOW IF LOGGED IN */}
          {account ? (
            <div className="hidden md:flex items-center space-x-6">
               {/* Dashboard (First Priority) */}
               <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === 'dashboard' 
                    ? 'bg-academic-800 text-white shadow-inner' 
                    : 'text-gray-300 hover:text-white hover:bg-academic-800'
                }`}
                >
                <UserCircle className="h-4 w-4 mr-2" />
                {isOwner ? "Lịch sử Cấp bằng" : "Hồ sơ của tôi"}
                </button>

                {/* Verify Tab (Available to all logged in users) */}
                <button
                onClick={() => setActiveTab('verify')}
                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === 'verify' 
                    ? 'bg-academic-800 text-white shadow-inner' 
                    : 'text-gray-300 hover:text-white hover:bg-academic-800'
                }`}
                >
                <Search className="h-4 w-4 mr-2" />
                Tra cứu
                </button>
                
                {/* ADMIN ONLY TAB */}
                {isOwner && (
                    <button
                        onClick={() => setActiveTab('issue')}
                        className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                            activeTab === 'issue' 
                            ? 'bg-academic-800 text-white shadow-inner' 
                            : 'text-gray-300 hover:text-white hover:bg-academic-800'
                        }`}
                    >
                        <ShieldCheck className="h-4 w-4 mr-2" />
                        Cấp bằng
                    </button>
                )}

                {/* User Info & Logout */}
                <div className="flex items-center space-x-3 bg-academic-800 py-1 pl-4 pr-1 rounded-full border border-academic-600 ml-4">
                    <div className="flex flex-col text-right mr-1">
                        <span className="text-xs font-bold text-gold-500 uppercase tracking-wide">
                            {isOwner ? "ADMIN" : "USER"}
                        </span>
                        <span className="text-[10px] font-mono text-gray-400 leading-none">
                            {account.slice(0, 6)}...{account.slice(-4)}
                        </span>
                    </div>
                    <button
                        onClick={onDisconnect}
                        className="bg-red-500/80 hover:bg-red-600 p-2 rounded-full transition-colors"
                        title="Đăng xuất"
                    >
                        <LogOut className="h-4 w-4 text-white" />
                    </button>
                </div>
            </div>
          ) : (
            // Not Logged In - Show Connect Button
            <div className="hidden md:flex">
                 <button
                    onClick={onConnect}
                    className="flex items-center space-x-2 bg-gold-500 hover:bg-yellow-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all shadow-lg hover:shadow-gold-500/30 active:transform active:scale-95"
                >
                    <Wallet className="h-4 w-4" />
                    <span>Đăng nhập</span>
                </button>
            </div>
          )}

          {/* Mobile Menu Button (Only if logged in, or just connect button) */}
          <div className="md:hidden flex items-center">
             {account ? (
                 <button onClick={toggleMobileMenu} className="text-gray-200 hover:text-white p-2">
                    {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                 </button>
             ) : (
                <button onClick={onConnect} className="text-gold-500 font-bold text-sm flex items-center">
                    <Wallet className="h-5 w-5 mr-1" /> Kết nối
                </button>
             )}
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && account && (
          <div className="md:hidden bg-academic-800 border-t border-academic-700 animate-in slide-in-from-top-10">
              <div className="px-4 pt-2 pb-6 space-y-2">
                 <button
                        onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }}
                        className={`block w-full text-left px-3 py-3 rounded-md text-base font-medium ${activeTab === 'dashboard' ? 'bg-academic-900 text-white' : 'text-gray-300 hover:text-white'}`}
                    >
                        {isOwner ? "Lịch sử cấp bằng" : "Hồ sơ của tôi"}
                    </button>

                <button
                    onClick={() => { setActiveTab('verify'); setIsMobileMenuOpen(false); }}
                    className={`block w-full text-left px-3 py-3 rounded-md text-base font-medium ${activeTab === 'verify' ? 'bg-academic-900 text-white' : 'text-gray-300 hover:text-white'}`}
                >
                    Tra cứu văn bằng
                </button>

                {isOwner && (
                    <button
                        onClick={() => { setActiveTab('issue'); setIsMobileMenuOpen(false); }}
                        className={`block w-full text-left px-3 py-3 rounded-md text-base font-medium ${activeTab === 'issue' ? 'bg-academic-900 text-white' : 'text-gray-300 hover:text-white'}`}
                    >
                        Quản lý Cấp phát
                    </button>
                )}
                
                <div className="pt-4 border-t border-academic-700">
                     <div className="flex items-center justify-between px-3">
                         <div>
                            <span className="block text-xs font-bold text-gold-500">{isOwner ? "ADMIN" : "USER"}</span>
                            <span className="text-sm font-mono text-gray-300">{account.slice(0, 10)}...</span>
                         </div>
                         <button onClick={onDisconnect} className="bg-red-600 text-white px-3 py-1 rounded text-sm">Đăng xuất</button>
                     </div>
                </div>
              </div>
          </div>
      )}
    </nav>
  );
};

export default Navbar;
