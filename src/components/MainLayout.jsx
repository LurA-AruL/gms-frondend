import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthProvider";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  ChevronRight,
  LogOut,
  Home,
  Users,
  Receipt,
  UserPlus,
  Settings,
  User,
  ChevronDown,
  Bell,
  Calendar,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: Home, to: "/dashboard" },
  { label: "Members", icon: Users, to: "/members" },
  { label: "Register", icon: UserPlus, to: "/members/register" },
  { label: "Unpaid", icon: Receipt, to: "/unpaid" },
];

export default function MainLayout({
  children,
  title = "Dashboard",
  subtitle = "",
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Use authenticated user from context
  let user = {
    name: "Admin User",
    email: "admin@fittrack.com",
    role: "Administrator",
  };
  let logout = () => navigate("/login");
  try {
    const auth = useAuth();
    if (auth?.user) user = auth.user;
    if (typeof auth?.logout === "function") logout = auth.logout;
  } catch (e) {
    // no auth provider available; keep fallback
  }

  const displayName =
    (user && (user.name || user.full_name || user.fullName || user.email)) ||
    "Admin User";
  const userRole = (user && (user.role || "Administrator")) || "Administrator";

  const handleLogout = () => {
    if (typeof logout === "function") logout();
    else navigate("/login");
  };

  const profileMenu = [
    { label: "Profile", icon: User, onClick: () => navigate("/profile") },
    { label: "Settings", icon: Settings, onClick: () => navigate("/settings") },
    { label: "Logout", icon: LogOut, onClick: handleLogout, danger: true },
  ];

  const UserProfileSection = ({ isMobile = false }) => (
    <div className={`${isMobile ? "" : "border-t"}`}>
      <button
        onClick={() => setProfileOpen(!profileOpen)}
        className={`w-full flex items-center space-x-3 px-4 py-4 hover:bg-gray-50 transition-all rounded-lg ${
          isMobile ? "border-t" : ""
        }`}
      >
        <div className="h-10 w-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
          {String(displayName).charAt(0)}
        </div>
        <div className="text-left flex-1 min-w-0">
          <p className="font-semibold text-gray-900 truncate">{displayName}</p>
          <p className="text-xs text-gray-500 capitalize">{userRole}</p>
        </div>
        <ChevronDown
          size={18}
          className={`text-gray-500 transition-transform ${
            profileOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {profileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setProfileOpen(false)}
          />

          {/* Menu */}
          <div
            className={`${
              isMobile ? "" : "absolute bottom-full left-4 right-4 mb-2"
            } absolute bottom-full left-4 right-4 mb-2 bg-white rounded-lg shadow-xl border overflow-hidden z-50`}
          >
            {profileMenu.map((item, idx) => (
              <button
                key={idx}
                onClick={() => {
                  item.onClick();
                  setProfileOpen(false);
                  if (isMobile) setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 transition-all text-left ${
                  item.danger
                    ? "text-red-600 hover:bg-red-50"
                    : "text-gray-700 hover:bg-gray-50"
                } ${idx === 0 ? "border-b" : ""}`}
              >
                <item.icon size={18} />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen app-theme">
      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden ">
          <div
            className="fixed inset-0 bg-black bg-opacity-50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed left-0 top-0 h-full w-64 bg-white shadow-2xl z-50 flex flex-col">
            <div className="p-1.5 px-6 border-b">
              <h2 className="text-2xl font-bold text-primary">FitTrack Gym</h2>
              <p className="text-sm text-gray-500">Management System</p>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {navItems.map((item) => {
                const active = location.pathname === item.to;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                      active
                        ? "bg-primary-50 text-primary font-semibold"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                    {active && <ChevronRight className="ml-auto" size={20} />}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile User Section */}
            <div className="relative sm:p-4 border-t ">
              <UserProfileSection isMobile />
            </div>
          </div>
        </div>
      )}

      <div className="md:flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 bg-white shadow-lg h-screen sticky top-0 flex flex-col">
          <div className="flex flex-col justify-between h-full ">
            <div>
              <div className="p-1.5 px-6 border-b">
                <h1 className="text-2xl font-bold text-primary">
                  FitTrack Gym
                </h1>
                <p className="text-sm text-gray-500 mt-1">Management System</p>
              </div>

              <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => {
                  const active = location.pathname === item.to;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                        active
                          ? "bg-primary-50 text-primary font-semibold"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Icon size={20} />
                      <span>{item.label}</span>
                      {active && <ChevronRight className="ml-auto" size={18} />}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Desktop User Profile */}
            <div className="relative">
              <UserProfileSection />
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {/* Header */}
          <header className="bg-white shadow-sm border-b sticky top-0 z-20">
            <div className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
                >
                  <Menu size={24} />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
                  {subtitle && (
                    <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
                  )}
                </div>
              </div>

              {/* Notifications and Date/Time */}
              <div className="md:flex items-center space-x-4">
                <button className="relative p-2 rounded-lg hover:bg-gray-100">
                  <Bell size={20} />
                  <span className="absolute -top-0 -right-0 inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-xs bg-red-600 text-white">
                    3
                  </span>
                </button>

                <div className="hidden md:flex text-right flex gap-1 items-center border-gray-500 border-1 bg-gray-50 font-bold px-3  ">
                  <button className="p-2 rounded-lg hover:bg-gray-100">
                    <Calendar size={18} />
                  </button>
                  <div className="text-sm text-gray-700">
                    {now.toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="p-4">{children}</main>
        </div>
      </div>
    </div>
  );
}
