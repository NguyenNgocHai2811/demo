import { PINATA_JWT } from '../constants';
import { PinataResponse, CertificateMetadata } from '../types';

export const uploadFileToIPFS = async (file: File): Promise<string> => {
  if (PINATA_JWT === "PASTE_YOUR_FULL_JWT_HERE") {
    throw new Error("Please configure your Pinata JWT in constants.ts");
  }

  const formData = new FormData();
  formData.append('file', file);

  const metadata = JSON.stringify({
    name: `Image-${Date.now()}`,
  });
  formData.append('pinataMetadata', metadata);

  const options = JSON.stringify({
    cidVersion: 0,
  });
  formData.append('pinataOptions', options);

  try {
    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
      },
      body: formData,
    });
    
    if (!res.ok) throw new Error("Failed to upload image to Pinata");
    
    const resData: PinataResponse = await res.json();
    return `https://gateway.pinata.cloud/ipfs/${resData.IpfsHash}`;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const uploadJSONToIPFS = async (metadata: CertificateMetadata): Promise<string> => {
  if (PINATA_JWT === "PASTE_YOUR_FULL_JWT_HERE") {
    throw new Error("Please configure your Pinata JWT in constants.ts");
  }

  try {
    const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${PINATA_JWT}`,
      },
      body: JSON.stringify({
        pinataContent: metadata,
        pinataMetadata: {
          name: `Metadata-${Date.now()}`
        }
      }),
    });

    if (!res.ok) throw new Error("Failed to upload JSON to Pinata");

    const resData: PinataResponse = await res.json();
    return `https://gateway.pinata.cloud/ipfs/${resData.IpfsHash}`;
  } catch (error) {
    console.error(error);
    throw error;
  }
};