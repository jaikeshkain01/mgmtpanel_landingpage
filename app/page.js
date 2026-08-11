import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Pricing from "@/components/Pricing";
import CtaBanner from "@/components/CtaBanner";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import ScrollFx from "@/components/ScrollFx";

export default function Home() {
  return (
    <>
      <ScrollFx />
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Features />
        <Pricing />
        <CtaBanner />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
