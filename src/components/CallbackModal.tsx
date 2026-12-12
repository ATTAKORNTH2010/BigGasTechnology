import React, { useState } from 'react';
import { CheckCircle2, Headphones, PhoneCall, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BusinessLine } from '../types';

interface CallbackModalProps {
  open: boolean;
  onClose: () => void;
}

export const CallbackModal: React.FC<CallbackModalProps> = ({ open, onClose }) => {
  const { currentUser, settings, createCallback } = useApp();
  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [businessLine, setBusinessLine] = useState<BusinessLine>('LPG');
  const [preferredTime, setPreferredTime] = useState('ติดต่อกลับโดยเร็วที่สุด');
  const [note, setNote] = useState('');
  const [doneId, setDoneId] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const cb = createCallback({
      name: name.trim(),
      phone: phone.trim(),
      businessLine,
      preferredTime,
      note: note.trim() || 'ขอให้เจ้าหน้าที่ Call Center ติดต่อกลับให้ข้อมูลบริการ',
    });
    setDoneId(cb.id);
  };

  const resetAndClose = () => {
    setDoneId(null);
    setNote('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#16191D] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-[#FFC811] p-2 text-[#16191D]">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold">ขอให้ Call Center โทรกลับ</h3>
              <p className="text-xs text-slate-300">
                เชื่อมตรงคิว Call Center ({settings.hqPhone})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {doneId ? (
            <div className="text-center space-y-3 py-3">
              <CheckCircle2 className="h-12 w-12 text-[#006D28] mx-auto" />
              <h4 className="text-base font-semibold text-slate-800">
                บันทึกคิวโทรกลับเรียบร้อยแล้ว
              </h4>
              <p className="text-xs text-slate-600">
                รหัสคำขอ <strong className="font-numeric text-[#1D3C85]">{doneId}</strong>{' '}
                ถูกส่งเข้าหน้าจอเจ้าหน้าที่ Call Center แล้ว เจ้าหน้าที่จะโทรกลับที่{' '}
                <strong>{phone}</strong> ({preferredTime})
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="w-full rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold py-2.5 text-sm cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="rounded-xl bg-amber-50 border border-amber-200/80 p-3 flex items-center justify-between gap-2 text-xs">
                <span className="text-amber-900">ต้องการโทรคุยทันที?</span>
                <a
                  href={`tel:${settings.hqPhone.replace(/-/g, '')}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FFC811] px-2.5 py-1 font-numeric font-bold text-[#16191D]"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  {settings.hqPhone}
                </a>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ชื่อผู้ติดต่อ *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ชื่อ-นามสกุล หรือชื่อบริษัท"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  เบอร์โทรศัพท์ให้โทรกลับ *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08x-xxx-xxxx"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    กลุ่มธุรกิจที่สนใจ
                  </label>
                  <select
                    value={businessLine}
                    onChange={(e) => setBusinessLine(e.target.value as BusinessLine)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#FFC811] focus:outline-none"
                  >
                    <option value="LPG">LPG ก๊าซหุงต้ม/Bulk</option>
                    <option value="LNG">LNG โรงงานอุตสาหกรรม</option>
                    <option value="EPCms">EPCms วิศวกรรม/ซ่อมบำรุง</option>
                    <option value="NGV">สถานี NGV (JN Energy)</option>
                    <option value="TPN">ขนส่งทางท่อ TPN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ช่วงเวลาที่สะดวก
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#FFC811] focus:outline-none"
                  >
                    <option>ติดต่อกลับโดยเร็วที่สุด</option>
                    <option>ช่วงเช้า (09:00 - 12:00 น.)</option>
                    <option>ช่วงบ่าย (13:00 - 17:00 น.)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  เรื่องที่ต้องการสอบถาม
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="เช่น ขอใบเสนอราคาถัง 48 กก., ปรึกษาเปลี่ยนเชื้อเพลิงเป็น LNG..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold py-2.5 text-sm transition cursor-pointer"
              >
                ส่งคำขอให้ Call Center โทรกลับ
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
