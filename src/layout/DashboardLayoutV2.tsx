import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { SignOutButton, UserButton, useUser } from "@clerk/clerk-react";
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  History,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Users,
  X,
} from "lucide-react";
import { Toaster } from "react-hot-toast";
import { images } from "@/assets/assets";
import { contactApi } from "@/dashboardV2/adminApi";
import { bnNum } from "@/dashboardV2/adminUi";

/*
 * DashboardLayoutV2 — light warm admin shell (approved demo design):
 * white/cream sidebar, gold accent, Bangla labels, mobile drawer.
 * Bangla: font-bengali, no letter-spacing/uppercase, line-height >= 1.6.
 */

const NAV = [
  { to: "/dashboard-v2", label: "ড্যাশবোর্ড", icon: LayoutDashboard, end: true },
  { to: "/dashboard-v2/blogs", label: "ব্লগ", icon: BookOpen, end: false },
  { to: "/dashboard-v2/news", label: "নিউজ", icon: Newspaper, end: false },
  { to: "/dashboard-v2/members", label: "অ্যাসোসিয়েটস", icon: Users, end: false },
  { to: "/dashboard-v2/messages", label: "মেসেজ", icon: Mail, end: false },
  { to: "/dashboard-v2/stats", label: "পরিসংখ্যান", icon: BarChart3, end: false },
];

export default function DashboardLayoutV2() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const location = useLocation();
  const { user } = useUser();

  const refreshUnread = useCallback(async () => {
    try {
      setUnread(await contactApi.unreadCount());
    } catch {
      /* badge is best-effort; inbox page surfaces real errors */
    }
  }, []);

  useEffect(() => {
    void refreshUnread();
    const t = window.setInterval(() => void refreshUnread(), 60_000);
    return () => window.clearInterval(t);
  }, [refreshUnread, location.pathname]);

  useEffect(() => setDrawerOpen(false), [location.pathname]);

  const sidebar = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="border-b border-[#eee3cb] px-5 pb-4 pt-6">
        <img src={images.logoV2} alt="Shamiul Islam & Associates" className="h-12 w-12 rounded-full border border-[#dbb671] object-cover" />
        <h2 className="mt-2.5 text-base font-extrabold leading-[1.6] text-[#0b1220]">
          অ্যাডমিন প্যানেল
        </h2>
        <p className="text-[13px] leading-[1.6] text-[#a87f3d]">Shamiul Islam &amp; Associates</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="অ্যাডমিন মেনু">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative my-0.5 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold leading-[1.6] transition ${
                isActive
                  ? "bg-gradient-to-r from-[#dbb671]/35 to-[#dbb671]/10 text-[#0b1220] shadow-[0_4px_14px_rgba(195,154,82,0.18)] before:absolute before:-left-3 before:top-[20%] before:h-[60%] before:w-1 before:rounded before:bg-[#dbb671]"
                  : "text-[#4a5872] hover:translate-x-0.5 hover:bg-[#dbb671]/15 hover:text-[#0b1220]"
              }`
            }
          >
            <item.icon className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
            {item.to.endsWith("/messages") && unread > 0 ? (
              <span className="ml-auto rounded-full bg-[#c0392b] px-2 py-0.5 text-[11px] font-bold leading-[1.4] text-white">
                {bnNum(unread)}
              </span>
            ) : null}
          </NavLink>
        ))}

        <div className="mx-3 my-4 border-t border-[#eee3cb]" />

        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold leading-[1.6] text-[#4a5872] transition hover:bg-[#dbb671]/15 hover:text-[#0b1220]"
        >
          <ExternalLink className="h-5 w-5 shrink-0" />
          ওয়েবসাইট দেখুন
        </Link>
        <Link
          to="/dashboard/secure/admin-panel"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold leading-[1.6] text-[#4a5872] transition hover:bg-[#dbb671]/15 hover:text-[#0b1220]"
        >
          <History className="h-5 w-5 shrink-0" />
          পুরনো প্যানেল
        </Link>
      </nav>

      {/* User / sign out (same Clerk pattern as old AppSideBar) */}
      <div className="border-t border-[#eee3cb] px-5 py-4">
        <div className="flex items-center gap-3">
          <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "h-9 w-9" } }} />
          <div className="min-w-0 flex-1">
            <b className="block truncate text-sm leading-[1.6] text-[#0b1220]">
              {user?.fullName || user?.firstName || "অ্যাডমিন"}
            </b>
            <span className="block truncate text-[13px] leading-[1.6] text-[#7a8499]">
              {user?.primaryEmailAddress?.emailAddress || ""}
            </span>
          </div>
        </div>
        <SignOutButton>
          <button
            type="button"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#e2dac8] bg-white px-4 py-2 font-bold leading-[1.6] text-[#c0392b] transition hover:border-red-300 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            লগ আউট
          </button>
        </SignOutButton>
      </div>
    </div>
  );

  return (
    <div className="font-bengali flex min-h-screen bg-[#f5f2ec] text-[#16233d]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[262px] shrink-0 border-r border-[#eae2d0] bg-gradient-to-b from-white to-[#faf6ee] shadow-[6px_0_28px_rgba(120,96,48,0.07)] lg:block">
        {sidebar}
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-16 items-center gap-3 border-b border-[#e6dfd0] bg-[#f5f2ec]/90 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="মেনু খুলুন"
          className="grid h-10 w-10 place-items-center rounded-[10px] border border-[#e2dac8] bg-white text-[#0b1220] shadow-sm"
        >
          <Menu className="h-5 w-5" />
        </button>
        <img src={images.logoV2} alt="" className="h-9 w-9 rounded-full border border-[#dbb671] object-cover" />
        <b className="leading-[1.6] text-[#0b1220]">অ্যাডমিন প্যানেল</b>
        {unread > 0 ? (
          <Link
            to="/dashboard-v2/messages"
            className="ml-auto rounded-full bg-[#c0392b] px-2.5 py-0.5 text-xs font-bold leading-[1.6] text-white"
          >
            {bnNum(unread)}টি নতুন মেসেজ
          </Link>
        ) : null}
      </div>

      {/* Mobile drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-[#0b1220]/50" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[272px] bg-gradient-to-b from-white to-[#faf6ee] shadow-2xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="মেনু বন্ধ করুন"
              className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-[#7a8499] transition hover:bg-[#f5f2ec]"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      ) : null}

      {/* Main */}
      <main className="min-w-0 flex-1 px-4 pb-16 pt-20 sm:px-6 lg:px-8 lg:pt-8">
        <Outlet />
      </main>

      <Toaster position="bottom-center" toastOptions={{ style: { fontFamily: "'Anek Bangla', sans-serif" } }} />
    </div>
  );
}
