"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard,
  Cpu, 
  Users, 
  ShieldCheck, 
  Settings, 
  LogOut,
  Radio,
  Bell,
  Box,
  Network,
  Search
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = React.useState(false);

  React.useEffect(() => {
    if (pathname === "/login") {
      setIsAuthorized(true);
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    } else {
      setIsAuthorized(true);
    }
  }, [pathname, router]);

  if (!isAuthorized && pathname !== "/login") {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="animate-pulse text-blue-500 font-bold tracking-widest text-xs uppercase">Verifying Session...</div>
      </div>
    );
  }

  // Login page - no sidebar/topbar
  if (pathname === "/login") {
    return <div className="min-h-screen bg-[#050505] text-neutral-200">{children}</div>;
  }

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Resellers", icon: Box, href: "/resellers" },
    { name: "Users", icon: Users, href: "/users" },
    { name: "Devices (OLT)", icon: Cpu, href: "/devices" },
    { name: "Services", icon: Network, href: "/services" },
    { name: "ONU Search", icon: Radio, href: "/onus" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#050505] text-neutral-200">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-black flex flex-col fixed h-full z-20">
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
              <ShieldCheck className="text-white w-5 h-5 fill-current" />
            </div>
            <div>
              <h1 className="font-bold text-white tracking-tight leading-none">OLT <span className="text-blue-500">Master</span></h1>
              <p className="text-[10px] text-neutral-600 uppercase font-bold tracking-widest mt-1">Management API</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-blue-600/10 text-blue-500 font-semibold border border-blue-500/20" 
                    : "text-neutral-500 hover:text-neutral-200 hover:bg-white/5"
                )}
              >
                <item.icon size={18} className={cn("transition-colors", isActive ? "text-blue-500" : "group-hover:text-white")} />
                <span className="text-sm">{item.name}</span>
                {isActive && <div className="ml-auto w-1 h-4 bg-blue-500 rounded-full" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-2">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-neutral-500 hover:text-red-500 transition-colors text-sm"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 relative">
        {/* Top Navbar */}
        <div className="flex items-center justify-end mb-8">
          <div className="flex items-center gap-4">
            <button className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-neutral-500 hover:text-white transition-all">
              <Bell size={20} />
            </button>
            <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-sm">
              AD
            </div>
          </div>
        </div>

        {children}
      </main>
    </div>
  );
}
