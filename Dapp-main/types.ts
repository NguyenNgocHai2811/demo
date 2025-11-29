export interface CertificateData {
  tokenId: string; // Changed to string because BigInt/Hash is large
  certificateCode: string; // New field
  studentName: string;
  issueDate: number;
  degreeType: string;
  studentAddr: string;
  issuerAddr: string;
  isValid: boolean;
  tokenUri?: string;
  imageUrl?: string;
}

export interface PinataResponse {
  IpfsHash: string;
  PinSize: number;
  Timestamp: string;
}

export interface CertificateMetadata {
  name: string;
  description: string;
  image: string;
  attributes: {
    trait_type: string;
    value: string | number;
  }[];
}

export type NotificationType = 'success' | 'error' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
}