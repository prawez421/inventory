import React, { useState, useEffect } from "react";
import { 
  Search, 
  Bell, 
  ChevronDown, 
  LogOut, 
  Settings, 
  UserCheck 
} from "lucide-react";

// Axios file import
import { getUserProfile } from "../../api/Axios";

const Navbar = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [user, setUser] = useState({
    name: "",
    email: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Pehle LocalStorage se check karein (Fast rendering ke liye)
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser({
          name: parsed.name || parsed.username || "User",
          email: parsed.email || "",
        });
        setLoading(false);
      } catch (err) {
        console.error("LocalStorage parse error:", err);
      }
    }

    // 2. Direct Backend API Call
    const fetchUserData = async () => {
      try {
        const res = await getUserProfile();
        
        // Response key check (res.data OR res.data.user OR res.data.data)
        const apiUser = res?.data?.user || res?.data?.data || res?.data;

        if (apiUser && apiUser.email) {
          const updatedUser = {
            name: apiUser.name || apiUser.username || "Admin User",
            email: apiUser.email,
          };
          setUser(updatedUser);
          // LocalStorage bhi update kar dein taaki next time instant load ho
          localStorage.setItem("user", JSON.stringify(updatedUser));
        }
      } catch (error) {
        console.error("Error fetching user profile from API:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  // Helper: Name se Initials (e.g. "Rahul Sharma" -> "RS")
  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="flex items-center justify-between px-6 py-3">
        
        {/* Search Bar */}
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search products, suppliers, invoices..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
            />
          </div>
        </div>

        {/* Right Action Icons & User Profile */}
        <div className="flex items-center gap-4">
          
          {/* Notification Button */}
          <button 
            type="button" 
            className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
          </button>

          {/* Vertical Divider */}
          <div className="h-6 w-px bg-slate-200"></div>

          {/* User Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-slate-100 transition focus:outline-none cursor-pointer"
            >
              {/* Dynamic Avatar Initials / Skeleton Loader */}
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm select-none">
                {loading ? "..." : getInitials(user.name)}
              </div>
              
              {/* Dynamic Backend Data */}
              <div className="hidden md:block text-left">
                {loading ? (
                  <div className="space-y-1">
                    <div className="h-3.5 w-24 bg-slate-200 animate-pulse rounded"></div>
                    <div className="h-3 w-32 bg-slate-100 animate-pulse rounded"></div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-slate-800 leading-none capitalize">
                      {user.name || "User"}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 leading-none">
                      {user.email || "No Email Found"}
                    </p>
                  </>
                )}
              </div>
              
              <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Menu Dropdown */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-50">
                <div className="px-4 py-2 border-b border-slate-100 md:hidden">
                  <p className="text-sm font-semibold text-slate-800 capitalize">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                
                <a
                  href="#profile"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition"
                >
                  <UserCheck className="w-4 h-4" />
                  My Profile
                </a>
                <a
                  href="#settings"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition"
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </a>
                
                <div className="border-t border-slate-100 my-1"></div>
                
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};

export default Navbar;