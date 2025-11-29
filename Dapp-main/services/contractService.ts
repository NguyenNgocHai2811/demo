import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../constants';
import { CertificateData } from '../types';

declare global {
  interface Window {
    ethereum?: any;
  }
}

let provider: ethers.BrowserProvider | null = null;
let signer: ethers.JsonRpcSigner | null = null;
let contract: ethers.Contract | null = null;

// Read-only provider for visitors
const getReadOnlyProvider = () => {
  return new ethers.JsonRpcProvider("https://ethereum-sepolia-rpc.publicnode.com");
};

// --- CORE CONNECTION LOGIC ---

export const initProvider = async () => {
    if (typeof window.ethereum !== 'undefined') {
        provider = new ethers.BrowserProvider(window.ethereum);
        try {
            // Check if already connected
            const accounts = await provider.listAccounts();
            if (accounts.length > 0) {
                signer = await provider.getSigner();
                contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
                return accounts[0].address;
            }
        } catch (e) {
            console.error("Error initializing provider", e);
        }
    }
    return null;
}

export const connectWallet = async () => {
  if (typeof window.ethereum !== 'undefined') {
    try {
      provider = new ethers.BrowserProvider(window.ethereum);
      // Request access
      await provider.send("eth_requestAccounts", []);
      
      signer = await provider.getSigner();
      contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      
      return await signer.getAddress(); 
    } catch (error) {
      console.error("User denied account access or error connecting", error);
      throw new Error("Connection request denied or failed.");
    }
  } else {
    throw new Error("MetaMask is not installed");
  }
};

export const disconnectWallet = () => {
  provider = null;
  signer = null;
  contract = null;
};

// Listen for MetaMask account/network changes
export const setupEthereumListeners = (
    onAccountChange: (account: string | null) => void,
    onChainChange: () => void
) => {
    if (window.ethereum) {
        window.ethereum.on('accountsChanged', async (accounts: string[]) => {
            if (accounts.length > 0) {
                // Re-initialize signer/contract with new account
                await initProvider();
                onAccountChange(accounts[0]);
            } else {
                disconnectWallet();
                onAccountChange(null);
            }
        });

        window.ethereum.on('chainChanged', () => {
            onChainChange(); // Usually requires page reload
            window.location.reload();
        });
    }
};

// --- CONTRACT INTERACTION ---

export const getContract = () => {
  if (contract) return contract;
  
  // Fallback to read-only if not connected
  const readOnlyProvider = getReadOnlyProvider();
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, readOnlyProvider);
};

export const getContractOwner = async (): Promise<string> => {
  const contractInstance = getContract();
  try {
    const owner = await contractInstance.owner();
    return owner;
  } catch (error) {
    console.error("Error fetching owner:", error);
    return "";
  }
}

// Helper to format data
const formatCertificateData = async (data: any, contractInstance: ethers.Contract): Promise<CertificateData | null> => {
  if (!data.studentName) return null;

  let tokenUri = "";
  let imageUrl = "";

  try {
    tokenUri = await contractInstance.tokenURI(data.tokenId);
    if (tokenUri) {
       const httpUri = tokenUri.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
       const metaRes = await fetch(httpUri);
       const metaJson = await metaRes.json();
       imageUrl = metaJson.image ? metaJson.image.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/") : "";
    }
  } catch (e) {
    console.warn("Could not fetch token URI or metadata", e);
  }

  return {
    tokenId: data.tokenId.toString(),
    certificateCode: data.certificateCode,
    studentName: data.studentName,
    issueDate: Number(data.issueDate),
    degreeType: data.degreeType,
    studentAddr: data.studentAddr,
    issuerAddr: data.issuerAddr,
    isValid: data.isValid,
    tokenUri,
    imageUrl
  };
};

export const getCertificateByCode = async (code: string): Promise<CertificateData | null> => {
  const contractInstance = getContract();
  try {
    const data = await contractInstance.getCertificateByCode(code);
    return await formatCertificateData(data, contractInstance);
  } catch (error) {
    console.error("Error fetching certificate by code:", error);
    throw error;
  }
};

export const getCertificateById = async (tokenId: string): Promise<CertificateData | null> => {
  const contractInstance = getContract();
  try {
    const data = await contractInstance.certificates(tokenId);
    return await formatCertificateData(data, contractInstance);
  } catch (error) {
    console.error("Error fetching certificate by ID:", error);
    return null;
  }
};

// FOR STUDENTS: Get certificates owned by them
export const getCertificatesByOwner = async (ownerAddress: string): Promise<CertificateData[]> => {
    const contractInstance = getContract();
    try {
        const filter = contractInstance.filters.CertificateIssued(undefined, undefined, ownerAddress);
        const events = await contractInstance.queryFilter(filter);
        return await processEventsToCertificates(events, contractInstance);
    } catch (error) {
        console.error("Error fetching owner certificates:", error);
        return [];
    }
};

// FOR ADMIN: Get ALL issued certificates (History)
export const getAllIssuedCertificates = async (): Promise<CertificateData[]> => {
    const contractInstance = getContract();
    try {
        // Query all CertificateIssued events. 
        // Note: For production with many events, usage of a subgraph or indexing service is recommended.
        const filter = contractInstance.filters.CertificateIssued(); 
        const events = await contractInstance.queryFilter(filter);
        return await processEventsToCertificates(events, contractInstance);
    } catch (error) {
        console.error("Error fetching all certificates:", error);
        return [];
    }
}

const processEventsToCertificates = async (events: any[], contractInstance: ethers.Contract): Promise<CertificateData[]> => {
    const certificates: CertificateData[] = [];
    const processedTokenIds = new Set<string>();

    // Process newest first (reverse array)
    for (let i = events.length - 1; i >= 0; i--) {
        const event = events[i];
        if ('args' in event) {
            const tokenId = event.args[0];
            const tokenIdStr = tokenId.toString();
            
            if (!processedTokenIds.has(tokenIdStr)) {
                processedTokenIds.add(tokenIdStr);
                const certData = await getCertificateById(tokenIdStr);
                if (certData) {
                    certificates.push(certData);
                }
            }
        }
    }
    return certificates;
}

export const issueDegree = async (
  to: string,
  certificateCode: string,
  uri: string,
  studentName: string,
  degreeType: string
) => {
  if (!contract) throw new Error("Wallet not connected");
  const tx = await contract.issueDegree(to, certificateCode, uri, studentName, degreeType);
  return await tx.wait();
};

export const computeTokenIdFromCode = (code: string): string => {
    try {
        const bytes = ethers.toUtf8Bytes(code);
        const hash = ethers.keccak256(bytes);
        const tokenId = ethers.toBigInt(hash).toString();
        return tokenId;
    } catch (error) {
        console.error("Error computing Token ID:", error);
        throw new Error("Cannot compute Token ID from Code");
    }
};

export const revokeDegreeByCode = async (certificateCode: string, reason: string) => {
  if (!contract) throw new Error("Wallet not connected");
  const cleanCode = certificateCode.trim();
  const tokenId = computeTokenIdFromCode(cleanCode);
  const tx = await contract.revokeDegree(tokenId, reason);
  return await tx.wait();
};