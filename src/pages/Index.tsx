import React, { Suspense, lazy } from "react";
import Header from "../components/Header";
import HeroSection from "../components/HeroSection";
import FeaturesSection from "../components/FeaturesSection";
import AboutSection from "../components/AboutSection";
import ServicesSection from "../components/ServicesSection";
import GallerySection from "../components/GallerySection";
import ContactSection from "../components/ContactSection";
import Footer from "../components/Footer";

// Lazy load TeamSection due to large images
const TeamSection = lazy(() => import("../components/TeamSection"));

// Loading component for sections
const SectionLoader = () => (
  <div className="py-20 flex items-center justify-center">
    <div className="animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-48 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-32"></div>
    </div>
  </div>
);

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <HeroSection />
      <FeaturesSection />
      <AboutSection />
      <ServicesSection />
      <GallerySection />
      <Suspense fallback={<SectionLoader />}>
        <TeamSection />
      </Suspense>
      <ContactSection />
      <Footer />
    </div>
  );
};

export default Index;
