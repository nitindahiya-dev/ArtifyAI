// frontend/src/pages/index.tsx
import React, { useState } from "react";
import UploadCard from "../components/UploadCard";
import ReportView from "../components/ReportView";
import MintForm from "../components/MintForm";
import { motion } from "framer-motion";
import { NftIcon, ScanIcon, ShieldIcon } from "@/svg/svgs";
import FeatureCard from "@/components/FeatureCard";
import { useWallet } from "@/context/WalletContext";

export default function HomePage() {
  const { walletAddress, connectWallet, networkError } = useWallet();
  const [file, setFile] = useState<File | null>(null);
  const [cid, setCid] = useState<string | null>(null);
  const [report, setReport] = useState<{
    score: number;
    prediction?: string;
    cid: string;
    signature: string;
    similar_works: { path: string; similarity: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFileSelect(f: File) {
    if (!walletAddress) {
      alert("Please connect your wallet first.");
      return;
    }
    setFile(f);
    setCid(null);
    setReport(null);
    setLoading(true);
  }

  async function handleUploadSuccess(report: {
    cid: string;
    report: {
      score: number;
      prediction?: string;
      signature: string;
      similar: { cid: string; similarity: number }[];
    };
  }) {
    setCid(report.cid);
    setReport({
      score: report.report.score,
      prediction: report.report.prediction,
      cid: report.cid,
      signature: report.report.signature,
      similar_works: report.report.similar.map((item) => ({
        path: item.cid,
        similarity: item.similarity,
      })),
    });
    setLoading(false);
  }

  return (
    <div className="text-white mt-36">
      <div className="relative z-10 md:container mx-auto md:px-4 md:py-12 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Transform Art into Verifiable NFTs</h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Upload your artwork, get an AI authenticity report, and mint it as a blockchain-verified NFT with built-in
            provenance tracking.
          </p>
          {networkError && <p className="text-red-500 mt-4">{networkError}</p>}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          <FeatureCard
            icon={<ScanIcon />}
            title="AI Analysis"
            description="Our advanced algorithms examine style, technique, and provenance markers"
          />
          <FeatureCard
            icon={<ShieldIcon />}
            title="Provenance Tracking"
            description="Immutable record of authenticity stored on the blockchain"
          />
          <FeatureCard
            icon={<NftIcon />}
            title="NFT Minting"
            description="Create verifiable digital collectibles with embedded authenticity data"
          />
        </div>

        <div className="bg-gray-900 rounded-2xl p-4 md:p-8 border border-gray-800 shadow-2xl">
          <UploadCard
            onSelect={handleFileSelect}
            onUploadSuccess={handleUploadSuccess}
            walletAddress={walletAddress}
            disabled={loading || !walletAddress}
          />

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-8 flex flex-col items-center py-12"
            >
              <div className="w-16 h-16 border-t-2 border-white rounded-full animate-spin mb-6"></div>
              <h3 className="text-xl font-semibold mb-2">Analyzing Artwork</h3>
              <p className="text-gray-400">Our AI is examining your artwork's unique characteristics...</p>
            </motion.div>
          )}

          {report && cid && (
            <>
              <ReportView
                report={{
                  ...report,
                  confidence: report.score, // Map score to confidence for backward compatibility
                }}
              />
              <MintForm
                cid={report.cid}
                score={report.score}
                prediction={report.prediction}
                signature={report.signature}
                onMintSuccess={(txHash, tokenId) => {
                  console.log("Minted:", txHash, tokenId);
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}