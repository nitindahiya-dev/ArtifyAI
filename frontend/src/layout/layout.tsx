// /projects/ArtifyAI/frontend/src/layout/Layout.tsx
import React from "react";
import Head from "next/head";
import Footer from "./Footer";
import Header from "./Header";
import Lightning from "@/components/Lightning";
import { WalletProvider } from "@/context/WalletContext";

type LayoutProps = {
  children: React.ReactNode;
};

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <WalletProvider>
      <Head>
        <title>ArtifyAI</title>
        <meta name="description" content="AI-powered Art Authentication Platform" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div className="relative min-h-screen">
        <Lightning
          hue={260}
          xOffset={0}
          speed={0.6}
          intensity={0.8}
          size={1}
        />
        <Header />
        <main className="max-w-7xl mx-auto p-4">
          {children}
        </main>
        <Footer />
      </div>
    </WalletProvider>
  );
};

export default Layout;