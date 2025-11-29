import React, { useEffect, useState } from 'react';
import { getCertificatesByOwner, getAllIssuedCertificates } from '../services/contractService';
import { CertificateData } from '../types';
import { Award, Calendar, CheckCircle, XCircle, FileText, ExternalLink, Loader2, Users, Database, Search, Shield } from 'lucide-react';

interface DashboardProps {
  account: string | null;
  isOwner: boolean;
  setActiveTab: (tab: 'issue' | 'verify' | 'dashboard') => void;
}

const StudentDashboard: React.FC<DashboardProps> = ({ account, isOwner, setActiveTab }) => {
  const [certificates, setCertificates] = useState<CertificateData[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCert, setSelectedCert] = useState<CertificateData | null>(null);

  useEffect(() => {
    const fetchCerts = async () => {
      if (account) {
        setLoading(true);
        try {
          let data: CertificateData[] = [];
          if (isOwner) {
              // Admin sees ALL certificates
              data = await getAllIssuedCertificates();
          } else {
              // Students/Verifiers see THEIR certificates
              data = await getCertificatesByOwner(account);
          }
          setCertificates(data);
        } catch (error) {
          console.error("Failed to load certificates", error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchCerts();
  }, [account, isOwner]);

  if (!account) return null;

  // --- CASE 1: ADMIN DASHBOARD ---
  if (isOwner) {
    return (
        <div className="max-w-7xl mx-auto px-4 w-full">
            <div className="mb-8 animate-in slide-in-from-bottom-2 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-serif font-bold text-gray-900">Lịch Sử Cấp Bằng</h2>
                    <p className="text-gray-600 mt-2">Quản lý toàn bộ văn bằng đã cấp trên hệ thống.</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100 flex items-center space-x-4">
                    <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
                        <Database className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 uppercase font-bold">Tổng đã cấp</p>
                        {loading ? (
                            <div className="h-6 w-12 bg-gray-200 animate-pulse rounded"></div>
                        ) : (
                            <p className="text-2xl font-bold text-gray-900">{certificates.length}</p>
                        )}
                    </div>
                </div>
            </div>
            <CertificateList loading={loading} certificates={certificates} isOwner={true} onSelect={setSelectedCert} />
            <CertificateModal selectedCert={selectedCert} setSelectedCert={setSelectedCert} isOwner={true} />
        </div>
    );
  }

  // --- CASE 2: VERIFIER / EMPTY USER DASHBOARD ---
  if (!loading && certificates.length === 0) {
      return (
          <div className="max-w-3xl mx-auto px-4 w-full animate-in fade-in zoom-in-95 duration-500">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
                  <div className="bg-blue-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Shield className="h-10 w-10 text-blue-600" />
                  </div>
                  
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Xin chào, Người xác minh</h2>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto">
                      Ví của bạn (<strong>{account.slice(0, 6)}...{account.slice(-4)}</strong>) chưa lưu trữ văn bằng nào. 
                      <br/>
                      Bạn có thể sử dụng hệ thống để xác thực văn bằng của người khác.
                  </p>

                  <div className="grid grid-cols-1 gap-4 max-w-sm mx-auto">
                      <button 
                          onClick={() => setActiveTab('verify')}
                          className="flex items-center justify-center space-x-3 w-full bg-academic-600 hover:bg-academic-700 text-white py-3 px-4 rounded-lg font-bold transition-all shadow-lg"
                      >
                          <Search className="h-5 w-5" />
                          <span>Đi tới Tra cứu Văn bằng</span>
                      </button>
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-gray-100">
                      <p className="text-xs text-gray-400">
                          Nếu bạn là sinh viên và tin rằng mình đã được cấp bằng, vui lòng kiểm tra lại địa chỉ ví kết nối.
                      </p>
                  </div>
              </div>
          </div>
      );
  }

  // --- CASE 3: STUDENT DASHBOARD ---
  return (
    <div className="max-w-7xl mx-auto px-4 w-full">
        <div className="mb-8 animate-in slide-in-from-bottom-2 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h2 className="text-3xl font-serif font-bold text-gray-900">Hồ Sơ Học Tập</h2>
                <p className="text-gray-600 mt-2">Danh sách các văn bằng, chứng chỉ thuộc sở hữu của bạn.</p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100 flex items-center space-x-4">
                <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
                    <Award className="h-6 w-6" />
                </div>
                <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">Số bằng cấp</p>
                    {loading ? (
                        <div className="h-6 w-12 bg-gray-200 animate-pulse rounded"></div>
                    ) : (
                        <p className="text-2xl font-bold text-gray-900">{certificates.length}</p>
                    )}
                </div>
            </div>
        </div>
        <CertificateList loading={loading} certificates={certificates} isOwner={false} onSelect={setSelectedCert} />
        <CertificateModal selectedCert={selectedCert} setSelectedCert={setSelectedCert} isOwner={false} />
    </div>
  );
};

// --- SUB COMPONENTS ---

const CertificateList = ({ loading, certificates, isOwner, onSelect }: any) => {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 animate-in fade-in">
            <Loader2 className="h-12 w-12 text-academic-600 animate-spin mb-4" />
            <p className="text-gray-600 font-medium">Đang đồng bộ dữ liệu Blockchain...</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-700">
          {certificates.map((cert: CertificateData) => (
            <div 
                key={cert.tokenId} 
                className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group flex flex-col"
            >
              <div className={`h-2 ${cert.isValid ? 'bg-academic-600' : 'bg-red-500'}`}></div>
              
              <div className="p-6 flex-1 flex flex-col">
                 <div className="flex justify-between items-start mb-4">
                    <div className="bg-academic-50 p-3 rounded-lg">
                        <Award className="h-8 w-8 text-academic-600" />
                    </div>
                    {cert.isValid ? (
                        <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full flex items-center">
                            <CheckCircle className="h-3 w-3 mr-1" /> Hợp lệ
                        </span>
                    ) : (
                        <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full flex items-center">
                            <XCircle className="h-3 w-3 mr-1" /> Đã hủy
                        </span>
                    )}
                 </div>

                 <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-2 min-h-[3.5rem]">{cert.degreeType}</h3>
                 <p className="text-sm text-gray-500 mb-4">{cert.studentName}</p>

                 <div className="space-y-2 mt-auto">
                    <div className="flex items-center text-sm text-gray-600">
                        <FileText className="h-4 w-4 mr-2 text-academic-400" />
                        <span className="font-mono bg-gray-50 px-1 rounded text-xs">{cert.certificateCode}</span>
                    </div>
                    {isOwner && (
                        <div className="flex items-center text-sm text-gray-600">
                            <Users className="h-4 w-4 mr-2 text-academic-400" />
                            <span className="font-mono text-xs truncate max-w-[150px]">{cert.studentAddr}</span>
                        </div>
                    )}
                    <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="h-4 w-4 mr-2 text-academic-400" />
                        <span>{new Date(cert.issueDate * 1000).toLocaleDateString('vi-VN')}</span>
                    </div>
                 </div>
              </div>

              <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
                  <button 
                    onClick={() => onSelect(cert)}
                    className="w-full bg-white border border-gray-300 text-gray-700 font-medium py-2 px-4 rounded-lg hover:bg-academic-50 hover:text-academic-700 hover:border-academic-200 transition-colors flex items-center justify-center"
                  >
                      Xem chi tiết
                  </button>
              </div>
            </div>
          ))}
        </div>
    );
}

const CertificateModal = ({ selectedCert, setSelectedCert, isOwner }: any) => {
    if (!selectedCert) return null;
    
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-300 relative">
                <button 
                onClick={() => setSelectedCert(null)}
                className="absolute top-4 right-4 bg-gray-100 hover:bg-gray-200 p-2 rounded-full z-10 transition-colors"
                >
                    <XCircle className="h-6 w-6 text-gray-500" />
                </button>
                
                <div className="p-8">
                    <div className="text-center mb-6">
                    <h3 className="text-2xl font-serif font-bold text-academic-900">{selectedCert.degreeType}</h3>
                    <p className="text-gray-500 mt-2">Mã văn bằng: <span className="font-bold text-black">{selectedCert.certificateCode}</span></p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Info */}
                    <div className="space-y-4">
                        <div className="bg-academic-50 p-4 rounded-xl">
                            <p className="text-xs text-academic-600 uppercase font-bold tracking-wider mb-1">Sinh viên</p>
                            <p className="text-xl font-bold">{selectedCert.studentName}</p>
                            <p className="text-xs font-mono text-gray-500 break-all mt-1">{selectedCert.studentAddr}</p>
                        </div>
                        
                        <div className="flex gap-4">
                            <div className="flex-1 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                <p className="text-xs text-gray-500 uppercase font-bold mb-1">Ngày cấp</p>
                                <p className="font-semibold">{new Date(selectedCert.issueDate * 1000).toLocaleDateString('vi-VN')}</p>
                            </div>
                            <div className="flex-1 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                <p className="text-xs text-gray-500 uppercase font-bold mb-1">Trạng thái</p>
                                {selectedCert.isValid ? 
                                    <span className="text-green-600 font-bold flex items-center"><CheckCircle className="h-4 w-4 mr-1"/> Hợp lệ</span> : 
                                    <span className="text-red-600 font-bold flex items-center"><XCircle className="h-4 w-4 mr-1"/> Đã hủy</span>
                                }
                            </div>
                        </div>
                        
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-500 uppercase font-bold mb-1">Đơn vị cấp</p>
                            <p className="text-xs font-mono text-gray-600 break-all">{selectedCert.issuerAddr}</p>
                        </div>

                        {isOwner && (
                            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                <p className="text-xs text-blue-600 uppercase font-bold mb-1">Thông tin quản trị</p>
                                <p className="text-sm">Token ID: <span className="font-mono text-xs">{selectedCert.tokenId}</span></p>
                            </div>
                        )}
                    </div>

                    {/* Preview */}
                    <div className="h-full min-h-[300px] bg-gray-100 rounded-xl overflow-hidden border border-gray-200 relative group">
                        {selectedCert.imageUrl ? (
                            <>
                                <object 
                                    data={selectedCert.imageUrl} 
                                    className="w-full h-full object-contain bg-white"
                                >
                                    <div className="flex items-center justify-center h-full text-gray-400">Preview not available</div>
                                </object>
                                <a 
                                    href={selectedCert.imageUrl} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="absolute bottom-4 right-4 bg-black/80 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-black transition-colors"
                                >
                                    <ExternalLink className="h-4 w-4 mr-2" />
                                    Mở file gốc
                                </a>
                            </>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-400">Không có ảnh</div>
                        )}
                    </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default StudentDashboard;
