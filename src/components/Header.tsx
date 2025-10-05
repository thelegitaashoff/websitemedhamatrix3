import React from "react";
import { useState } from "react";
import { Button } from "./ui/button";
import { Menu, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showMobileAuthModal, setShowMobileAuthModal] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <img src="/app_logo.png" alt="MedhaMatrix Logo" className="w-6 h-6 bg-white rounded p-1 shadow" />
            </div>
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              MedhaMatrix
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => scrollToSection("features")}
              className="text-foreground hover:text-primary transition-colors"
            >
              Features
            </button>
            <button 
              onClick={() => scrollToSection("about")}
              className="text-foreground hover:text-primary transition-colors"
            >
              About
            </button>
            <button 
              onClick={() => scrollToSection("services")}
              className="text-foreground hover:text-primary transition-colors"
            >
              Services
            </button>
            <button 
              onClick={() => scrollToSection("gallery")}
              className="text-foreground hover:text-primary transition-colors"
            >
              Gallery
            </button>
            <button 
              onClick={() => scrollToSection("team")}
              className="text-foreground hover:text-primary transition-colors"
            >
              Team
            </button>
            <button 
              onClick={() => scrollToSection("contact")}
              className="text-foreground hover:text-primary transition-colors"
            >
              Contact
            </button>
          </nav>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
              <DialogTrigger asChild>
                <Button variant="ghost" onClick={() => { setAuthMode("login"); setShowAuthModal(true); }}>
                  Login
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {authMode === "login" ? "Login to MedhaMatrix" : "Join MedhaMatrix"}
                  </DialogTitle>
                </DialogHeader>
                {authMode === "login" ? (
                  <LoginForm 
                    onSwitchToRegister={() => setAuthMode("register")} 
                    onClose={() => setShowAuthModal(false)}
                  />
                ) : (
                  <RegisterForm 
                    onSwitchToLogin={() => setAuthMode("login")} 
                    onClose={() => setShowAuthModal(false)}
                  />
                )}
              </DialogContent>
            </Dialog>

            <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
              <DialogTrigger asChild>
                <Button onClick={() => { setAuthMode("register"); setShowAuthModal(true); }}>
                  Sign Up
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {authMode === "login" ? "Login to MedhaMatrix" : "Join MedhaMatrix"}
                  </DialogTitle>
                </DialogHeader>
                {authMode === "login" ? (
                  <LoginForm 
                    onSwitchToRegister={() => setAuthMode("register")} 
                    onClose={() => setShowAuthModal(false)}
                  />
                ) : (
                  <RegisterForm 
                    onSwitchToLogin={() => setAuthMode("login")} 
                    onClose={() => setShowAuthModal(false)}
                  />
                )}
              </DialogContent>
            </Dialog>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 py-4 border-t">
            <nav className="flex flex-col space-y-4">
              <button 
                onClick={() => scrollToSection("features")}
                className="text-left text-foreground hover:text-primary transition-colors"
              >
                Features
              </button>
              <button 
                onClick={() => scrollToSection("about")}
                className="text-left text-foreground hover:text-primary transition-colors"
              >
                About
              </button>
              <button 
                onClick={() => scrollToSection("services")}
                className="text-left text-foreground hover:text-primary transition-colors"
              >
                Services
              </button>
              <button 
                onClick={() => scrollToSection("gallery")}
                className="text-left text-foreground hover:text-primary transition-colors"
              >
                Gallery
              </button>
              <button 
                onClick={() => scrollToSection("team")}
                className="text-left text-foreground hover:text-primary transition-colors"
              >
                Team
              </button>
              <button 
                onClick={() => scrollToSection("contact")}
                className="text-left text-foreground hover:text-primary transition-colors"
              >
                Contact
              </button>
              <div className="flex space-x-4 pt-4">
                <Dialog open={showMobileAuthModal} onOpenChange={setShowMobileAuthModal}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" onClick={() => { setAuthMode("login"); setShowMobileAuthModal(true); }}>
                      Login
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>
                        {authMode === "login" ? "Login to MedhaMatrix" : "Join MedhaMatrix"}
                      </DialogTitle>
                    </DialogHeader>
                    {authMode === "login" ? (
                      <LoginForm 
                        onSwitchToRegister={() => setAuthMode("register")} 
                        onClose={() => setShowMobileAuthModal(false)}
                      />
                    ) : (
                      <RegisterForm 
                        onSwitchToLogin={() => setAuthMode("login")} 
                        onClose={() => setShowMobileAuthModal(false)}
                      />
                    )}
                  </DialogContent>
                </Dialog>

                <Dialog open={showMobileAuthModal} onOpenChange={setShowMobileAuthModal}>
                  <DialogTrigger asChild>
                    <Button onClick={() => { setAuthMode("register"); setShowMobileAuthModal(true); }}>
                      Sign Up
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>
                        {authMode === "login" ? "Login to MedhaMatrix" : "Join MedhaMatrix"}
                      </DialogTitle>
                    </DialogHeader>
                    {authMode === "login" ? (
                      <LoginForm 
                        onSwitchToRegister={() => setAuthMode("register")} 
                        onClose={() => setShowMobileAuthModal(false)}
                      />
                    ) : (
                      <RegisterForm 
                        onSwitchToLogin={() => setAuthMode("login")} 
                        onClose={() => setShowMobileAuthModal(false)}
                      />
                    )}
                  </DialogContent>
                </Dialog>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;