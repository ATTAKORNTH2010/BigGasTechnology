import React, { useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Square,
  Star,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BUSINESS_LINE_META,
  CHANNEL_META,
  PRIORITY_META,
  STATUS_META,
} from '../data/seedData';
import { ServiceTicket, TicketPriority, TicketStatus } from '../types';

interface TicketDetailModalProps {
  ticketId: string | null;
  onClose: () => void;
}

const PROGRESS_STEPS: { key: TicketStatus; label: string }[] = [
  { key: 'new', label: 'รับเรื่อง' },
  { key: 'assigned', label: 'มอบหมายทีม' },
  { key: 'en_route', label: 'กำลังเดินทาง' },
  { key: 'on_site', label: 'ปฏิบัติงานหน้างาน' },
  { key: 'completed', label: 'เสร็จสิ้น (ISO)' },
];

export const TicketDetailModal: React.FC<TicketDetailModalProps> = ({ ticketId, onClose }) => {
  const {
    tickets,
    users,
    role,
    isGuest,
    updateTicketStatus,
    assignTicketStaff,
    updateTicketPriority,
    addTicketMessage,
    toggleIsoChecklist,
    updateTicketParts,
    submitTicketCsat,
  } = useApp();

  const [chatText, setChatText] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [partsText, setPartsText] = useState('');
  const [csatHover, setCsatHover] = useState(0);
  const [csatStars, setCsatStars] = useState(5);
  const [csatComment, setCsatComment] = useState('');

  if (!ticketId) return null;
  const ticket: ServiceTicket | undefined = tickets.find((t) => t.id === ticketId);
  if (!ticket) return null;

  const isStaffOrAdmin = role === 'staff' || role === 'admin';
  const staffMembers = users.filter((u) => u.role === 'staff' && u.active);
  const blMeta = BUSINESS_LINE_META[ticket.businessLine];
  const stMeta = STATUS_META[ticket.status];
  const prMeta = PRIORITY_META[ticket.priority];
  const chMeta = CHANNEL_META[ticket.channel];
  const checkedCount = ticket.isoChecklist.filter((c) => c.checked).length;

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    addTicketMessage(ticket.id, chatText);
    setChatText('');
  };

  const handleSaveParts = () => {
    if (!partsText.trim()) return;
    updateTicketParts(ticket.id, partsText.trim());
    setPartsText('');
  };

  const handleSubmitCsat = (e: React.FormEvent) => {
    e.preventDefault();
    submitTicketCsat(ticket.id, csatStars, csatComment);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 sm:p-4 backdrop-blur-xs">
      <div className="w-full max-w-4xl h-[92vh] sm:h-auto sm:max-h-[90vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-200">
        {/* Sticky Header */}
        <div className="bg-[#16191D] text-white px-4 sm:px-6 py-4 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              <span className="font-numeric text-xs font-bold bg-[#FFC811] text-[#16191D] px-2 py-0.5 rounded">
                {ticket.id}
              </span>
              <span
                className="text-[11px] font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: prMeta.bg, color: prMeta.color }}
              >
                {prMeta.label}
              </span>
              <span
                className="text-[11px] font-medium px-2 py-0.5 rounded"
                style={{ backgroundColor: blMeta.bgLight, color: blMeta.textDark }}
              >
                {ticket.businessLine}
              </span>
              <span
                className="text-[11px] font-medium px-2 py-0.5 rounded"
                style={{ backgroundColor: chMeta.badgeBg, color: chMeta.badgeText }}
              >
                {chMeta.label}
              </span>
            </div>
            <h3 className="text-sm sm:text-lg font-semibold leading-snug">{ticket.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-[#F5F7F9]">
          {/* 5-Step Visual Timeline */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-slate-700">
                ความคืบหน้าการให้บริการ (ISO 9001:2015 Workflow)
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-semibold"
                style={{ backgroundColor: stMeta.bg, color: stMeta.color }}
              >
                <Clock className="h-3.5 w-3.5" />
                {stMeta.label} • SLA {ticket.slaMinutes} นาที
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {PROGRESS_STEPS.map((step, idx) => {
                const activeIdx = stMeta.stepIndex;
                const isDone = activeIdx >= idx;
                const isCurrent = activeIdx === idx;
                return (
                  <div key={step.key} className="flex flex-col items-center text-center">
                    <div
                      className={`h-2 w-full rounded-full mb-1.5 transition ${
                        isDone ? 'bg-[#006D28]' : 'bg-slate-200'
                      }`}
                    />
                    <span
                      className={`text-[10px] sm:text-xs leading-tight ${
                        isCurrent
                          ? 'font-bold text-[#006D28]'
                          : isDone
                          ? 'font-medium text-slate-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Info Grid + Staff Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Column: Customer details, Metadata, ISO Checklist */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  รายละเอียดใบงานและลูกค้า
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed">{ticket.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-start gap-2">
                    <User className="h-4 w-4 text-[#1D3C85] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-slate-800">{ticket.customerName}</div>
                      {ticket.customerCompany && (
                        <div className="text-slate-500">{ticket.customerCompany}</div>
                      )}
                      <span className="inline-block mt-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                        ลูกค้า {ticket.customerSegment}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone className="h-4 w-4 text-[#006D28] shrink-0 mt-0.5" />
                    <div>
                      <a
                        href={`tel:${ticket.customerPhone.replace(/[^0-9]/g, '')}`}
                        className="font-numeric font-semibold text-[#1D3C85] hover:underline"
                      >
                        {ticket.customerPhone}
                      </a>
                      <div className="text-slate-500">
                        ผู้รับผิดชอบ: {ticket.assignedStaffName ?? 'รอ Call Center มอบหมาย'}
                      </div>
                    </div>
                  </div>
                  <div className="sm:col-span-2 flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                    <span className="text-slate-700">{ticket.location}</span>
                  </div>
                </div>

                {/* Metadata chips */}
                {ticket.metadata && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 text-[11px]">
                    {ticket.metadata.cylinderSize && (
                      <span className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 font-medium text-amber-900">
                        ขนาดถัง: {ticket.metadata.cylinderSize}
                        {ticket.metadata.quantity ? ` × ${ticket.metadata.quantity}` : ''}
                      </span>
                    )}
                    {ticket.metadata.lngVolumeTons && (
                      <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-medium text-emerald-900">
                        LNG: {ticket.metadata.lngVolumeTons} ตัน (ถังเหลือ {ticket.metadata.tankLevelPercent ?? '-'}%)
                      </span>
                    )}
                    {ticket.metadata.epcmsJobType && (
                      <span className="rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 font-medium text-blue-900">
                        งาน EPCms: {ticket.metadata.epcmsJobType}
                      </span>
                    )}
                    {ticket.metadata.preferredDate && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 font-numeric">
                        วันที่นัด: {ticket.metadata.preferredDate}
                      </span>
                    )}
                    {ticket.metadata.partsUsed && (
                      <span className="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-indigo-900">
                        อะไหล่ที่ใช้: {ticket.metadata.partsUsed}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Staff / Admin Operational Workbench */}
              {isStaffOrAdmin && (
                <div className="rounded-2xl bg-white border-2 border-[#1D3C85]/25 p-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-[#1D3C85] flex items-center gap-1.5">
                      <Wrench className="h-4 w-4" />
                      แผงควบคุมการปฏิบัติงาน (Staff / Admin Dispatch)
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        มอบหมายทีม / ช่างภาคสนาม
                      </label>
                      <select
                        value={ticket.assignedStaffId ?? ''}
                        onChange={(e) => e.target.value && assignTicketStaff(ticket.id, e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                      >
                        <option value="">-- เลือกผู้รับผิดชอบ --</option>
                        {staffMembers.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.name} (
                            {st.specialty === 'field_epcms'
                              ? 'ช่าง EPCms'
                              : st.specialty === 'logistics_lpg_lng'
                              ? 'จัดส่ง LPG/LNG'
                              : 'Call Center'}
                            )
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        ระดับความเร่งด่วน
                      </label>
                      <select
                        value={ticket.priority}
                        onChange={(e) =>
                          updateTicketPriority(ticket.id, e.target.value as TicketPriority)
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                      >
                        <option value="emergency">ฉุกเฉิน SOS (SLA 15 นาที)</option>
                        <option value="high">ด่วนสูง</option>
                        <option value="normal">ปกติ</option>
                        <option value="low">ทั่วไป</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      บันทึกอัปเดตสถานะส่งถึงลูกค้า (Optional Note)
                    </label>
                    <input
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="เช่น กำลังเดินทางถึงใน 15 นาที / เปลี่ยนซีลวาล์วเรียบร้อย..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs mb-2"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ['assigned', 'รับงาน'],
                          ['en_route', 'กำลังเดินทาง'],
                          ['on_site', 'เช็คอินหน้างาน'],
                          ['completed', 'ปิดงาน (ผ่าน ISO)'],
                        ] as [TicketStatus, string][]
                      ).map(([st, lbl]) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            updateTicketStatus(ticket.id, st, statusNote);
                            setStatusNote('');
                          }}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            ticket.status === st
                              ? 'bg-[#006D28] text-white'
                              : st === 'completed'
                              ? 'bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D]'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Parts log */}
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={partsText}
                      onChange={(e) => setPartsText(e.target.value)}
                      placeholder="ระบุอะไหล่ที่เปลี่ยน / ผลการตรวจวัดหน้างาน..."
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleSaveParts}
                      className="rounded-xl bg-[#1D3C85] text-white px-3 py-1.5 text-xs font-medium hover:bg-[#13295C] cursor-pointer shrink-0"
                    >
                      บันทึกอะไหล่
                    </button>
                  </div>
                </div>
              )}

              {/* ISO 9001:2015 Safety Checklist */}
              <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-[#006D28] flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    รายการตรวจความปลอดภัยมาตรฐาน ISO 9001:2015
                  </h4>
                  <span className="font-numeric text-xs font-bold text-[#006D28] bg-emerald-50 px-2 py-0.5 rounded-full">
                    {checkedCount}/{ticket.isoChecklist.length}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {ticket.isoChecklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!isStaffOrAdmin}
                      onClick={() => isStaffOrAdmin && toggleIsoChecklist(ticket.id, item.id)}
                      className={`w-full flex items-start gap-2.5 rounded-xl p-2 text-left text-xs transition ${
                        item.checked
                          ? 'bg-emerald-50/70 text-emerald-900'
                          : 'bg-slate-50 text-slate-600'
                      } ${isStaffOrAdmin ? 'hover:bg-emerald-50 cursor-pointer' : 'cursor-default'}`}
                    >
                      {item.checked ? (
                        <CheckSquare className="h-4 w-4 text-[#006D28] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Omnichannel Chat & Timeline + CSAT */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* Omnichannel Chat Thread */}
              <div className="rounded-2xl bg-white border border-slate-200 flex flex-col h-[340px] lg:h-[380px] overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <MessageSquare className="h-4 w-4 text-[#1D3C85]" />
                    ห้องสนทนาเชื่อม Call Center &amp; ช่างภาคสนาม
                  </span>
                  <span className="text-[10px] text-slate-500 font-numeric">
                    {ticket.messages.length} ข้อความ
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                  {ticket.messages.map((m) => {
                    const isCustomerMsg = m.senderRole === 'customer' || m.senderRole === 'guest';
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isCustomerMsg ? 'items-end' : 'items-start'}`}
                      >
                        <div className="text-[10px] text-slate-400 mb-0.5 px-1">
                          {m.senderName} • {m.timestamp}
                        </div>
                        <div
                          className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                            isCustomerMsg
                              ? 'bg-[#1D3C85] text-white rounded-tr-xs'
                              : 'bg-slate-100 text-slate-800 rounded-tl-xs'
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {!isGuest ? (
                  <form
                    onSubmit={handleSendChat}
                    className="p-2.5 border-t border-slate-100 flex items-center gap-2 bg-white"
                  >
                    <input
                      type="text"
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder="พิมพ์ข้อความถึง Call Center / ช่างเทคนิค..."
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#FFC811] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] p-2 transition cursor-pointer"
                      aria-label="ส่งข้อความ"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                ) : (
                  <div className="p-2.5 border-t border-slate-100 bg-amber-50 text-[11px] text-amber-900 text-center">
                    โหมดผู้เยี่ยมชมสามารถดูสถานะได้ — เข้าสู่ระบบเพื่อแชทสดกับเจ้าหน้าที่
                  </div>
                )}
              </div>

              {/* CSAT Survey for Completed Tickets */}
              {ticket.status === 'completed' && (
                <div className="rounded-2xl bg-white border border-emerald-200 p-4">
                  <h4 className="text-xs font-semibold text-[#006D28] mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    ประเมินความพึงพอใจการให้บริการ (CSAT)
                  </h4>
                  {ticket.csatRating ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`h-4 w-4 ${
                              n <= (ticket.csatRating ?? 0)
                                ? 'fill-[#FFC811] text-[#FFC811]'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                        <span className="font-numeric text-xs font-bold text-slate-700 ml-1">
                          {ticket.csatRating}/5
                        </span>
                      </div>
                      {ticket.csatComment && (
                        <p className="text-xs text-slate-600">“{ticket.csatComment}”</p>
                      )}
                    </div>
                  ) : role === 'customer' ? (
                    <form onSubmit={handleSubmitCsat} className="space-y-2.5">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onMouseEnter={() => setCsatHover(n)}
                            onMouseLeave={() => setCsatHover(0)}
                            onClick={() => setCsatStars(n)}
                            className="p-0.5 cursor-pointer"
                          >
                            <Star
                              className={`h-6 w-6 transition ${
                                n <= (csatHover || csatStars)
                                  ? 'fill-[#FFC811] text-[#FFC811]'
                                  : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={csatComment}
                        onChange={(e) => setCsatComment(e.target.value)}
                        placeholder="ข้อเสนอแนะเพิ่มเติมสำหรับทีม BigGas..."
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-[#006D28] hover:bg-[#00521E] text-white py-2 text-xs font-semibold cursor-pointer"
                      >
                        ส่งคะแนนประเมิน
                      </button>
                    </form>
                  ) : (
                    <p className="text-xs text-slate-500">รอลูกค้าให้คะแนนประเมินหลังปิดงาน</p>
                  )}
                </div>
              )}

              {/* Activity Timeline History */}
              <div className="rounded-2xl bg-white border border-slate-200 p-4">
                <h4 className="text-xs font-semibold text-slate-700 mb-2.5">ประวัติการดำเนินงาน</h4>
                <div className="space-y-2.5 border-l-2 border-[#FFC811] pl-3">
                  {ticket.timeline.map((ev, i) => (
                    <div key={`${ev.timestamp}-${i}`} className="text-xs">
                      <div className="font-medium text-slate-800">{ev.label}</div>
                      <div className="text-[11px] text-slate-500">
                        โดย {ev.actor} • {ev.timestamp}
                      </div>
                      {ev.note && <div className="text-[11px] text-[#1D3C85] mt-0.5">{ev.note}</div>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
