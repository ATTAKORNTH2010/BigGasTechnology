import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Star,
  Unlock,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BUSINESS_LINE_META,
  CHANNEL_META,
  PRIORITY_META,
  STATUS_META,
} from '../data/seedData';
import { CustomerSegment, StaffSpecialty, UserRole } from '../types';

interface AdminPortalProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onOpenTicket: (ticketId: string) => void;
  onOpenCallCenterLog: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  activeTab,
  onSelectTab,
  onOpenTicket,
  onOpenCallCenterLog,
}) => {
  const {
    users,
    tickets,
    services,
    callbacks,
    auditLogs,
    settings,
    assignTicketStaff,
    adminCreateUser,
    adminToggleUserActive,
    adminUpdateUserRole,
    adminUpdateServiceConfig,
    adminUpdateSettings,
    resetDemoData,
  } = useApp();

  // Add User Form state
  const [showAddUser, setShowAddUser] = useState(false);
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPhone, setUPhone] = useState('');
  const [uPassword, setUPassword] = useState('123456');
  const [uRole, setURole] = useState<Exclude<UserRole, 'guest'>>('staff');
  const [uSegment, setUSegment] = useState<CustomerSegment>('B2B');
  const [uSpecialty, setUSpecialty] = useState<StaffSpecialty>('field_epcms');
  const [uCompany, setUCompany] = useState('');
  const [uError, setUError] = useState('');

  // Settings form draft
  const [draftSettings, setDraftSettings] = useState(settings);

  const staffUsers = users.filter((u) => u.role === 'staff' && u.active);
  const openTickets = tickets.filter((t) => t.status !== 'completed' && t.status !== 'cancelled');
  const completedTickets = tickets.filter((t) => t.status === 'completed');
  const emergencyCount = openTickets.filter((t) => t.priority === 'emergency').length;
  const ratedTickets = tickets.filter((t) => t.csatRating);
  const avgCsat =
    ratedTickets.length > 0
      ? (
          ratedTickets.reduce((sum, t) => sum + (t.csatRating ?? 0), 0) / ratedTickets.length
        ).toFixed(1)
      : '5.0';

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setUError('');
    if (!uName.trim() || !uEmail.trim() || !uPhone.trim()) {
      setUError('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }
    const res = adminCreateUser({
      name: uName,
      email: uEmail,
      phone: uPhone,
      password: uPassword,
      role: uRole,
      segment: uRole === 'customer' ? uSegment : undefined,
      specialty: uRole === 'staff' ? uSpecialty : undefined,
      companyName: uCompany,
    });
    if (!res.ok) {
      setUError(res.error ?? 'ไม่สามารถเพิ่มผู้ใช้ได้');
      return;
    }
    setUName('');
    setUEmail('');
    setUPhone('');
    setUCompany('');
    setShowAddUser(false);
  };

  // Tab: User & Role Management
  if (activeTab === 'users') {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
              จัดการผู้ใช้งานและสิทธิ์เข้าถึง (User &amp; RBAC Management)
            </h1>
            <span className="biggas-title-bar" />
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              สร้างบัญชีลูกค้า/พนักงาน/ผู้ดูแลระบบ ปรับบทบาท หรือระงับสิทธิ์ใช้งานได้ทันที
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddUser(!showAddUser)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-4 py-2.5 text-xs sm:text-sm cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            เพิ่มบัญชีผู้ใช้ใหม่
          </button>
        </div>

        {showAddUser && (
          <form
            onSubmit={handleCreateUser}
            className="rounded-2xl bg-white border-2 border-[#FFC811] p-5 space-y-4 shadow-sm"
          >
            <h3 className="text-sm font-semibold text-slate-900">สร้างบัญชีผู้ใช้ใหม่ในระบบ</h3>
            {uError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {uError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                required
                value={uName}
                onChange={(e) => setUName(e.target.value)}
                placeholder="ชื่อ-นามสกุล *"
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm"
              />
              <input
                required
                type="email"
                value={uEmail}
                onChange={(e) => setUEmail(e.target.value)}
                placeholder="อีเมล *"
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm"
              />
              <input
                required
                value={uPhone}
                onChange={(e) => setUPhone(e.target.value)}
                placeholder="เบอร์โทร *"
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm"
              />
              <input
                required
                value={uPassword}
                onChange={(e) => setUPassword(e.target.value)}
                placeholder="รหัสผ่าน"
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm"
              />
              <select
                value={uRole}
                onChange={(e) => setURole(e.target.value as Exclude<UserRole, 'guest'>)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm bg-white"
              >
                <option value="staff">พนักงาน (Staff)</option>
                <option value="customer">ลูกค้า (Customer)</option>
                <option value="admin">ผู้ดูแลระบบ (Admin)</option>
              </select>
              {uRole === 'staff' && (
                <select
                  value={uSpecialty}
                  onChange={(e) => setUSpecialty(e.target.value as StaffSpecialty)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm bg-white"
                >
                  <option value="call_center">Call Center &amp; CS</option>
                  <option value="field_epcms">ช่างเทคนิคภาคสนาม EPCms</option>
                  <option value="logistics_lpg_lng">ฝ่ายจัดส่ง LPG/LNG</option>
                </select>
              )}
              {uRole === 'customer' && (
                <select
                  value={uSegment}
                  onChange={(e) => setUSegment(e.target.value as CustomerSegment)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm bg-white"
                >
                  <option value="B2B">ลูกค้าองค์กร B2B</option>
                  <option value="B2C">ลูกค้าทั่วไป B2C</option>
                </select>
              )}
              <input
                value={uCompany}
                onChange={(e) => setUCompany(e.target.value)}
                placeholder="หน่วยงาน / ชื่อบริษัท"
                className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddUser(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-medium text-slate-600 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#006D28] text-white px-5 py-2 text-xs font-semibold cursor-pointer"
              >
                สร้างบัญชีผู้ใช้
              </button>
            </div>
          </form>
        )}

        {/* Responsive Users List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {users.map((u) => (
            <div
              key={u.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                u.active ? 'bg-white border-slate-200' : 'bg-slate-100 border-slate-300 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 truncate">{u.name}</span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        u.role === 'admin'
                          ? 'bg-[#FFC811] text-[#16191D]'
                          : u.role === 'staff'
                          ? 'bg-[#1D3C85] text-white'
                          : 'bg-[#006D28] text-white'
                      }`}
                    >
                      {u.role}
                      {u.segment ? ` (${u.segment})` : ''}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">
                    {u.email} • <span className="font-numeric">{u.phone}</span>
                  </div>
                  {u.companyName && (
                    <div className="text-[11px] text-slate-600 mt-0.5 truncate">{u.companyName}</div>
                  )}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold shrink-0 ${
                    u.active ? 'bg-emerald-100 text-[#006D28]' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {u.active ? 'ใช้งานปกติ' : 'ระงับสิทธิ์'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                <select
                  value={u.role}
                  onChange={(e) =>
                    adminUpdateUserRole(u.id, e.target.value as Exclude<UserRole, 'guest'>)
                  }
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="customer">Customer</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  type="button"
                  onClick={() => adminToggleUserActive(u.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    u.active
                      ? 'bg-red-50 text-red-700 hover:bg-red-100'
                      : 'bg-emerald-50 text-[#006D28] hover:bg-emerald-100'
                  }`}
                >
                  {u.active ? 'ระงับบัญชี' : 'เปิดใช้งาน'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Tab: Service Catalog & Guest Access Control + System Settings
  if (activeTab === 'settings') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
            ตั้งค่าบริการ สิทธิ์โหมด Guest และศูนย์ Call Center
          </h1>
          <span className="biggas-title-bar" />
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            Admin สามารถกำหนดได้ทันทีว่าบริการใดให้ <strong>ผู้เยี่ยมชม (Guest)</strong> มองเห็นหรือส่งคำขอได้ รวมถึงปรับ SLA และประกาศบนหน้าเว็บ
          </p>
        </div>

        {/* Service Catalog & Guest Permissions Table */}
        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
          <div className="bg-[#16191D] text-white px-5 py-3.5 flex items-center justify-between">
            <span className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#FFC811]" />
              กำหนดสิทธิ์การเข้าถึงโหมด Guest และ SLA รายบริการ (มีผลทันที)
            </span>
            <span className="text-[11px] text-slate-300">{services.length} บริการ</span>
          </div>
          <div className="divide-y divide-slate-100">
            {services.map((srv) => {
              const bl = BUSINESS_LINE_META[srv.businessLine];
              return (
                <div
                  key={srv.id}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-numeric rounded px-2 py-0.5 text-[10px] font-bold"
                        style={{ backgroundColor: bl.bgLight, color: bl.textDark }}
                      >
                        {srv.businessLine}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{srv.title}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{srv.estimatedResponse}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {/* SLA Minutes */}
                    <label className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 rounded-xl px-2.5 py-1.5 border border-slate-200">
                      <span>SLA</span>
                      <input
                        type="number"
                        min={5}
                        max={2880}
                        value={srv.slaMinutes}
                        onChange={(e) =>
                          adminUpdateServiceConfig(srv.id, {
                            slaMinutes: Math.max(5, Number(e.target.value)),
                          })
                        }
                        className="w-16 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-center font-numeric font-bold text-slate-900"
                      />
                      <span>นาที</span>
                    </label>

                    {/* Toggle Guest Visible */}
                    <button
                      type="button"
                      onClick={() =>
                        adminUpdateServiceConfig(srv.id, {
                          guestVisible: !srv.guestVisible,
                          guestCanUse: srv.guestVisible ? false : srv.guestCanUse,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border cursor-pointer transition ${
                        srv.guestVisible
                          ? 'bg-blue-50 border-blue-200 text-[#1D3C85]'
                          : 'bg-slate-100 border-slate-200 text-slate-500'
                      }`}
                    >
                      {srv.guestVisible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                      {srv.guestVisible ? 'Guest มองเห็น' : 'ซ่อนจาก Guest'}
                    </button>

                    {/* Toggle Guest Can Submit */}
                    <button
                      type="button"
                      disabled={!srv.guestVisible}
                      onClick={() =>
                        adminUpdateServiceConfig(srv.id, { guestCanUse: !srv.guestCanUse })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                        !srv.guestVisible
                          ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                          : srv.guestCanUse
                          ? 'bg-emerald-50 border-emerald-200 text-[#006D28] cursor-pointer'
                          : 'bg-amber-50 border-amber-200 text-amber-800 cursor-pointer'
                      }`}
                    >
                      {srv.guestCanUse ? (
                        <Unlock className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      {srv.guestCanUse ? 'Guest ใช้งานได้' : 'ล็อกเฉพาะสมาชิก'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Call Center & Banner Settings */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Settings className="h-4 w-4 text-[#1D3C85]" />
            ตั้งค่าช่องทาง Call Center และแบนเนอร์ประกาศระบบ
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                เบอร์ Call Center สำนักงานใหญ่
              </label>
              <input
                value={draftSettings.hqPhone}
                onChange={(e) => setDraftSettings({ ...draftSettings, hqPhone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-numeric"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                สายด่วน LPG / ฉุกเฉิน
              </label>
              <input
                value={draftSettings.lpgHotline}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    lpgHotline: e.target.value,
                    emergencyPhone: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-numeric"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">LINE OA</label>
              <input
                value={draftSettings.lineOa}
                onChange={(e) => setDraftSettings({ ...draftSettings, lineOa: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                ข้อความประกาศแบนเนอร์ด้านบนสุดของ Web App
              </label>
              <input
                value={draftSettings.announcementBanner}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, announcementBanner: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={draftSettings.showAnnouncement}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, showAnnouncement: e.target.checked })
                }
                className="accent-[#006D28]"
              />
              แสดงแถบประกาศด้านบน
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                รีเซ็ตข้อมูลทดสอบ
              </button>
              <button
                type="button"
                onClick={() => adminUpdateSettings(draftSettings)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] px-5 py-2 text-xs font-semibold cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                บันทึกการตั้งค่า
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Tab: All Tickets Master Control
  if (activeTab === 'tickets') {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
              ควบคุมใบงานทั้งหมดในระบบ (Master Dispatch)
            </h1>
            <span className="biggas-title-bar" />
          </div>
          <button
            type="button"
            onClick={onOpenCallCenterLog}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-4 py-2.5 text-xs sm:text-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            เปิดใบงานใหม่ (Admin/Call Center)
          </button>
        </div>

        <div className="space-y-3">
          {tickets.map((t) => {
            const st = STATUS_META[t.status];
            const pr = PRIORITY_META[t.priority];
            const ch = CHANNEL_META[t.channel];
            return (
              <div
                key={t.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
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
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold">
                      {t.businessLine}
                    </span>
                    <span
                      className="rounded px-2 py-0.5 text-[10px]"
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
                  <div className="text-sm font-semibold text-slate-900">{t.title}</div>
                  <div className="text-xs text-slate-500">
                    ลูกค้า: {t.customerName} • สถานที่: {t.location}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={t.assignedStaffId ?? ''}
                    onChange={(e) => e.target.value && assignTicketStaff(t.id, e.target.value)}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-medium"
                  >
                    <option value="">-- เลือกช่าง/เจ้าหน้าที่ --</option>
                    {staffUsers.map((stf) => (
                      <option key={stf.id} value={stf.id}>
                        {stf.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onOpenTicket(t.id)}
                    className="rounded-xl bg-[#16191D] text-[#FFC811] px-3.5 py-2 text-xs font-semibold cursor-pointer"
                  >
                    ตรวจสอบ
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Default Admin Executive Dashboard
  const businessLineCounts = (['LPG', 'LNG', 'EPCms', 'NGV', 'TPN'] as const).map((bl) => ({
    key: bl,
    count: tickets.filter((t) => t.businessLine === bl).length,
    color: BUSINESS_LINE_META[bl].color,
  }));
  const maxBlCount = Math.max(1, ...businessLineCounts.map((b) => b.count));

  const channelCounts = (['web_app', 'call_center', 'emergency_sos', 'line_oa'] as const).map(
    (ch) => ({
      key: ch,
      label: CHANNEL_META[ch].label,
      count: tickets.filter((t) => t.channel === ch).length,
    })
  );

  return (
    <div className="space-y-6">
      {/* Executive Admin Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#16191D] via-[#13295C] to-[#16191D] text-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-md">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC811] text-[#16191D] px-3 py-0.5 text-[11px] font-bold">
            <ShieldCheck className="h-3.5 w-3.5" />
            BIGGAS Admin Command Center
          </span>
          <h1 className="mt-2 text-xl sm:text-2xl font-semibold">
            แดชบอร์ดผู้ดูแลระบบและภาพรวม SLA (ISO 9001:2015)
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            ติดตามปริมาณงาน Customer Service ทั้ง 5 กลุ่มธุรกิจ บริหารทีม Call Center / ช่างภาคสนาม และตั้งค่าสิทธิ์โหมด Guest
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            className="rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-4 py-2.5 text-xs sm:text-sm cursor-pointer"
          >
            ตั้งค่าสิทธิ์โหมด Guest &amp; SLA
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('users')}
            className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium px-4 py-2.5 text-xs sm:text-sm cursor-pointer"
          >
            จัดการผู้ใช้งาน ({users.length})
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">ใบงานทั้งหมด</div>
          <div className="mt-1 font-numeric text-2xl sm:text-3xl font-bold text-[#16191D]">
            {tickets.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">เปิดอยู่ {openTickets.length} งาน</div>
        </div>
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4">
          <div className="text-xs text-red-700 flex items-center gap-1 font-medium">
            <AlertTriangle className="h-3.5 w-3.5" /> เคส SOS เร่งด่วน
          </div>
          <div className="mt-1 font-numeric text-2xl sm:text-3xl font-bold text-red-600">
            {emergencyCount}
          </div>
          <div className="text-[11px] text-red-700 mt-0.5">SLA 15 นาที</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">ปิดงานผ่านมาตรฐาน ISO</div>
          <div className="mt-1 font-numeric text-2xl sm:text-3xl font-bold text-[#006D28]">
            {completedTickets.length}
          </div>
          <div className="text-[11px] text-[#006D28] mt-0.5 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" /> SLA ผ่านเกณฑ์ 96%
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">คะแนน CSAT เฉลี่ย</div>
          <div className="mt-1 font-numeric text-2xl sm:text-3xl font-bold text-amber-500 flex items-center gap-1">
            {avgCsat}
            <Star className="h-5 w-5 fill-[#FFC811] text-[#FFC811]" />
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">จาก {ratedTickets.length} รีวิว</div>
        </div>
        <div className="col-span-2 lg:col-span-1 rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-[#1D3C85]" /> ผู้ใช้ &amp; คิวโทรกลับ
          </div>
          <div className="mt-1 font-numeric text-2xl sm:text-3xl font-bold text-[#1D3C85]">
            {users.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            รอโทรกลับ {callbacks.filter((c) => c.status === 'pending').length} คิว
          </div>
        </div>
      </div>

      {/* Analytics Row: 5 Business Units Bar Chart + Omnichannel Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2 mb-4">
            <BarChart3 className="h-4 w-4 text-[#1D3C85]" />
            ปริมาณใบงานแยกตาม 5 กลุ่มธุรกิจ BIGGAS
          </h3>
          <div className="space-y-3">
            {businessLineCounts.map((item) => (
              <div key={item.key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    {BUSINESS_LINE_META[item.key].shortName}
                  </span>
                  <span className="font-numeric font-bold text-slate-900">{item.count} ใบงาน</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(8, (item.count / maxBlCount) * 100)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              สัดส่วนช่องทางติดต่อลูกค้า (Omnichannel)
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {channelCounts.map((c) => (
                <div key={c.key} className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <div className="text-[11px] text-slate-500">{c.label}</div>
                  <div className="font-numeric text-xl font-bold text-slate-900 mt-0.5">
                    {c.count}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#FFF9E0] border border-[#FFC811]/60 p-3 text-xs text-slate-700">
            <strong className="text-[#8A6700]">สิทธิ์โหมด Guest ปัจจุบัน:</strong> เปิดให้ Guest ใช้ได้{' '}
            <strong className="font-numeric">
              {services.filter((s) => s.guestVisible && s.guestCanUse).length}/{services.length}
            </strong>{' '}
            บริการ (ปรับแก้ได้ทันทีในเมนูตั้งค่า)
          </div>
        </div>
      </div>

      {/* Audit Log */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#006D28]" />
            บันทึกกิจกรรมระบบล่าสุด (System Audit Log)
          </h3>
          <span className="text-[11px] text-slate-400">ล่าสุด {Math.min(8, auditLogs.length)} รายการ</span>
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {auditLogs.slice(0, 8).map((log) => (
            <div
              key={log.id}
              className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-numeric text-[11px] text-slate-400">{log.timestamp}</span>
                <span className="font-semibold text-slate-800">{log.actorName}</span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase text-slate-600">
                  {log.actorRole}
                </span>
                <span className="text-slate-700">{log.action}</span>
              </div>
              <span className="font-numeric text-[11px] font-semibold text-[#1D3C85]">
                {log.target}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
