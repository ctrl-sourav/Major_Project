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
  quantity?: number;
  ownerRole: "FARMER" | "DISTRIBUTOR" | "RETAILER";
  signerUserId?: string;
  transportInfo?: string;
  quantityReceived?: number;
  markSold?: boolean;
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
  quantity: number;
  basePrice: number;
  currentPrice: number | null;
  lastOwner: string;
  status: string;
  timestamp: string;
}

export interface RegisterResponse {
  message: string;
  token: string;
  publicKey: string;
  privateKey: string;
  user: {
    userId: string;
    role: Role;
  };
}

export interface LoginResponse {
  message: string;
  token: string;
  user: {
    userId: string;
    role: Role;
  };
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
