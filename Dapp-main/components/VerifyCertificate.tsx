import React, { useState } from 'react';
import { Search, CheckCircle, XCircle, Calendar, User, Award, Hash, Copy, ExternalLink, FileText } from 'lucide-react';
import { getCertificateByCode, getCertificateById } from '../services/contractService';
import { CertificateData } from '../types';

const VerifyCertificate: React.FC = () => {
  const [searchInput, setSearchInput] = useState('');
  const [searchType, setSearchType] = useState<'code' | 'id'>('code');
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput) return;

    setLoading(true);
    setError('');
    setCertificate(null);

    try {
      let data: CertificateData | null = null;
      if (searchType === 'code') {
          data = await getCertificateByCode(searchInput.trim());
      } else {
          data = await getCertificateById(searchInput.trim());
      }

      if (data) {
        setCertificate(data);
      } else {
        setError('Không tìm thấy văn bằng với thông tin cung cấp.');
      }
    } catch (err) {
        console.error(err);
      setError('Lỗi khi tra cứu. Vui lòng kiểm tra lại mã hoặc kết nối mạng.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
      navigator.clipboard.writeText(text);
      // Optional: Add a tiny feedback tooltip here
  };

  return (
    <div className="max-w-4xl mx-auto px-4 w-full">
      <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900">Tra Cứu Văn Bằng</h2>
        <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
            Hệ thống xác thực văn bằng Soulbound trên mạng lưới Blockchain Sepolia. 
            Kết quả tra cứu là dữ liệu gốc, không thể làm giả.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 mb-10 transition-all hover:shadow-2xl">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-none md:w-48">
             <select 
                value={searchType}
                onChange={(e) => setSearchType(e.target.value as 'code' | 'id')}
                className="w-full h-full rounded-lg border-gray-300 bg-gray-50 focus:border-academic-500 focus:ring-academic-500 py-3"
             >
                 <option value="code">Theo Mã Văn Bằng</option>
                 <option value="id">Theo Token ID</option>
             </select>
          </div>
          <div className="flex-1 relative">
            <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={searchType === 'code' ? "Nhập mã số bằng (VD: CNTT-2024-001)" : "Nhập ID số"}
                className="block w-full rounded-lg border-gray-300 focus:border-academic-500 focus:ring-academic-500 py-3 pl-4 pr-10 text-lg shadow-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="md:w-40 flex items-center justify-center px-6 py-3 border border-transparent text-base font-bold rounded-lg text-white bg-academic-600 hover:bg-academic-700 focus:outline-none focus:ring-4 focus:ring-academic-200 transition-all disabled:opacity-70"
          >
            {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
                <>
                <Search className="mr-2 h-5 w-5" /> Tìm kiếm
                </>
            )}
          </button>
        </form>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 mb-8 border border-red-200 animate-in fade-in">
          <div className="flex">
            <XCircle className="h-5 w-5 text-red-500" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">{error}</h3>
            </div>
          </div>
        </div>
      )}

      {certificate && (
        <div className="bg-white shadow-2xl rounded-xl overflow-hidden border border-gray-200 relative animate-in zoom-in-95 duration-500">
            {/* Top decorative bar */}
            <div className="h-3 bg-gradient-to-r from-academic-800 via-academic-600 to-gold-500"></div>

            {/* Validity Watermark */}
            {!certificate.isValid && (
                 <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none bg-white/50 backdrop-blur-sm">
                    <div className="transform -rotate-12 border-8 border-red-600 p-6 rounded-2xl opacity-80">
                         <span className="text-6xl md:text-9xl font-black text-red-600 uppercase tracking-widest">ĐÃ HỦY</span>
                    </div>
                 </div>
            )}

          <div className="p-8 md:p-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start border-b border-gray-100 pb-6 mb-6">
                <div>
                     <h3 className="text-2xl md:text-3xl font-serif font-bold text-academic-900 mb-2">{certificate.degreeType}</h3>
                     <div className="flex items-center space-x-2 text-gray-500 text-sm">
                        <span className="font-semibold bg-gray-100 px-2 py-1 rounded">Mã: {certificate.certificateCode}</span>
                        <span>•</span>
                        <span>Token ID: {certificate.tokenId.slice(0, 10)}...</span>
                     </div>
                </div>
                <div className="mt-4 md:mt-0">
                    {certificate.isValid ? (
                        <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-green-100 text-green-700 border border-green-200 shadow-sm">
                            <CheckCircle className="mr-2 h-5 w-5" /> HỢP LỆ
                        </span>
                    ) : (
                        <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-red-100 text-red-700 border border-red-200">
                            <XCircle className="mr-2 h-5 w-5" /> KHÔNG HỢP LỆ
                        </span>
                    )}
                </div>
            </div>

            {/* Detail Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                {/* Left Column: Details */}
                <div className="space-y-6">
                    <div className="flex items-start">
                        <div className="bg-academic-50 p-3 rounded-lg mr-4">
                            <User className="h-6 w-6 text-academic-600" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Người nhận bằng</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">{certificate.studentName}</p>
                            <div className="flex items-center mt-1 group cursor-pointer" onClick={() => copyToClipboard(certificate.studentAddr)}>
                                <p className="text-xs text-gray-400 font-mono truncate max-w-[200px]">{certificate.studentAddr}</p>
                                <Copy className="h-3 w-3 text-gray-300 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-start">
                        <div className="bg-academic-50 p-3 rounded-lg mr-4">
                            <Calendar className="h-6 w-6 text-academic-600" />
                        </div>
                         <div>
                            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Ngày cấp</p>
                            <p className="text-lg font-semibold text-gray-900 mt-1">
                                {new Date(certificate.issueDate * 1000).toLocaleDateString('vi-VN')}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start">
                        <div className="bg-academic-50 p-3 rounded-lg mr-4">
                            <Award className="h-6 w-6 text-academic-600" />
                        </div>
                         <div>
                            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Đơn vị cấp</p>
                            <p className="text-sm font-mono text-gray-600 break-all mt-1 bg-gray-50 p-2 rounded border border-gray-100">
                                {certificate.issuerAddr}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Column: File Preview */}
                <div className="flex flex-col h-full">
                    {certificate.imageUrl ? (
                        <div className="border rounded-xl p-2 bg-gray-50 shadow-inner h-full min-h-[300px] flex flex-col relative group">
                            {/* We use an object tag to attempt rendering both Images and PDFs */}
                            <object 
                                data={certificate.imageUrl} 
                                className="w-full h-full flex-grow object-contain rounded-lg bg-white min-h-[250px]"
                            >
                                {/* Fallback content if object fails */}
                                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                    <FileText className="h-12 w-12 mb-2" />
                                    <span>Tài liệu không hỗ trợ xem trước</span>
                                </div>
                            </object>
                            
                            {/* Overlay Button for Viewing Original */}
                            <a 
                                href={certificate.imageUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="absolute bottom-4 right-4 bg-academic-900/90 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center shadow-lg hover:bg-academic-800 transition-all opacity-90 hover:opacity-100"
                            >
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Xem bản gốc
                            </a>
                        </div>
                    ) : (
                        <div className="h-full min-h-[300px] flex flex-col items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-300 text-gray-400">
                            <Hash className="h-12 w-12 mb-2 opacity-50" />
                            <span className="text-sm">Không có tài liệu đính kèm</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer Note */}
            <div className="bg-academic-50 -mx-8 -mb-10 px-8 py-4 border-t border-academic-100 flex items-center justify-center text-center">
                <p className="text-xs text-academic-700 font-medium">
                    Chứng chỉ này là một Soulbound Token (SBT) vĩnh viễn trên mạng lưới Blockchain.
                </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerifyCertificate;