import React, { useState } from 'react';
import { Upload, AlertTriangle, ExternalLink, Key, User, FileText, Lock, Image as ImageIcon, ShieldAlert } from 'lucide-react';
import { uploadFileToIPFS, uploadJSONToIPFS } from '../services/pinataService';
import { issueDegree, revokeDegreeByCode } from '../services/contractService';
import { NotificationType } from '../types';

interface IssueCertificateProps {
  isConnected: boolean;
  isOwner: boolean;
  addNotification: (type: NotificationType, message: string) => void;
}

const IssueCertificate: React.FC<IssueCertificateProps> = ({ isConnected, isOwner, addNotification }) => {
  // Form States
  const [studentName, setStudentName] = useState('');
  const [certificateCode, setCertificateCode] = useState('');
  const [studentAddress, setStudentAddress] = useState('');
  const [degreeType, setDegreeType] = useState('Cử nhân Công nghệ Thông tin');
  const [imageFile, setImageFile] = useState<File | null>(null);
  
  // UI States
  const [isMinting, setIsMinting] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0); // 0: Idle, 1: Img, 2: Meta, 3: Tx
  
  // Revoke State
  const [revokeCode, setRevokeCode] = useState(''); 
  const [revokeReason, setRevokeReason] = useState('Vi phạm quy chế học thuật');
  const [isRevoking, setIsRevoking] = useState(false);

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected || !isOwner) return;
    if (!imageFile || !studentName || !studentAddress || !certificateCode) {
        addNotification('error', "Vui lòng điền đầy đủ thông tin và tải file lên.");
        return;
    }

    setIsMinting(true);
    setLoadingStep(1);

    try {
        // 1. Upload File (Image or PDF)
        const fileUrl = await uploadFileToIPFS(imageFile);
        
        setLoadingStep(2);
        
        // 2. Upload Metadata
        const metadata = {
            name: `${degreeType} - ${studentName}`,
            description: `Văn bằng chính thức cấp cho sinh viên ${studentName}. Mã số: ${certificateCode}`,
            image: fileUrl, 
            attributes: [
                { trait_type: "Student Name", value: studentName },
                { trait_type: "Certificate Code", value: certificateCode },
                { trait_type: "Degree Type", value: degreeType },
                { trait_type: "Issue Date", value: new Date().toISOString() },
                { trait_type: "File Type", value: imageFile.type } 
            ]
        };
        const tokenUri = await uploadJSONToIPFS(metadata);

        setLoadingStep(3);

        // 3. Mint on Contract
        await issueDegree(studentAddress.trim(), certificateCode.trim(), tokenUri, studentName, degreeType);
        
        addNotification('success', "Cấp bằng thành công!");
        // Reset form
        setStudentName('');
        setCertificateCode('');
        setStudentAddress('');
        setImageFile(null);
        setLoadingStep(0);
    } catch (error: any) {
        console.error(error);
        addNotification('error', `Lỗi cấp bằng: ${error.reason || error.message || "Không xác định"}`);
    } finally {
        setIsMinting(false);
        setLoadingStep(0);
    }
  };

  const handleRevoke = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!isConnected || !isOwner) return;
      if(!revokeCode) {
          addNotification('error', "Vui lòng nhập Mã văn bằng cần thu hồi");
          return;
      }
      
      setIsRevoking(true);
      try {
          await revokeDegreeByCode(revokeCode.trim(), revokeReason);
          addNotification('success', `Đã hủy bằng (Mã: ${revokeCode}) thành công.`);
          setRevokeCode('');
      } catch (error: any) {
          console.error(error);
          addNotification('error', `Lỗi khi hủy: ${error.reason || error.message}`);
      } finally {
          setIsRevoking(false);
      }
  }

  // State 1: Not connected
  if (!isConnected) {
      return (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-500 bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center max-w-2xl mx-auto animate-in fade-in zoom-in-95">
              <div className="bg-yellow-50 p-6 rounded-full mb-6 ring-4 ring-yellow-100">
                <Lock className="h-12 w-12 text-yellow-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Đăng nhập Admin</h2>
              <p className="mb-8 max-w-md text-gray-600 leading-relaxed">
                  Vui lòng kết nối ví MetaMask để xác thực quyền truy cập vào hệ thống cấp phát văn bằng.
              </p>
              
              <button
                onClick={() => window.open("https://metamask.io/download/", "_blank")}
                className="flex items-center space-x-2 bg-academic-600 hover:bg-academic-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg hover:shadow-academic-600/40"
              >
                <span>Cài đặt MetaMask</span>
                <ExternalLink className="h-4 w-4" />
              </button>
          </div>
      );
  }

  // State 2: Connected but NOT Owner
  if (isConnected && !isOwner) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-500 bg-white rounded-2xl shadow-xl border border-red-100 p-8 text-center max-w-2xl mx-auto animate-in shake">
            <div className="bg-red-50 p-6 rounded-full mb-6 ring-4 ring-red-100">
              <ShieldAlert className="h-12 w-12 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-red-800 mb-2">Không có quyền truy cập</h2>
            <p className="mb-6 max-w-md text-gray-600 leading-relaxed">
                Địa chỉ ví hiện tại của bạn không phải là <strong>Admin</strong> (Người sở hữu Contract).
                <br/>
                Chức năng này chỉ dành cho đơn vị cấp bằng.
            </p>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 mb-6">
                <p className="text-xs text-gray-500 font-mono">Ví hiện tại của bạn:</p>
                <p className="text-sm font-mono text-gray-800 truncate max-w-[300px] mx-auto">
                    {window.ethereum?.selectedAddress || "0x..."}
                </p>
            </div>
        </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* MINT SECTION */}
      <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-xl border border-gray-100 relative overflow-hidden">
        {isMinting && (
            <div className="absolute inset-0 bg-white/90 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-sm space-y-4">
                    <div className="relative pt-1">
                        <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-academic-100">
                            <div style={{ width: `${(loadingStep / 3) * 100}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-academic-600 transition-all duration-500"></div>
                        </div>
                    </div>
                    <p className="text-center font-medium text-academic-800 animate-pulse">
                        {loadingStep === 1 && "Đang tải file lên IPFS..."}
                        {loadingStep === 2 && "Đang tạo Metadata..."}
                        {loadingStep === 3 && "Vui lòng xác nhận trên Ví..."}
                    </p>
                </div>
            </div>
        )}

        <div className="flex items-center mb-6 border-b border-gray-100 pb-4">
            <div className="p-2 bg-academic-50 rounded-lg mr-3">
                <Upload className="h-6 w-6 text-academic-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Cấp Văn Bằng Mới</h2>
        </div>
        
        <form onSubmit={handleIssue} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Mã Văn Bằng (Duy nhất)</label>
                <div className="relative">
                    <Key className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                    type="text"
                    required
                    value={certificateCode}
                    onChange={(e) => setCertificateCode(e.target.value)}
                    className="pl-10 block w-full rounded-lg border-gray-300 focus:border-academic-500 focus:ring-academic-500 p-2.5 border transition-colors"
                    placeholder="VD: CNTT-2024-001"
                    />
                </div>
            </div>
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Họ Tên Sinh Viên</label>
                <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="pl-10 block w-full rounded-lg border-gray-300 focus:border-academic-500 focus:ring-academic-500 p-2.5 border transition-colors"
                    placeholder="Nguyen Van A"
                    />
                </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Địa chỉ ví Sinh viên (0x...)</label>
            <input
              type="text"
              required
              value={studentAddress}
              onChange={(e) => setStudentAddress(e.target.value)}
              className="block w-full rounded-lg border-gray-300 focus:border-academic-500 focus:ring-academic-500 p-2.5 border font-mono text-sm"
              placeholder="0x123abc..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Loại Bằng / Chuyên Ngành</label>
            <div className="relative">
                <FileText className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <select
                    value={degreeType}
                    onChange={(e) => setDegreeType(e.target.value)}
                    className="pl-10 block w-full rounded-lg border-gray-300 focus:border-academic-500 focus:ring-academic-500 p-2.5 border bg-white"
                >
                    <option>Cử nhân Công nghệ Thông tin</option>
                    <option>Cử nhân Kinh tế Quốc tế</option>
                    <option>Cử nhân Ngôn ngữ Anh</option>
                    <option>Kỹ sư Điện - Điện tử</option>
                    <option>Thạc sĩ Quản trị Kinh doanh (MBA)</option>
                    <option>Tiến sĩ (PhD)</option>
                </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">File Văn Bằng (Ảnh hoặc PDF)</label>
            <div 
                className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg transition-colors ${imageFile ? 'border-academic-500 bg-academic-50' : 'border-gray-300 hover:bg-gray-50'}`}
            >
              <div className="space-y-1 text-center w-full">
                {imageFile ? (
                    <div className="flex flex-col items-center animate-in zoom-in-90">
                        {imageFile.type.includes('pdf') ? (
                             <FileText className="h-12 w-12 text-red-500 mb-2" />
                        ) : (
                             <ImageIcon className="h-12 w-12 text-academic-600 mb-2" />
                        )}
                        <p className="text-sm font-bold text-academic-800 break-all">{imageFile.name}</p>
                        <p className="text-xs text-gray-500">{(imageFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center">
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600 justify-center mt-2">
                        <label htmlFor="file-upload" className="relative cursor-pointer rounded-md font-medium text-academic-600 hover:text-academic-500 focus-within:outline-none">
                            <span>Tải file lên</span>
                            <input 
                                id="file-upload" 
                                name="file-upload" 
                                type="file" 
                                className="sr-only" 
                                onChange={(e) => setImageFile(e.target.files ? e.target.files[0] : null)} 
                                accept="image/*,application/pdf" 
                            />
                        </label>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">PNG, JPG, PDF tối đa 5MB</p>
                    </div>
                )}
                
                {imageFile && (
                     <button 
                        type="button"
                        onClick={(e) => {e.preventDefault(); setImageFile(null);}}
                        className="mt-4 text-xs text-red-500 hover:text-red-700 font-medium hover:underline"
                     >
                        Xóa & Chọn lại
                     </button>
                )}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
                type="submit"
                disabled={isMinting}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-lg shadow-lg text-base font-bold text-white bg-academic-600 hover:bg-academic-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-academic-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5"
            >
                {isMinting ? 'Đang xử lý...' : 'Xác nhận Cấp bằng'}
            </button>
          </div>
        </form>
      </div>

      {/* REVOKE SECTION */}
      <div className="lg:col-span-1">
        <div className="bg-red-50 p-6 rounded-2xl shadow-xl border border-red-100 h-fit sticky top-24">
            <div className="flex items-center mb-4 text-red-900">
                <div className="p-2 bg-red-100 rounded-lg mr-3">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <h2 className="text-xl font-bold">Thu Hồi Văn Bằng</h2>
            </div>
            
            <p className="mb-6 text-sm text-red-700 bg-red-100/50 p-3 rounded border border-red-200">
                Lưu ý: Hành động này không thể hoàn tác. Trạng thái bằng sẽ chuyển thành "Đã Hủy" vĩnh viễn trên Blockchain.
            </p>

            <form onSubmit={handleRevoke} className="space-y-4">
                <div>
                    <label className="block text-xs font-bold uppercase text-red-800 mb-1">Mã Văn Bằng</label>
                    <input
                    type="text"
                    required
                    value={revokeCode}
                    onChange={(e) => setRevokeCode(e.target.value)}
                    className="block w-full rounded-md border-red-300 shadow-sm focus:border-red-500 focus:ring-red-500 p-2.5 border text-sm"
                    placeholder="VD: CNTT-2024-001"
                    />
                </div>
                
                <div>
                    <label className="block text-xs font-bold uppercase text-red-800 mb-1">Lý do thu hồi</label>
                    <input
                    type="text"
                    required
                    value={revokeReason}
                    onChange={(e) => setRevokeReason(e.target.value)}
                    className="block w-full rounded-md border-red-300 shadow-sm focus:border-red-500 focus:ring-red-500 p-2.5 border text-sm"
                    />
                </div>

                <button
                type="submit"
                disabled={isRevoking}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 transition-colors"
                >
                {isRevoking ? 'Đang thực hiện...' : 'Xác nhận Thu hồi'}
                </button>
            </form>
        </div>
      </div>
    </div>
  );
};

export default IssueCertificate;