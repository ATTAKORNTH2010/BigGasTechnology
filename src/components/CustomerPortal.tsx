import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Flame,
  Headphones,
  MapPin,
  MessageSquare,
  PhoneCall,
  PlusCircle,
  Search,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BIGGAS_STATIONS,
  BUSINESS_LINE_META,
  CHANNEL_META,
  PRIORITY_META,
  STATUS_META,
} from '../data/seedData';
import { BusinessLine, ServiceCatalogItem } from '../types';
import { EnergyCalculator } from './EnergyCalculator';

interface CustomerPortalProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onOpenEmergency: () => void;
  onOpenCallback: () => void;
  onOpenCreateService: (service: ServiceCatalogItem, note?: string) => void;
  onOpenTicket: (ticketId: string) => void;
}

export const CustomerPortal: React.FC<CustomerPortalProps> = ({
  activeTab,
  onSelectTab,
  onOpenEmergency,
  onOpenCallback,
  onOpenCreateService,
  onOpenTicket,
}) => {
  const { currentUser, services, tickets, settings } = useApp();
  const [filterLine, setFilterLine] = useState<'ALL' | BusinessLine>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  if (!currentUser) return null;

  const myTickets = tickets.filter(
    (t) => t.customerId === currentUser.id || t.customerPhone === currentUser.phone
  );
  const activeTickets = myTickets.filter(
    (t) => t.status !== 'completed' && t.status !== 'cancelled'
  );
  const completedTickets = myTickets.filter((t) => t.status === 'completed');
  const pendingCsat = completedTickets.filter((t) => !t.csatRating);

  const filteredTickets = myTickets.filter((t) => {
    const matchLine = filterLine === 'ALL' || t.businessLine === filterLine;
    const q = searchQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      t.id.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.location.toLowerCase().includes(q);
    return matchLine && matchQ;
  });

  // Tab: Services Catalog (All Unlocked for Member!)
  if (activeTab === 'services') {
    const filteredServices =
      filterLine === 'ALL'
        ? services
        : services.filter((s) => s.businessLine === filterLine);

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
              ศูนย์ขอรับบริการและสั่งซื้อก๊าซ BIGGAS
            </h1>
            <span className="biggas-title-bar" />
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              สิทธิ์สมาชิกเต็มรูปแบบ ({currentUser.segment === 'B2B' ? 'ลูกค้าองค์กร B2B' : 'ลูกค้าทั่วไป B2C'}) — เปิดใบงานออนไลน์เชื่อมตรง Call Center &amp; ทีมช่าง
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'LPG', 'LNG', 'EPCms', 'NGV', 'TPN'] as const).map((bl) => (
              <button
                key={bl}
                type="button"
                onClick={() => setFilterLine(bl)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  filterLine === bl
                    ? 'bg-[#16191D] text-[#FFC811]'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {bl === 'ALL' ? 'ทั้งหมด' : bl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredServices.map((srv) => {
            const bl = BUSINESS_LINE_META[srv.businessLine];
            return (
              <div
                key={srv.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition hover:shadow-md ${
                  srv.category === 'emergency'
                    ? 'bg-red-50/70 border-red-200'
                    : 'bg-white border-slate-200 hover:border-[#FFC811]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="font-numeric rounded-lg px-2.5 py-0.5 text-[11px] font-bold"
                      style={{ backgroundColor: bl.bgLight, color: bl.textDark }}
                    >
                      {srv.businessLine} • {srv.code}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 font-numeric">
                      SLA {srv.slaMinutes} นาที
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 leading-snug">
                    {srv.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#006D28]">{srv.subtitle}</p>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{srv.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#1D3C85]" />
                    {srv.estimatedResponse}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      srv.category === 'emergency'
                        ? onOpenEmergency()
                        : onOpenCreateService(srv)
                    }
                    className={`w-full rounded-xl py-2.5 text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer ${
                      srv.category === 'emergency'
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D]'
                    }`}
                  >
                    <PlusCircle className="h-4 w-4" />
                    เปิดคำขอบริการนี้
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Tab: My Tickets & Real-Time Tracking
  if (activeTab === 'tickets') {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
              ติดตามใบงานและประวัติการใช้บริการ
            </h1>
            <span className="biggas-title-bar" />
          </div>
          <button
            type="button"
            onClick={() => onOpenCreateService(services[1])}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-4 py-2.5 text-xs sm:text-sm cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            เปิดใบงานใหม่
          </button>
        </div>

        {/* Search & Filter */}
        <div className="rounded-2xl bg-white border border-slate-200 p-3.5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเลขใบงาน, หัวข้อ หรือสถานที่..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs sm:text-sm focus:border-[#FFC811] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'LPG', 'LNG', 'EPCms', 'NGV', 'TPN'] as const).map((bl) => (
              <button
                key={bl}
                type="button"
                onClick={() => setFilterLine(bl)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  filterLine === bl
                    ? 'bg-[#1D3C85] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {bl === 'ALL' ? 'ทุกกลุ่ม' : bl}
              </button>
            ))}
          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-600">ยังไม่มีใบงานในหมวดหมู่นี้</p>
            <button
              type="button"
              onClick={() => onSelectTab('services')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC811] px-4 py-2 text-xs font-semibold text-[#16191D] cursor-pointer"
            >
              เลือกบริการที่ต้องการ
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTickets.map((t) => {
              const st = STATUS_META[t.status];
              const pr = PRIORITY_META[t.priority];
              const ch = CHANNEL_META[t.channel];
              const bl = BUSINESS_LINE_META[t.businessLine];
              return (
                <div
                  key={t.id}
                  onClick={() => onOpenTicket(t.id)}
                  className="rounded-2xl bg-white border border-slate-200 hover:border-[#FFC811] hover:shadow-md p-4 sm:p-5 transition cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-numeric text-xs font-bold text-[#1D3C85]">
                          {t.id}
                        </span>
                        <span
                          className="rounded px-2 py-0.5 text-[10px] font-semibold"
                          style={{ backgroundColor: bl.bgLight, color: bl.textDark }}
                        >
                          {t.businessLine}
                        </span>
                        <span
                          className="rounded px-2 py-0.5 text-[10px] font-semibold"
                          style={{ backgroundColor: pr.bg, color: pr.color }}
                        >
                          {pr.label}
                        </span>
                        <span
                          className="rounded px-2 py-0.5 text-[10px] font-medium"
                          style={{ backgroundColor: ch.badgeBg, color: ch.badgeText }}
                        >
                          {ch.label}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                        {t.title}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{t.location}</span>
                      </p>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span
                        className="rounded-full px-3 py-1 text-xs font-semibold"
                        style={{ backgroundColor: st.bg, color: st.color }}
                      >
                        {st.label}
                      </span>
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5" />
                        {t.messages.length} ข้อความ
                        {t.csatRating ? ` • ★${t.csatRating}` : ''}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Tab: Tools & Stations
  if (activeTab === 'tools') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
            คำนวณความคุ้มค่าพลังงาน &amp; สถานีบริการ BIGGAS
          </h1>
          <span className="biggas-title-bar" />
        </div>
        <EnergyCalculator
          onRequestConsult={(summary) => {
            const targetSrv =
              summary.includes('LNG')
                ? services.find((s) => s.id === 'srv-lng-supply')
                : services.find((s) => s.id === 'srv-lpg-order');
            if (targetSrv) onOpenCreateService(targetSrv, summary);
          }}
        />
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">
            ศูนย์บริการและสถานี NGV (JN Energy)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BIGGAS_STATIONS.map((st) => (
              <div
                key={st.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">{st.name}</h3>
                  <span className="rounded-full bg-emerald-50 text-[#006D28] px-2 py-0.5 text-[10px] font-semibold">
                    {st.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{st.address}</p>
                <div className="text-xs font-numeric text-[#1D3C85] font-medium">
                  โทร: {st.phone} • {st.hours}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Tab: Customer Profile
  if (activeTab === 'profile') {
    return (
      <div className="space-y-5 max-w-2xl">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
            ข้อมูลสมาชิกและช่องทางติดต่อประจำ
          </h1>
          <span className="biggas-title-bar" />
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-[#006D28] text-white flex items-center justify-center text-xl font-bold shrink-0">
              {currentUser.name.slice(0, 1)}
            </div>
            <div>
              <span className="rounded-md bg-emerald-50 text-[#006D28] px-2 py-0.5 text-[11px] font-semibold">
                สมาชิก {currentUser.segment === 'B2B' ? 'ลูกค้านิติบุคคล (B2B)' : 'ลูกค้าทั่วไป (B2C)'}
              </span>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">{currentUser.name}</h2>
              {currentUser.companyName && (
                <p className="text-xs text-slate-500">{currentUser.companyName}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs sm:text-sm">
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-[11px] text-slate-500">อีเมล</div>
              <div className="font-medium text-slate-800 mt-0.5">{currentUser.email}</div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-[11px] text-slate-500">เบอร์โทรศัพท์</div>
              <div className="font-numeric font-medium text-slate-800 mt-0.5">
                {currentUser.phone}
              </div>
            </div>
            {currentUser.taxId && (
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[11px] text-slate-500">เลขประจำตัวผู้เสียภาษี</div>
                <div className="font-numeric font-medium text-slate-800 mt-0.5">
                  {currentUser.taxId}
                </div>
              </div>
            )}
            <div className="sm:col-span-2 rounded-xl bg-slate-50 p-3">
              <div className="text-[11px] text-slate-500">ที่อยู่จัดส่ง / สถานที่ติดตั้งระบบหลัก</div>
              <div className="font-medium text-slate-800 mt-0.5">
                {currentUser.address || '-'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default Customer Dashboard
  return (
    <div className="space-y-6">
      {/* Welcome Hero Card */}
      <div className="rounded-2xl bg-gradient-to-r from-[#16191D] via-[#1D3C85] to-[#00521E] text-white p-5 sm:p-6 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FFC811] text-[#16191D] px-2.5 py-0.5 text-[11px] font-bold">
                {currentUser.segment === 'B2B' ? 'B2B Industrial / Corporate' : 'B2C Household & Commercial'}
              </span>
              <span className="text-xs text-slate-300 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#FFC811]" />
                ISO 9001:2015 Verified Service
              </span>
            </div>
            <h1 className="mt-2 text-xl sm:text-2xl font-semibold">
              สวัสดีคุณ{currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-0.5">
              {currentUser.companyName ? `${currentUser.companyName} • ` : ''}
              พร้อมดูแลงานจัดส่งก๊าซและซ่อมบำรุงควบคู่ Call Center ตลอด 24 ชม.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onOpenCreateService(
                  currentUser.segment === 'B2B' ? services[2] : services[1]
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-4 py-2.5 text-xs sm:text-sm transition cursor-pointer"
            >
              <Flame className="h-4 w-4" />
              {currentUser.segment === 'B2B' ? 'สั่งเติม LNG / นัด PM' : 'สั่งก๊าซ LPG ด่วน'}
            </button>
            <button
              type="button"
              onClick={onOpenCallback}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium px-4 py-2.5 text-xs sm:text-sm transition cursor-pointer"
            >
              <Headphones className="h-4 w-4 text-[#FFC811]" />
              ให้ Call Center โทรกลับ
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">ใบงานกำลังดำเนินการ</div>
          <div className="mt-1 font-numeric text-2xl sm:text-3xl font-bold text-[#1D3C85]">
            {activeTickets.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">ติดตามสถานะเรียลไทม์</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">ใบงานเสร็จสิ้น (ผ่าน ISO)</div>
          <div className="mt-1 font-numeric text-2xl sm:text-3xl font-bold text-[#006D28]">
            {completedTickets.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">ดูรายงานตรวจเช็คได้</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">รอให้คะแนน CSAT</div>
          <div className="mt-1 font-numeric text-2xl sm:text-3xl font-bold text-amber-600">
            {pendingCsat.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">ช่วยพัฒนาบริการ BIGGAS</div>
        </div>
        <div className="rounded-2xl bg-[#FFF9E0] border border-[#FFC811]/60 p-4 flex flex-col justify-between">
          <div className="text-xs font-semibold text-[#8A6700] flex items-center gap-1">
            <PhoneCall className="h-3.5 w-3.5" />
            Call Center เชื่อมข้อมูลทันที
          </div>
          <div className="mt-1 font-numeric text-lg sm:text-xl font-black text-[#16191D]">
            {settings.hqPhone}
          </div>
          <div className="text-[11px] text-slate-700 font-numeric">
            สายด่วน LPG: {settings.lpgHotline}
          </div>
        </div>
      </div>

      {/* Quick Action Launcher Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900">บริการด่วนยอดนิยม</h2>
          <button
            type="button"
            onClick={() => onSelectTab('services')}
            className="text-xs font-semibold text-[#1D3C85] hover:underline cursor-pointer"
          >
            ดูบริการทั้งหมด ({services.length}) →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {[
            services.find((s) => s.id === 'srv-lpg-order'),
            services.find((s) => s.id === 'srv-lng-supply'),
            services.find((s) => s.id === 'srv-epcms-cm'),
            services.find((s) => s.id === 'srv-emergency'),
          ]
            .filter(Boolean)
            .map((srv) => {
              const s = srv!;
              const isSos = s.category === 'emergency';
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => (isSos ? onOpenEmergency() : onOpenCreateService(s))}
                  className={`rounded-2xl border p-4 text-left transition flex flex-col justify-between gap-3 cursor-pointer ${
                    isSos
                      ? 'bg-red-50 border-red-200 hover:bg-red-100/70'
                      : 'bg-white border-slate-200 hover:border-[#FFC811] hover:shadow-sm'
                  }`}
                >
                  <div>
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        isSos ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {s.businessLine} • SLA {s.slaMinutes} นาที
                    </span>
                    <div className="mt-2 text-sm font-semibold text-slate-900 leading-snug">
                      {s.title}
                    </div>
                  </div>
                  <div
                    className={`text-xs font-semibold flex items-center gap-1 ${
                      isSos ? 'text-red-700' : 'text-[#006D28]'
                    }`}
                  >
                    {isSos ? (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" /> แจ้งเหตุฉุกเฉินทันที
                      </>
                    ) : (
                      <>
                        เปิดใบงานทันที <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </div>
                </button>
              );
            })}
        </div>
      </div>

      {/* Active Tickets List */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              ใบงานล่าสุดของคุณ
            </h2>
            <p className="text-xs text-slate-500">
              คลิกที่ใบงานเพื่อดู Timeline ช่างภาคสนาม แชทกับ Call Center หรือประเมิน CSAT
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('tickets')}
            className="text-xs font-semibold text-[#1D3C85] hover:underline shrink-0 cursor-pointer"
          >
            ดูทั้งหมด →
          </button>
        </div>

        {myTickets.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            ยังไม่มีใบงานในบัญชีของคุณ ลองกดเปิดบริการด้านบนได้เลย
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {myTickets.slice(0, 4).map((t) => {
              const st = STATUS_META[t.status];
              return (
                <div
                  key={t.id}
                  onClick={() => onOpenTicket(t.id)}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/80 -mx-2 px-2 rounded-xl transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-numeric text-xs font-bold text-[#1D3C85]">{t.id}</span>
                      <span className="text-[11px] text-slate-400">• {t.businessLine}</span>
                      {t.priority === 'emergency' && (
                        <span className="rounded bg-red-600 text-white px-1.5 py-0.5 text-[10px] font-bold">
                          SOS
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-medium text-slate-900 truncate mt-0.5">
                      {t.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      ผู้รับผิดชอบ: {t.assignedStaffName ?? 'รอ Call Center มอบหมาย'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                      style={{ backgroundColor: st.bg, color: st.color }}
                    >
                      {st.label}
                    </span>
                    {t.status === 'completed' && !t.csatRating && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-1 text-[11px] font-semibold">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        ให้คะแนน
                      </span>
                    )}
                    {t.status === 'completed' && t.csatRating && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#006D28] font-medium">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* B2B/B2C Helper Strip */}
      <div className="rounded-2xl bg-slate-900 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {currentUser.segment === 'B2B' ? (
            <Building2 className="h-6 w-6 text-[#FFC811] shrink-0" />
          ) : (
            <User className="h-6 w-6 text-[#FFC811] shrink-0" />
          )}
          <div className="text-xs sm:text-sm">
            <div className="font-semibold">
              ต้องการปรึกษาด้านวิศวกรรมพลังงานหรือตรวจสอบจุดคุ้มทุน LNG?
            </div>
            <p className="text-slate-300 text-xs mt-0.5">
              ใช้เครื่องมือคำนวณพลังงาน หรือดูจุดตั้งสถานี NGV ของบิ๊กแก๊สได้ทันที
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSelectTab('tools')}
          className="rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-4 py-2 text-xs shrink-0 cursor-pointer"
        >
          เปิดเครื่องมือคำนวณพลังงาน
        </button>
      </div>
    </div>
  );
};
