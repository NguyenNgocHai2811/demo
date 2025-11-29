import React from 'react';
import { GraduationCap, ShieldCheck, Search, Wallet } from 'lucide-react';

interface LandingPageProps {
  onConnect: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onConnect }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 animate-in fade-in duration-700">
      <div className="text-center max-w-4xl mx-auto space-y-8">
        
        {/* Hero Icon */}
        <div className="flex justify-center">
          <div className="bg-white p-6 rounded-full shadow-2xl ring-8 ring-academic-100">
            <GraduationCap className="h-20 w-20 text-academic-600" />
          </div>
        </div>

        {/* Title & Description */}
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-academic-900 tracking-tight">
            Hệ Thống Quản Lý <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-academic-600 to-gold-500">
              Văn Bằng Soulbound
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Xác thực, lưu trữ và tra cứu văn bằng đại học vĩnh viễn trên nền tảng Blockchain Sepolia. 
            Minh bạch, an toàn và không thể làm giả.
          </p>
        </div>

        {/* CTA Button */}
        <div className="pt-4">
          <button
            onClick={onConnect}
            className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-academic-600 rounded-full hover:bg-academic-700 hover:shadow-lg hover:-translate-y-1 focus:outline-none ring-offset-2 focus:ring-2 ring-academic-500"
          >
            <Wallet className="w-6 h-6 mr-3 group-hover:animate-bounce" />
            Kết nối Ví để bắt đầu
            <div className="absolute inset-0 rounded-full ring-2 ring-white/20 group-hover:ring-white/40"></div>
          </button>
          <p className="mt-4 text-sm text-gray-400 font-mono">Yêu cầu ví MetaMask để truy cập</p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 text-left">
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
            <div className="bg-blue-50 w-12 h-12 flex items-center justify-center rounded-lg mb-4">
              <ShieldCheck className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Bảo mật tuyệt đối</h3>
            <p className="text-gray-600 text-sm">
              Văn bằng được mã hóa thành Soulbound Token (SBT), gắn chặt với ví sinh viên và không thể chuyển nhượng.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
            <div className="bg-gold-50 w-12 h-12 flex items-center justify-center rounded-lg mb-4">
              <Search className="h-6 w-6 text-gold-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Tra cứu tức thì</h3>
            <p className="text-gray-600 text-sm">
              Nhà tuyển dụng có thể xác minh tính hợp lệ của văn bằng chỉ trong vài giây thông qua Mã văn bằng.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
            <div className="bg-purple-50 w-12 h-12 flex items-center justify-center rounded-lg mb-4">
              <GraduationCap className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Quản lý minh bạch</h3>
            <p className="text-gray-600 text-sm">
              Mọi lịch sử cấp phát và thu hồi đều được ghi lại minh bạch trên chuỗi khối (On-chain).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
