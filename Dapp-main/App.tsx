import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import IssueCertificate from './components/IssueCertificate';
import VerifyCertificate from './components/VerifyCertificate';
import StudentDashboard from './components/StudentDashboard';
import Toast from './components/Toast';
import LandingPage from './components/LandingPage';
import { 
    connectWallet, 
    disconnectWallet, 
    getContractOwner, 
    initProvider, 
    setupEthereumListeners 
} from './services/contractService';
import { Notification, NotificationType } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'issue' | 'verify' | 'dashboard'>('dashboard');
  const [account, setAccount] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);

  const addNotification = (type: NotificationType, message: string) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, type, message }]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const checkRole = async (address: string) => {
      const ownerAddr = await getContractOwner();
      if (ownerAddr && address && ownerAddr.toLowerCase() === address.toLowerCase()) {
          setIsOwner(true);
          return true; // is Admin
      } else {
          setIsOwner(false);
          return false; // is Student/User
      }
  };

  // --- ONE TIME SETUP: RESTORE SESSION & LISTENERS ---
  useEffect(() => {
    const init = async () => {
        setIsInitializing(true);
        // 1. Try to restore session silently
        const connectedAddr = await initProvider();
        
        if (connectedAddr) {
            setAccount(connectedAddr);
            const isAdmin = await checkRole(connectedAddr);
            // Redirect logic on restore
            if(isAdmin) setActiveTab('issue');
            else setActiveTab('dashboard');
        }

        // 2. Setup listeners for account switching in MetaMask
        setupEthereumListeners(
            async (newAccount) => {
                if (newAccount) {
                    setAccount(newAccount);
                    const isAdmin = await checkRole(newAccount);
                    addNotification('info', `Đã chuyển sang ví: ${newAccount.slice(0, 6)}...`);
                    // Redirect based on role
                    if (isAdmin) setActiveTab('issue');
                    else setActiveTab('dashboard');
                } else {
                    handleDisconnect();
                }
            },
            () => {
               // Chain changed
               window.location.reload();
            }
        );
        setIsInitializing(false);
    };

    init();
  }, []);

  const handleConnect = async () => {
    try {
      const address = await connectWallet();
      setAccount(address);
      
      const isAdmin = await checkRole(address);
      if (isAdmin) {
          addNotification('success', "Xin chào Admin! Đã tải quyền quản lý.");
          setActiveTab('issue');
      } else {
          addNotification('info', "Kết nối thành công.");
          setActiveTab('dashboard');
      }
    } catch (error: any) {
      console.error("Connection failed", error);
      if (error.message.includes("MetaMask")) {
        const shouldInstall = window.confirm("Chưa cài đặt MetaMask. Bạn có muốn cài đặt ngay bây giờ?");
        if (shouldInstall) {
            window.open("https://metamask.io/download/", "_blank");
        }
      } else {
        addNotification('error', "Lỗi kết nối: " + (error.message || "Vui lòng thử lại"));
      }
    }
  };

  const handleDisconnect = () => {
      disconnectWallet();
      setAccount(null);
      setIsOwner(false);
      addNotification('info', "Đã đăng xuất.");
  };

  if (isInitializing) {
      return <div className="min-h-screen flex items-center justify-center bg-academic-50 text-gray-500 font-sans">Đang khởi tạo kết nối...</div>
  }

  // --- RENDER LOGIC ---

  return (
    <div className="flex flex-col min-h-screen bg-academic-50 font-sans text-gray-900">
      <Navbar 
        account={account} 
        isOwner={isOwner}
        onConnect={handleConnect} 
        onDisconnect={handleDisconnect}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      
      <Toast notifications={notifications} removeNotification={removeNotification} />

      <main className="flex-grow flex flex-col">
        {/* If NOT connected, show Landing Page ONLY */}
        {!account ? (
           <LandingPage onConnect={handleConnect} />
        ) : (
           // If Connected, show content based on Tabs
           <div className="py-12 w-full">
                {activeTab === 'verify' && <VerifyCertificate />}
                
                {activeTab === 'issue' && (
                    <IssueCertificate 
                        isConnected={!!account} 
                        isOwner={isOwner}
                        addNotification={addNotification} 
                    />
                )}

                {activeTab === 'dashboard' && (
                    <StudentDashboard 
                        account={account} 
                        isOwner={isOwner} 
                        setActiveTab={setActiveTab}
                    />
                )}
           </div>
        )}
      </main>

      <footer className="bg-academic-900 text-white py-10 mt-auto shadow-[0_-5px_15px_rgba(0,0,0,0.1)]">
        <div className="max-w-7xl mx-auto px-4 text-center">
            <h3 className="text-xl font-bold font-serif mb-2">University Certificate System</h3>
            <p className="text-sm text-gray-400 mb-4">
                Hệ thống quản lý văn bằng phi tập trung trên nền tảng Blockchain.
            </p>
            <div className="w-16 h-1 bg-gold-500 mx-auto rounded-full mb-4"></div>
            <p className="text-xs text-gray-500 font-mono">
                Sepolia Testnet 
            </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
