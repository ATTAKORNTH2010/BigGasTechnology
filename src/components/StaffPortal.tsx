import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Headphones,
  MapPin,
  Navigation,
  PhoneCall,
  PlusCircle,
  Search,
  ShieldCheck,
  Truck,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BUSINESS_LINE_META,
  CHANNEL_META,
  PRIORITY_META,
  STATUS_META,
} from '../data/seedData';
import { BusinessLine, ServiceTicket, TicketStatus } from '../types';

interface StaffPortalProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onOpenCallCenterLog: () => void;
  onOpenTicket: (ticketId: string) => void;
}

export const StaffPortal: React.FC<StaffPortalProps> = ({
  activeTab,
  onSelectTab,
  onOpenCallCenterLog,
  onOpenTicket,
}) => {
  const {
    currentUser,
    tickets,
    callbacks,
    users,
    assignTicketStaff,
    updateTicketStatus,
    markCallbackContacted,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filterLine, setFilterLine] = useState<'ALL' | BusinessLine>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'OPEN' | TicketStatus>('OPEN');

  if (!currentUser) return null;

  const staffUsers = users.filter((u) => u.role === 'staff' && u.active);
  const emergencyOpen = tickets.filter(
    (t) => t.priority === 'emergency' && t.status !== 'completed' && t.status !== 'cancelled'
  );
  const unassignedOpen = tickets.filter(
    (t) => !t.assignedStaffId && t.status !== 'completed' && t.status !== 'cancelled'
  );
  const myAssignedJobs = tickets.filter((t) => t.assignedStaffId === currentUser.id);
  const pendingCallbacks = callbacks.filter((c) => c.status === 'pending');

  const sortedTickets = [...tickets].sort((a, b) => {
    const pOrder = { emergency: 0, high: 1, normal: 2, low: 3 };
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (b.status === 'completed' && a.status !== 'completed') return -1;
    return pOrder[a.priority] - pOrder[b.priority];
  });

  const filteredQueue = sortedTickets.filter((t) => {
    const matchLine = filterLine === 'ALL' || t.businessLine === filterLine;
    const matchStatus =
      filterStatus === 'ALL'
        ? true
        : filterStatus === 'OPEN'
        ? t.status !== 'completed' && t.status !== 'cancelled'
        : t.status === filterStatus;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      t.id.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q) ||
      t.customerPhone.includes(q);
    return matchLine && matchStatus && matchQ;
  });

  const getNextFieldAction = (
    ticket: ServiceTicket
  ): { status: TicketStatus; label: string; icon: React.ComponentType<{ className?: string }> } | null => {
    if (ticket.status === 'new') return { status: 'assigned', label: 'รับงานนี้', icon: UserCheck };
    if (ticket.status === 'assigned')
      return { status: 'en_route', label: 'เริ่มออกเดินทาง', icon: Truck };
    if (ticket.status === 'en_route')
      return { status: 'on_site', label: 'เช็คอินถึงหน้างาน', icon: Navigation };
    if (ticket.status === 'on_site')
      return { status: 'completed', label: 'ปิดงาน (ผ่าน ISO)', icon: CheckCircle2 };
    return null;
  };

  // Tab: Call Center Callback Requests Queue
  if (activeTab === 'callbacks') {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
              คิวลูกค้าฝากเบอร์ให้ Call Center โทรกลับ
            </h1>
            <span className="biggas-title-bar" />
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              คำขอโทรกลับจากผู้เยี่ยมชม (Guest) และลูกค้าสมาชิกบน Web App
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCallCenterLog}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-4 py-2.5 text-xs sm:text-sm cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            บันทึกใบงานจากสายโทรเข้า
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {callbacks.map((cb) => {
            const bl = BUSINESS_LINE_META[cb.businessLine];
            const isPending = cb.status === 'pending';
            return (
              <div
                key={cb.id}
                className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                  isPending ? 'bg-white border-amber-300 shadow-xs' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-numeric text-xs font-bold text-[#1D3C85]">
                        {cb.id}
                      </span>
                      <span
                        className="rounded px-2 py-0.5 text-[10px] font-bold"
                        style={{ backgroundColor: bl.bgLight, color: bl.textDark }}
                      >
                        {cb.businessLine}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        isPending
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-[#006D28]'
                      }`}
                    >
                      {isPending ? 'รอโทรกลับ' : `โทรแล้ว (${cb.handledBy ?? 'เจ้าหน้าที่'})`}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{cb.name}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <a
                      href={`tel:${cb.phone.replace(/[^0-9]/g, '')}`}
                      className="inline-flex items-center gap-1 font-numeric font-bold text-[#006D28] hover:underline"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      {cb.phone}
                    </a>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {cb.preferredTime}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-700 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                    {cb.note}
                  </p>
                </div>

                {isPending && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    <a
                      href={`tel:${cb.phone.replace(/[^0-9]/g, '')}`}
                      className="flex-1 text-center rounded-xl bg-[#006D28] hover:bg-[#00521E] text-white py-2 px-3 text-xs font-semibold"
                    >
                      โทรออกทันที
                    </a>
                    <button
                      type="button"
                      onClick={() => markCallbackContacted(cb.id)}
                      className="flex-1 rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] py-2 px-3 text-xs font-semibold cursor-pointer"
                    >
                      ยืนยันโทรติดต่อแล้ว
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Tab: Field Service / EPCms / Logistics Mobile-First Workbench
  if (activeTab === 'field') {
    const activeFieldJobs = myAssignedJobs.filter((t) => t.status !== 'completed');
    const doneFieldJobs = myAssignedJobs.filter((t) => t.status === 'completed');

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
              กระดานงานภาคสนาม (Field Service &amp; Delivery)
            </h1>
            <span className="biggas-title-bar" />
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              พนักงาน: <strong>{currentUser.name}</strong> ({currentUser.companyName}) — ออกแบบให้กดอัปเดตสถานะหน้างานและ ISO Checklist ได้สะดวกบนมือถือ/แท็บเล็ต
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('queue')}
            className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer self-start sm:self-auto"
          >
            ดูคิวงานทั้งหมดในศูนย์ ({tickets.length})
          </button>
        </div>

        {/* Summary pills */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 text-center">
            <div className="font-numeric text-2xl font-bold text-[#1D3C85]">
              {activeFieldJobs.length}
            </div>
            <div className="text-[11px] text-slate-500">งานค้างของฉัน</div>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 text-center">
            <div className="font-numeric text-2xl font-bold text-[#006D28]">
              {doneFieldJobs.length}
            </div>
            <div className="text-[11px] text-slate-500">ปิดงานแล้ว</div>
          </div>
          <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-center">
            <div className="font-numeric text-2xl font-bold text-red-600">
              {emergencyOpen.length}
            </div>
            <div className="text-[11px] text-red-700">SOS ฉุกเฉินทั้งระบบ</div>
          </div>
        </div>

        {myAssignedJobs.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2">
            <Wrench className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-sm font-medium text-slate-600">
              ยังไม่มีใบงานที่มอบหมายถึงคุณโดยตรง
            </p>
            <p className="text-xs text-slate-500">
              สามารถไปที่แท็บ “คิวงาน Call Center” เพื่อกดรับงานหรือมอบหมายงานให้ตัวเองได้ทันที
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {myAssignedJobs.map((t) => {
              const st = STATUS_META[t.status];
              const pr = PRIORITY_META[t.priority];
              const nextAction = getNextFieldAction(t);
              const checked = t.isoChecklist.filter((c) => c.checked).length;
              const NextIcon = nextAction?.icon;

              return (
                <div
                  key={t.id}
                  className={`rounded-2xl bg-white border p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-2xs ${
                    t.priority === 'emergency' ? 'border-red-400 ring-1 ring-red-200' : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-numeric text-xs font-bold text-[#1D3C85]">
                          {t.id}
                        </span>
                        <span
                          className="rounded px-2 py-0.5 text-[10px] font-bold"
                          style={{ backgroundColor: pr.bg, color: pr.color }}
                        >
                          {pr.label}
                        </span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                          {t.businessLine}
                        </span>
                      </div>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{ backgroundColor: st.bg, color: st.color }}
                      >
                        {st.label}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-slate-900 leading-snug">
                      {t.title}
                    </h3>

                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                        <span>{t.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <PhoneCall className="h-3.5 w-3.5 text-[#006D28] shrink-0" />
                        <span>{t.customerName}</span>
                        <a
                          href={`tel:${t.customerPhone.replace(/[^0-9]/g, '')}`}
                          className="font-numeric font-bold text-[#1D3C85] underline ml-1"
                        >
                          {t.customerPhone}
                        </a>
                      </div>
                    </div>

                    {/* ISO Checklist Progress Bar */}
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                        <ShieldCheck className="h-4 w-4 text-[#006D28]" />
                        ISO 9001:2015 Safety Checklist
                      </span>
                      <span className="font-numeric font-bold text-[#006D28]">
                        {checked}/{t.isoChecklist.length} ข้อ
                      </span>
                    </div>
                  </div>

                  {/* Mobile-Friendly Large Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onOpenTicket(t.id)}
                      className="flex-1 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ClipboardCheck className="h-4 w-4 text-[#1D3C85]" />
                      กรอก ISO Checklist / แชท
                    </button>
                    {nextAction && NextIcon && (
                      <button
                        type="button"
                        onClick={() => updateTicketStatus(t.id, nextAction.status)}
                        className={`flex-1 rounded-xl py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          nextAction.status === 'completed'
                            ? 'bg-[#006D28] hover:bg-[#00521E] text-white'
                            : 'bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D]'
                        }`}
                      >
                        <NextIcon className="h-4 w-4" />
                        {nextAction.label}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Default Tab: Call Center & Omnichannel Dispatch Queue
  return (
    <div className="space-y-5">
      {/* Staff Operational Header */}
      <div className="rounded-2xl bg-[#16191D] text-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC811] text-[#16191D] px-3 py-0.5 text-[11px] font-bold">
            <Headphones className="h-3.5 w-3.5" />
            Staff Operations &amp; Call Center Desk
          </span>
          <h1 className="mt-2 text-xl sm:text-2xl font-semibold">
            ศูนย์รับเรื่องลูกค้าและจ่ายงานภาคสนาม BIGGAS
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            เชื่อมต่อใบงานจาก Web App, Call Center (02-526-9999), สายด่วน LPG (089-605-8888) และ
            LINE OA ในหน้าจอเดียว
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenCallCenterLog}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-4 py-2.5 text-xs sm:text-sm cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            บันทึกเคสจากสายเข้า Call Center
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('field')}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium px-4 py-2.5 text-xs sm:text-sm cursor-pointer"
          >
            <Wrench className="h-4 w-4 text-[#FFC811]" />
            งานภาคสนามของฉัน ({myAssignedJobs.length})
          </button>
        </div>
      </div>

      {/* Emergency SOS Alert Banner if any open */}
      {emergencyOpen.length > 0 && (
        <div className="rounded-2xl bg-red-600 text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-[#FFC811] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold">
                มีเคสฉุกเฉิน SOS รอจัดการด่วน {emergencyOpen.length} รายการ (SLA 15 นาที!)
              </div>
              <div className="text-xs text-red-100 mt-0.5">
                {emergencyOpen[0].id}: {emergencyOpen[0].title} — {emergencyOpen[0].location}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenTicket(emergencyOpen[0].id)}
            className="rounded-xl bg-white text-red-700 font-bold px-4 py-2 text-xs hover:bg-red-50 cursor-pointer shrink-0"
          >
            เปิดจัดการเคส SOS ทันที
          </button>
        </div>
      )}

      {/* Operational KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">เคสฉุกเฉิน SOS เปิดอยู่</div>
          <div className="mt-1 font-numeric text-2xl font-bold text-red-600">
            {emergencyOpen.length}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">รอ Call Center มอบหมาย</div>
          <div className="mt-1 font-numeric text-2xl font-bold text-amber-600">
            {unassignedOpen.length}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">คิวฝากเบอร์โทรกลับ</div>
          <button
            type="button"
            onClick={() => onSelectTab('callbacks')}
            className="mt-1 font-numeric text-2xl font-bold text-[#1D3C85] hover:underline cursor-pointer"
          >
            {pendingCallbacks.length}
          </button>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">งานที่มอบหมายถึงฉัน</div>
          <div className="mt-1 font-numeric text-2xl font-bold text-[#006D28]">
            {myAssignedJobs.length}
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหารหัสใบงาน, ชื่อลูกค้า, เบอร์โทร..."
            className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs sm:text-sm focus:border-[#FFC811] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'ALL' | 'OPEN' | TicketStatus)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
          >
            <option value="OPEN">เฉพาะงานที่เปิดอยู่</option>
            <option value="ALL">ทุกสถานะ</option>
            <option value="new">รับเรื่องใหม่</option>
            <option value="assigned">มอบหมายทีมแล้ว</option>
            <option value="en_route">กำลังเดินทาง</option>
            <option value="on_site">ปฏิบัติงานหน้างาน</option>
            <option value="completed">เสร็จสิ้นแล้ว</option>
          </select>
          <select
            value={filterLine}
            onChange={(e) => setFilterLine(e.target.value as 'ALL' | BusinessLine)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
          >
            <option value="ALL">ทุกกลุ่มธุรกิจ (5 กลุ่ม)</option>
            <option value="LPG">LPG</option>
            <option value="LNG">LNG</option>
            <option value="EPCms">EPCms</option>
            <option value="NGV">NGV</option>
            <option value="TPN">TPN</option>
          </select>
        </div>
      </div>

      {/* Omnichannel Ticket Queue */}
      <div className="space-y-3">
        {filteredQueue.map((t) => {
          const st = STATUS_META[t.status];
          const pr = PRIORITY_META[t.priority];
          const ch = CHANNEL_META[t.channel];
          const bl = BUSINESS_LINE_META[t.businessLine];
          return (
            <div
              key={t.id}
              className={`rounded-2xl bg-white border p-4 transition hover:shadow-sm ${
                t.priority === 'emergency' && t.status !== 'completed'
                  ? 'border-red-300 bg-red-50/30'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div
                  onClick={() => onOpenTicket(t.id)}
                  className="min-w-0 flex-1 cursor-pointer space-y-1"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-numeric text-xs font-bold text-[#1D3C85]">{t.id}</span>
                    <span
                      className="rounded px-2 py-0.5 text-[10px] font-bold"
                      style={{ backgroundColor: pr.bg, color: pr.color }}
                    >
                      {pr.label}
                    </span>
                    <span
                      className="rounded px-2 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: bl.bgLight, color: bl.textDark }}
                    >
                      {t.businessLine}
                    </span>
                    <span
                      className="rounded px-2 py-0.5 text-[10px] font-medium"
                      style={{ backgroundColor: ch.badgeBg, color: ch.badgeText }}
                    >
                      {ch.label}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: st.bg, color: st.color }}
                    >
                      {st.label}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 hover:text-[#1D3C85]">
                    {t.title}
                  </h3>
                  <div className="text-xs text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>
                      ลูกค้า: <strong className="text-slate-700">{t.customerName}</strong> ({t.customerPhone})
                    </span>
                    <span className="truncate max-w-md">สถานที่: {t.location}</span>
                  </div>
                </div>

                {/* Inline Dispatch Assignment + Open Action */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                  <select
                    value={t.assignedStaffId ?? ''}
                    onChange={(e) => e.target.value && assignTicketStaff(t.id, e.target.value)}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
                  >
                    <option value="">-- มอบหมายทีม --</option>
                    {staffUsers.map((stf) => (
                      <option key={stf.id} value={stf.id}>
                        {stf.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onOpenTicket(t.id)}
                    className="rounded-xl bg-[#16191D] hover:bg-slate-800 text-[#FFC811] font-semibold px-4 py-2 text-xs cursor-pointer"
                  >
                    จัดการ / แชท
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
