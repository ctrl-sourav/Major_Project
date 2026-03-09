export type Role = "FARMER" | "DISTRIBUTOR" | "RETAILER" | "ADMIN";

export interface User {
  _id: string;
  userId: string;
  role: Role;
  publicKey: string;
  createdAt: string;
}

export interface LedgerEntry {
  _id: string;
  productId: string;
  productName?: string;
  origin?: string;
  ownerRole: "FARMER" | "DISTRIBUTOR" | "RETAILER";
  basePrice?: number;
  currentPrice?: number;
  previousHash: string;
  currentHash: string;
  digitalSignature: string;
  timestamp: string;
}

export interface ProductSummary {
  productId: string;
  productName: string;
  origin: string;
  basePrice: number;
  currentPrice: number | null;
  lastOwner: string;
  status: string;
  timestamp: string;
}

export interface RegisterResponse {
  message: string;
  publicKey: string;
  privateKey: string;
}

export interface AddProductResponse {
  message: string;
  entry: LedgerEntry;
  qrCode: string;
}

export interface UpdateResponse {
  message: string;
  entry: LedgerEntry;
}

export interface VerifyResponse {
  productId: string;
  verified: boolean;
  reason: string;
  history: LedgerEntry[];
}
