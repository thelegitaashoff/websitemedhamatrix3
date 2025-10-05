import React from "react";
import { Button } from "./ui/button";
import { ArrowRight, Users, Shield, Star } from "lucide-react";
import brainHeroImage from "../assets/new-brain-hero.jpg";

const HeroSection = () => {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gray-900 overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <div 
          className="w-full h-full bg-cover bg-center bg-no-repeat opacity-45 transform scale-105 transition-transform duration-1000 hover:scale-110"
          style={{
            backgroundImage: `url(${brainHeroImage})`,
            filter: 'blur(0.5px) brightness(1.2) contrast(1.3) saturate(1.1)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/70 via-secondary/60 to-accent/70"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/10 to-black/20"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center px-6 py-3 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white mb-8 shadow-2xl">
            <Star className="w-4 h-4 mr-2 text-yellow-300" />
            <span className="text-sm font-semibold tracking-wide">Trusted by 10,000+ Counselors</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight drop-shadow-2xl">
            <span className="block text-shadow-lg">Your IQ, Your Future</span>
            <span className="block bg-gradient-to-r from-cyan-200 via-blue-200 to-purple-200 bg-clip-text text-transparent drop-shadow-lg">
               Let's Build It
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
            Join MedhaMatrix - the comprehensive platform designed specifically for professional counselors 
            to manage clients, schedule sessions.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Button 
              size="lg" 
              className="bg-white/95 text-primary hover:bg-white hover:scale-105 px-8 py-6 text-lg font-bold shadow-2xl backdrop-blur-sm transition-all duration-300"
              onClick={() => scrollToSection("features")}
            >
              Get Started Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="border-white/50 text-white hover:bg-white/20 hover:scale-105 px-8 py-6 text-lg font-semibold backdrop-blur-sm transition-all duration-300 shadow-xl"
              onClick={() => scrollToSection("about")}
            >
              Learn More
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Users className="w-6 h-6 text-white/80 mr-2" />
                <span className="text-3xl font-bold text-white">10K+</span>
              </div>
              <p className="text-white/70">Active Counselors</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Shield className="w-6 h-6 text-white/80 mr-2" />
                <span className="text-3xl font-bold text-white">100%</span>
              </div>
              <p className="text-white/70">HIPAA Compliant</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Star className="w-6 h-6 text-white/80 mr-2" />
                <span className="text-3xl font-bold text-white">4.9</span>
              </div>
              <p className="text-white/70">Average Rating</p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;