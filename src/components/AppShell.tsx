import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  LogIn,
  LogOut,
  Menu,
  PhoneCall,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

export interface NavItem {
  id: string;
  label: string;
  shortLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface AppShellProps {
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onOpenEmergency: () => void;
  onOpenCallback: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  navItems,
  activeTab,
  onSelectTab,
  onOpenEmergency,
  onOpenCallback,
  children,
}) => {
  const { currentUser, isGuest, role, settings, openAuth, logout, toasts, dismissToast } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const roleBadge =
    role === 'admin'
      ? { label: 'ADMIN ผู้ดูแลระบบ', cls: 'bg-[#FFC811] text-[#16191D]' }
      : role === 'staff'
      ? {
          label:
            currentUser?.specialty === 'field_epcms'
              ? 'ช่างเทคนิค EPCms'
              : currentUser?.specialty === 'logistics_lpg_lng'
              ? 'ฝ่ายจัดส่ง LPG/LNG'
              : 'เจ้าหน้าที่ Call Center',
          cls: 'bg-[#1D3C85] text-white',
        }
      : role === 'customer'
      ? {
          label: currentUser?.segment === 'B2B' ? 'ลูกค้าองค์กร B2B' : 'ลูกค้าสมาชิก B2C',
          cls: 'bg-[#006D28] text-white',
        }
      : { label: 'ผู้เยี่ยมชม (Guest)', cls: 'bg-slate-200 text-slate-800' };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7F9]">
      {/* Live System Announcement Banner (editable by Admin) */}
      {settings.showAnnouncement && settings.announcementBanner && (
        <div className="bg-[#006D28] text-white text-[11px] sm:text-xs py-1.5 px-3 text-center">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#FFC811] shrink-0 hidden sm:inline" />
            <span className="line-clamp-1">{settings.announcementBanner}</span>
          </div>
        </div>
      )}

      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-2xs">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-15 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="เปิดเมนูนำทาง"
              className="lg:hidden rounded-xl p-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo variant="light" />
          </div>

          {/* Right Quick Actions: Call Center + Emergency + User Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Call Center Quick Action */}
            <button
              type="button"
              onClick={onOpenCallback}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-[#FFC811] px-3 py-1.5 text-xs font-medium text-slate-700 transition cursor-pointer"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#006D28]" />
              <span className="font-numeric font-bold text-[#16191D]">{settings.hqPhone}</span>
              <span className="text-slate-400">|</span>
              <span>ขอโทรกลับ</span>
            </button>

            {/* Emergency SOS Button */}
            <button
              type="button"
              onClick={onOpenEmergency}
              className="sos-pulse inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white px-2.5 sm:px-3.5 py-2 text-xs font-semibold transition cursor-pointer"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">แจ้งเหตุฉุกเฉิน 24 ชม.</span>
              <span className="sm:hidden">SOS</span>
            </button>

            {/* User Badge & Auth Actions */}
            {isGuest || !currentUser ? (
              <div className="flex items-center gap-1.5">
                <span className="hidden sm:inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                  โหมด Guest
                </span>
                <button
                  type="button"
                  onClick={() => openAuth('login')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] px-3 py-2 text-xs font-semibold transition cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>เข้าสู่ระบบ</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-1 sm:pl-2 border-l border-slate-200">
                <div className="hidden xl:flex flex-col items-end leading-tight">
                  <span className="text-xs font-semibold text-slate-800 max-w-[160px] truncate">
                    {currentUser.name}
                  </span>
                  <span className={`mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium ${roleBadge.cls}`}>
                    {roleBadge.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openAuth('login')}
                  title="สลับบัญชีทดสอบ"
                  className="hidden sm:inline-flex items-center rounded-xl border border-slate-200 hover:bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 cursor-pointer"
                >
                  สลับบทบาท
                </button>
                <button
                  type="button"
                  onClick={logout}
                  title="ออกจากระบบ"
                  className="rounded-xl border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 p-2 text-slate-600 transition cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Body with Desktop Sidebar */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Desktop Persistent Sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#16191D] text-white min-h-[calc(100vh-4rem)] sticky top-16 self-start">
          {/* Active Role Card */}
          <div className="p-4 border-b border-white/10">
            <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-semibold ${roleBadge.cls}`}>
              {roleBadge.label}
            </span>
            <div className="mt-2 text-sm font-semibold text-white truncate">
              {currentUser ? currentUser.name : 'ผู้เยี่ยมชมทั่วไป (Guest)'}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {currentUser?.companyName || currentUser?.email || 'เข้าถึงได้เฉพาะบริการสาธารณะ'}
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-[#FFC811] text-[#16191D] font-semibold shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`font-numeric rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isActive ? 'bg-[#16191D] text-[#FFC811]' : 'bg-red-600 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Corporate Call Center Contact Box inside Sidebar */}
          <div className="p-3.5 m-3 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs">
            <div className="font-semibold text-[#FFC811] flex items-center gap-1.5">
              <PhoneCall className="h-3.5 w-3.5" />
              ศูนย์บริการ Call Center
            </div>
            <div className="text-slate-300 space-y-0.5 text-[11px]">
              <div>
                สนง.ใหญ่: <strong className="font-numeric text-white">{settings.hqPhone}</strong>
              </div>
              <div>
                สายด่วน LPG: <strong className="font-numeric text-[#FFC811]">{settings.lpgHotline}</strong>
              </div>
              <div className="text-slate-400">LINE: {settings.lineOa}</div>
            </div>
            <button
              type="button"
              onClick={onOpenCallback}
              className="w-full rounded-lg bg-white/10 hover:bg-white/20 text-white py-1.5 text-[11px] font-medium transition cursor-pointer"
            >
              ฝากเบอร์ให้โทรกลับ
            </button>
          </div>
        </aside>

        {/* Tablet & Mobile Slide-over Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="relative z-10 w-72 max-w-[85vw] bg-[#16191D] text-white flex flex-col h-full shadow-2xl">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <BrandLogo variant="dark" compact />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-4 border-b border-white/10">
                <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold ${roleBadge.cls}`}>
                  {roleBadge.label}
                </span>
                <div className="mt-1.5 text-sm font-semibold">
                  {currentUser ? currentUser.name : 'ผู้เยี่ยมชม (Guest)'}
                </div>
                <div className="text-xs text-slate-400 truncate">
                  {currentUser?.companyName || currentUser?.email || 'บริการพื้นฐาน'}
                </div>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        setDrawerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium cursor-pointer ${
                        isActive
                          ? 'bg-[#FFC811] text-[#16191D] font-semibold'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="font-numeric rounded-full bg-red-600 text-white px-2 py-0.5 text-[10px] font-bold">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-white/10 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenCallback();
                  }}
                  className="w-full rounded-xl bg-white/10 py-2 text-xs font-medium text-white cursor-pointer"
                >
                  ขอ Call Center โทรกลับ ({settings.hqPhone})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    openAuth('login');
                  }}
                  className="w-full rounded-xl bg-[#FFC811] py-2 text-xs font-semibold text-[#16191D] cursor-pointer"
                >
                  {currentUser ? 'สลับบัญชีทดสอบ / บทบาท' : 'เข้าสู่ระบบ / สมัครสมาชิก'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Scrollable Viewport */}
        <main className="flex-1 min-w-0 px-3.5 sm:px-6 lg:px-8 py-5 sm:py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile & Tablet Sticky Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.min(navItems.length, 5)}, minmax(0, 1fr))` }}>
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-2 px-1 transition cursor-pointer ${
                  isActive ? 'text-[#006D28]' : 'text-slate-500'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-[#FFC811]" />
                )}
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -right-2 -top-1.5 font-numeric rounded-full bg-red-600 text-white px-1.5 text-[9px] font-bold leading-4">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="mt-0.5 text-[10px] font-medium truncate max-w-full">
                  {item.shortLabel || item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Notifications */}
      <div className="fixed bottom-20 lg:bottom-5 right-3 sm:right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-1.5rem)] pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs sm:text-sm shadow-lg border ${
              t.type === 'error'
                ? 'bg-red-600 text-white border-red-700'
                : t.type === 'warning'
                ? 'bg-amber-500 text-[#16191D] border-amber-600 font-medium'
                : t.type === 'info'
                ? 'bg-[#16191D] text-white border-slate-700'
                : 'bg-[#006D28] text-white border-emerald-800'
            }`}
          >
            <Bell className="h-4 w-4 shrink-0 mt-0.5" />
            <span className="flex-1 leading-snug">{t.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="opacity-80 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
