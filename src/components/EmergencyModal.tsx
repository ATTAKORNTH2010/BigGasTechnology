import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  PhoneCall,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BusinessLine } from '../types';

interface EmergencyModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (ticketId: string) => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ open, onClose, onCreated }) => {
  const { currentUser, settings, createTicket } = useApp();
  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [location, setLocation] = useState(currentUser?.address ?? '');
  const [businessLine, setBusinessLine] = useState<BusinessLine>('LPG');
  const [detail, setDetail] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !location.trim()) return;
    const ticket = createTicket({
      title: `[SOS ฉุกเฉิน ${businessLine}] แจ้งเหตุแก๊สรั่ว/ความปลอดภัยเร่งด่วน`,
      description:
        detail.trim() || 'แจ้งเหตุฉุกเฉินด้านความปลอดภัยของระบบก๊าซ ขอทีมฉุกเฉินติดต่อกลับและเข้าตรวจด่วน',
      businessLine,
      serviceId: 'srv-emergency',
      channel: 'emergency_sos',
      priority: 'emergency',
      customerId: currentUser?.id,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      customerCompany: currentUser?.companyName,
      customerSegment: currentUser?.segment ?? (businessLine === 'LNG' || businessLine === 'EPCms' ? 'B2B' : 'B2C'),
      location: location.trim(),
    });
    setSubmittedId(ticket.id);
    onCreated?.(ticket.id);
  };

  const handleClose = () => {
    setSubmittedId(null);
    setDetail('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-red-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 to-red-600 px-5 py-4 text-white flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-white/15 p-2">
              <ShieldAlert className="h-5 w-5 text-[#FFC811]" />
            </div>
            <div>
              <h3 className="text-base font-semibold leading-tight">
                แจ้งเหตุฉุกเฉินแก๊สรั่ว / ความปลอดภัย 24 ชม.
              </h3>
              <p className="text-xs text-red-100">SLA ตอบสนองฉุกเฉินภายใน 15 นาที • เปิดให้แจ้งได้ทุกคน</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Immediate 3-step safety instructions */}
          <div className="rounded-xl bg-red-50 border border-red-200 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-red-800 mb-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              ข้อควรปฏิบัติเบื้องต้นทันทีหากได้กลิ่นแก๊ส
            </div>
            <ol className="text-xs text-red-900/90 space-y-1 list-decimal list-inside">
              <li>ปิดวาล์วถังก๊าซ หรือวาล์วตัดก๊าซหลัก (Emergency Shut-Off) ทันที</li>
              <li>ห้ามเปิด-ปิดสวิตช์ไฟฟ้า ห้ามจุดไฟ และห้ามใช้โทรศัพท์ใกล้จุดรั่ว</li>
              <li>เปิดประตู-หน้าต่างระบายอากาศ และออกจากพื้นที่ก่อนโทรสายด่วน</li>
            </ol>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <a
                href={`tel:${settings.emergencyPhone.replace(/-/g, '')}`}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 text-white py-2 px-3 text-xs font-semibold transition"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                สายด่วนฉุกเฉิน {settings.emergencyPhone}
              </a>
              <a
                href={`tel:${settings.hqPhone.replace(/-/g, '')}`}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#16191D] hover:bg-slate-800 text-[#FFC811] py-2 px-3 text-xs font-semibold transition"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                ศูนย์ Call Center {settings.hqPhone}
              </a>
            </div>
          </div>

          {submittedId ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-3">
              <CheckCircle2 className="h-12 w-12 text-[#006D28] mx-auto" />
              <div>
                <h4 className="text-base font-semibold text-[#006D28]">
                  ส่งสัญญาณแจ้งเหตุฉุกเฉินสำเร็จแล้ว!
                </h4>
                <p className="text-xs text-slate-600 mt-1">
                  หมายเลขใบงานฉุกเฉินของคุณคือ
                </p>
                <div className="mt-2 inline-block rounded-lg bg-white border border-emerald-300 px-4 py-1.5 font-numeric text-lg font-bold text-[#1D3C85]">
                  {submittedId}
                </div>
              </div>
              <p className="text-xs text-slate-600">
                ศูนย์ Call Center และทีมช่างภาคสนามได้รับแจ้งเตือนระดับ <strong>SOS (SLA 15 นาที)</strong>{' '}
                แล้ว เจ้าหน้าที่จะรีบโทรกลับหมายเลข <strong>{phone}</strong> ทันที
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="w-full rounded-xl bg-[#006D28] text-white py-2.5 text-sm font-medium hover:bg-[#00521E] cursor-pointer"
              >
                รับทราบและปิดหน้าต่าง
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ประเภทระบบก๊าซที่พบเหตุ *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['LPG', 'LNG', 'EPCms', 'NGV'] as BusinessLine[]).map((bl) => (
                    <button
                      key={bl}
                      type="button"
                      onClick={() => setBusinessLine(bl)}
                      className={`rounded-lg border py-2 text-xs font-semibold transition cursor-pointer ${
                        businessLine === bl
                          ? 'border-red-600 bg-red-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {bl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">ชื่อผู้แจ้ง *</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="ชื่อ-นามสกุล"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    เบอร์โทรติดต่อกลับด่วน *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08x-xxx-xxxx"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  สถานที่เกิดเหตุ / จุดสังเกต *
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    required
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="บ้านเลขที่ / ชื่อโรงงาน / สถานี / ถนน / จังหวัด"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  อาการที่พบเบื้องต้น
                </label>
                <textarea
                  rows={2}
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  placeholder="เช่น ได้กลิ่นแก๊สบริเวณวาล์วถัง, แรงดันเกจขึ้นผิดปกติ, ท่อมีเสียงรั่ว..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold py-3 text-sm transition cursor-pointer"
              >
                ส่งสัญญาณ SOS แจ้งทีมฉุกเฉินทันที
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
