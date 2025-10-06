
import { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { MainTabs } from "@/components/MainTabs";

const Index = () => {
  const [openDialog, setOpenDialog] = useState<'mission' | 'approach' | 'expertise' | null>(null);

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="fixed inset-0 w-full h-full animate-gradient -z-10" />
      
      <Header onOpenDialog={setOpenDialog} />
      <main className="flex-1 relative z-10 pt-20">
        <MainTabs openDialog={openDialog} onCloseDialog={() => setOpenDialog(null)} />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
