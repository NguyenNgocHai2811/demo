// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract CertificateManager is ERC721, ERC721URIStorage, Ownable {

    struct Certificate {
        uint256 tokenId;        // ID dạng số (Hash từ mã văn bằng)
        string certificateCode; // MÃ VĂN BẰNG GỐC (VD: "CNTT-2024-001")
        string studentName;
        uint256 issueDate;
        string degreeType;
        address studentAddr;
        address issuerAddr;
        bool isValid;
    }

    mapping(uint256 => Certificate) public certificates;
    
    // MAPPING PHỤ: Giúp tra cứu từ Mã chữ -> TokenID số
    mapping(string => uint256) public codeToTokenId;

    event CertificateIssued(uint256 indexed tokenId, string certificateCode, address indexed student);
    event CertificateRevoked(uint256 indexed tokenId, string reason);

    constructor(address initialOwner)
        ERC721("UniversityDegree", "UDG")
        Ownable(initialOwner)
    {}

    // --- CHỨC NĂNG CẤP BẰNG VỚI MÃ CHỮ VÀ SỐ ---
    function issueDegree(
        address to,
        string memory _certificateCode, // <--- Nhập mã: "CNTT-2024-001"
        string memory uri,
        string memory _studentName,
        string memory _degreeType
    ) public onlyOwner {
        
        // 1. Tạo TokenID từ Mã văn bằng bằng cách Hash (Băm)
        // keccak256 sẽ biến chuỗi string thành 1 chuỗi bytes32, sau đó ép kiểu sang uint256
        uint256 tokenId = uint256(keccak256(abi.encodePacked(_certificateCode)));

        // 2. Kiểm tra xem mã này đã cấp chưa
        // Nếu tokenId đã có owner, hàm _safeMint sẽ tự revert, nhưng ta check thêm ở mapping phụ cho chắc
        require(codeToTokenId[_certificateCode] == 0, "Ma van bang nay da ton tai!");

        // 3. Mint Token
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        // 4. Lưu thông tin (Lưu cả mã gốc dạng chữ)
        certificates[tokenId] = Certificate({
            tokenId: tokenId,
            certificateCode: _certificateCode, // Lưu lại để hiển thị
            studentName: _studentName,
            issueDate: block.timestamp,
            degreeType: _degreeType,
            studentAddr: to,
            issuerAddr: msg.sender,
            isValid: true
        });

        // Cập nhật mapping phụ
        codeToTokenId[_certificateCode] = tokenId;

        emit CertificateIssued(tokenId, _certificateCode, to);
    }

    // --- HÀM TRA CỨU MỚI ---
    // Giúp tìm thông tin bằng cách nhập mã chữ (thay vì phải nhớ số TokenID dài ngoằng)
    function getCertificateByCode(string memory _code) public view returns (Certificate memory) {
        uint256 tokenId = codeToTokenId[_code];
        require(tokenId != 0, "Khong tim thay van bang voi ma nay");
        return certificates[tokenId];
    }

    // --- CÁC HÀM CŨ GIỮ NGUYÊN ---
    function revokeDegree(uint256 tokenId, string memory reason) public onlyOwner {
        require(certificates[tokenId].isValid == true, "Certificate already revoked or not exists");
        certificates[tokenId].isValid = false;
        emit CertificateRevoked(tokenId, reason);
    }

    // Logic Soulbound (Không cho chuyển)
    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721)
        returns (address)
    {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert("Soulbound: Certificate is non-transferable");
        }
        return super._update(to, tokenId, auth);
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}