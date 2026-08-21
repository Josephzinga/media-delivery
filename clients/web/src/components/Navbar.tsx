import { authService } from "@/lib/api";
import { useUserStore } from "@/stores/user.store";
import { Link } from "@tanstack/react-router";
import { Film, Upload, LogOut, User, Grid } from "lucide-react";

export default function Navbar() {
  const { user } = useUserStore();

  return (
    <nav className="sticky top-0 z-50 bg-dark-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-white hidden sm:block">
              Media Delivery
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white transition-colors rounded-lg hover:bg-slate-800"
            >
              <Grid className="w-4 h-4" />
              <span className="hidden sm:inline">Medias</span>
            </Link>

            <Link
              to="/?upload=true"
              className="flex items-center gap-2 px-3 py-2 text-sm bg-primary-600/10 text-primary-400 hover:bg-primary-600/20 transition-colors rounded-lg"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Uploader</span>
            </Link>

            <div className="flex items-center gap-2 pl-4 border-l border-slate-700">
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                <User className="w-4 h-4 text-slate-300" />
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-white">
                  {user?.fullName || "Utilisateur"}
                </p>
                <p className="text-xs text-slate-500 capitalize">
                  {user?.role}
                </p>
              </div>
              <button
                onClick={authService.logout}
                className="ml-2 p-2 text-slate-500 hover:text-red-400 transition-colors rounded-lg hover:bg-slate-800"
                title="Deconnexion"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
