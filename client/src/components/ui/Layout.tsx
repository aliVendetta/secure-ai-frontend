import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Camera, Bell, PlusCircle, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/dashboard", label: "Cameras", icon: Camera },
    { href: "/alerts", label: "Alerts", icon: Bell },
    { href: "/add-camera", label: "Add Camera", icon: PlusCircle },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-foreground overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 glass-panel z-50 sticky top-0">
        <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          OmniView
        </h1>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-muted-foreground hover:text-white"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <AnimatePresence>
        <motion.aside 
          className={cn(
            "fixed inset-0 z-40 bg-black/95 md:bg-transparent md:static md:w-72 md:flex-shrink-0 flex flex-col md:border-r border-white/5",
            isMobileMenuOpen ? "flex" : "hidden md:flex"
          )}
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -100, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="p-8 hidden md:block">
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              OmniView
            </h1>
            <p className="text-xs text-muted-foreground mt-2 uppercase tracking-widest font-semibold">
              Surveillance System
            </p>
          </div>

          <nav className="flex-1 px-4 py-8 md:py-0 space-y-2">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className={cn(
                  "flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-[0_0_20px_rgba(255,255,255,0.1)]" 
                    : "text-muted-foreground hover:text-white hover:bg-white/5"
                )}>
                    <Icon size={20} className={cn(isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-white")} />
                    <span className="font-medium">{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="active-indicator"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500"
                      />
                    )}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 mt-auto border-t border-white/5">
            <button
              onClick={logout}
              className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors"
            >
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </motion.aside>
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative h-[calc(100vh-64px)] md:h-screen scroll-smooth">
        <div className="max-w-7xl mx-auto p-4 md:p-8 lg:p-12 pb-24">
           {children}
        </div>
      </main>
    </div>
  );
}
