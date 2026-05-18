import { PenTool, LogOut } from "lucide-react";

interface NavbarProps {
  onAuthClick?: () => void;
  onDashboardClick?: () => void;
  onLogout?: () => void;
  user?: any;
}

export default function Navbar({ onAuthClick, onDashboardClick, onLogout, user }: NavbarProps) {
  return (
    <nav className="h-16 fixed top-0 left-0 right-0 z-50 px-8 border-b border-zinc-800/50 flex items-center justify-between shrink-0 bg-[#09090B]/80 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <div className="w-4 h-4 bg-white rotate-45 rounded-sm"></div>
        </div>
        <span className="font-bold text-xl tracking-tight text-[#FAFAFA]">creator<span className="text-emerald-500">.</span></span>
      </div>
      
      <div className="flex items-center gap-6">
        {user ? (
          <>
            <div className="flex items-center gap-4 text-sm font-medium text-zinc-400">
               <button onClick={onDashboardClick} className="hover:text-[#FAFAFA] transition-colors">Drafts</button>
            </div>
            <div className="h-4 w-[1px] bg-zinc-800 hidden sm:block"></div>
            <div className="flex items-center gap-3">
               <span className="text-sm text-zinc-400 hidden sm:inline">
                 {user.email}
               </span>
               <button 
                 onClick={onLogout}
                 className="text-zinc-500 hover:text-red-400 transition-colors"
                 title="Sign out"
               >
                 <LogOut className="w-4 h-4" />
               </button>
            </div>
          </>
        ) : (
          <button
            onClick={onAuthClick}
            className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-black bg-[#FAFAFA] rounded-lg hover:bg-emerald-500 hover:text-[#FAFAFA] transition-all shadow-lg active:scale-[0.98]"
          >
            Get Started
          </button>
        )}
      </div>
    </nav>
  );
}
