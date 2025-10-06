
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { LogOut, Calendar, Shield, LogIn } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import ConsultationPopup from "@/components/ConsultationPopup";
import { motion, AnimatePresence } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "react-router-dom";

interface HeaderProps {
  onOpenDialog?: (dialog: 'mission' | 'approach' | 'expertise') => void;
}

const Header = ({ onOpenDialog }: HeaderProps = {}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, signOut, isAdmin } = useAuth();


  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignOut = () => {
    signOut();
  };

  const handleScheduleConsultation = () => {
    setIsConsultationOpen(true);
  };

  const menuItems = [
    { name: "About Us", href: "#about", action: null },
    { name: "Explore Mission", href: "#mission", action: 'mission' as const },
    { name: "View Expertise", href: "#expertise", action: 'expertise' as const },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, item: typeof menuItems[0]) => {
    e.preventDefault();
    if (item.action && onOpenDialog) {
      onOpenDialog(item.action);
    } else {
      const element = document.querySelector(item.href);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-gradient-to-r from-primary/30 to-secondary/30 backdrop-blur-md shadow-lg border-b border-white/20' 
          : 'bg-transparent'
      }`}>
        <div className="container mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2 md:space-x-3 cursor-pointer" onClick={() => window.location.href = '/'}>
            <img 
              src="/lovable-uploads/721b08a2-69a2-443b-9a0b-2a7b34c41468.png" 
              alt="Unaniverse Logo" 
              className="w-12 h-12 md:w-16 md:h-16 object-contain"
            />
            <span className="text-2xl md:text-5xl font-cursive font-bold drop-shadow-2xl bg-gradient-to-r from-[#1F5047] via-[#4A344D] to-[#A02D60] bg-clip-text text-transparent">
              Unaniverse
            </span>
          </div>
          
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Navigation Menu */}
            <div className="relative group">
              <button className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-primary/10 transition text-foreground font-medium text-xs md:text-sm">
                <span>Menu ▾</span>
              </button>

              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute hidden group-hover:block mt-2 w-48 bg-background/10 backdrop-blur-lg rounded-xl shadow-lg border border-white/10 overflow-hidden z-50"
                >
                  {/* Standard Tabs */}
                  {menuItems.map((item) => (
                    <a
                      key={item.name}
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item)}
                      className="block px-4 py-2 text-muted-foreground hover:bg-accent hover:text-primary transition cursor-pointer"
                    >
                      {item.name}
                    </a>
                  ))}

                  {/* Highlighted Discover Mizaj Tab - Dark Green Text */}
                  <a
                    href="#approach"
                    onClick={(e) => {
                      e.preventDefault();
                      if (onOpenDialog) onOpenDialog('approach');
                    }}
                    className="block px-4 py-2 font-semibold flex items-center gap-1
                               hover:scale-105 hover:underline hover:underline-offset-4 
                               transition-transform rounded-md text-[#2D5016] hover:bg-white/5 cursor-pointer"
                  >
                    Discover Mizaj <span className="text-yellow-400">✨</span>
                  </a>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Admin Dashboard Button - Only visible to admin users */}
            {isAdmin && (
              <Link to="/admin/dashboard">
                <Button 
                  variant="default" 
                  size="sm"
                  className="flex items-center gap-1 md:gap-2 text-xs md:text-sm px-2 md:px-4 bg-[#306b59] hover:bg-[#2a5a4f] text-white"
                >
                  <Shield className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Admin Dashboard</span>
                  <span className="sm:hidden">Admin</span>
                </Button>
              </Link>
            )}

            <Button 
              onClick={handleScheduleConsultation}
              variant="outline" 
              size="sm"
              className="flex items-center gap-1 md:gap-2 text-xs md:text-sm px-2 md:px-4"
            >
              <Calendar className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">Schedule Consultation</span>
              <span className="sm:hidden">Consult</span>
            </Button>
            
            {/* Admin Login Button - Only for admin access */}
            {!user && (
              <Link to="/admin-login">
                <Button 
                  variant="default" 
                  size="sm"
                  className="flex items-center gap-1 md:gap-2 text-xs md:text-sm px-3 md:px-4 bg-[#306b59] hover:bg-[#2a5a4f] text-white shadow-md hover:shadow-lg transition-all duration-200 font-medium"
                >
                  <Shield className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Admin Login</span>
                  <span className="sm:hidden">Admin</span>
                </Button>
              </Link>
            )}
            
            {user && (
              <div className="relative">
                <Avatar 
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="w-8 h-8 md:w-10 md:h-10 cursor-pointer border border-border"
                >
                  <AvatarImage src={user.user_metadata?.avatar_url} />
                  <AvatarFallback>
                    {user.user_metadata?.full_name
                      ? user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('')
                      : user.email?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-40 bg-background/10 backdrop-blur-lg rounded-xl shadow-lg border border-white/10 overflow-hidden z-50"
                    >
                      {isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          className="w-full flex items-center gap-2 px-4 py-2 text-muted-foreground hover:bg-accent hover:text-primary transition"
                        >
                          <Shield className="h-4 w-4" />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}
                      <button 
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-4 py-2 text-muted-foreground hover:bg-accent hover:text-destructive transition"
                      >
                        <LogOut size={18} />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </header>
      
      <ConsultationPopup 
        isOpen={isConsultationOpen} 
        onClose={() => setIsConsultationOpen(false)} 
      />
    </>
  );
};

export default Header;
