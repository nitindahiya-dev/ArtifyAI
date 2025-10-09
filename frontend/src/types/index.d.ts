export interface AIReport {
  prediction: string;  // e.g., "authentic" or "fake"
  confidence: number;  // 0-1 probability
  cid: string;  // IPFS CID
  similar_works: { path: string; similarity: number }[];  // Similar artworks
  signature?: string;  // Backend-generated signature for minting (hex '0x...')
  meta?: Record<string, any>;  // Optional metadata
}

export interface InferenceResult {
  cid: string;
  report: AIReport;
}