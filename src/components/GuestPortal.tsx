import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  Compass,
  Flame,
  Headphones,
  Lock,
  MapPin,
  PhoneCall,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BIGGAS_STATIONS,
  BUSINESS_LINE_META,
  STATUS_META,
} from '../data/seedData';
import { ServiceCatalogItem } from '../types';
import { EnergyCalculator } from './EnergyCalculator';

interface GuestPortalProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onOpenEmergency: () => void;
  onOpenCallback: () => void;
  onOpenCreateService: (service: ServiceCatalogItem, note?: string) => void;
  onOpenTicket: (ticketId: string) => void;
}

export const GuestPortal: React.FC<GuestPortalProps> = ({
  activeTab,
  onSelectTab,
  onOpenEmergency,
  onOpenCallback,
  onOpenCreateService,
  onOpenTicket,
}) => {
  const { services, tickets, settings, openAuth } = useApp();
  const [trackCode, setTrackCode] = useState('BG-2026-1042');
  const [trackError, setTrackError] = useState('');

  const visibleServices = services.filter((s) => s.guestVisible);
  const openCount = visibleServices.filter((s) => s.guestCanUse).length;
  const lockedCount = visibleServices.filter((s) => !s.guestCanUse).length;

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError('');
    const found = tickets.find(
      (t) => t.id.toLowerCase() === trackCode.trim().toLowerCase()
    );
    if (!found) {
      setTrackError('ไม่พบหมายเลขใบงานนี้ (ลองทดสอบด้วย BG-2026-1042 หรือ BG-2026-1040)');
      return;
    }
    onOpenTicket(found.id);
  };

  const handleServiceClick = (srv: ServiceCatalogItem) => {
    if (srv.category === 'emergency') {
      onOpenEmergency();
      return;
    }
    if (!srv.guestCanUse) {
      openAuth('register');
      return;
    }
    onOpenCreateService(srv);
  };

  if (activeTab === 'calculator') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
            คำนวณความคุ้มค่าพลังงาน LNG &amp; แนะนำขนาดถัง LPG
          </h1>
          <span className="biggas-title-bar" />
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            เครื่องมือประเมินเบื้องต้นสำหรับผู้ประกอบการโรงงานและลูกค้าทั่วไป (เปิดให้ผู้เยี่ยมชมทดลองใช้ฟรี)
          </p>
        </div>
        <EnergyCalculator
          onRequestConsult={(summary) => {
            const consultSrv = services.find((s) => s.id === 'srv-epcms-project');
            if (consultSrv && consultSrv.guestCanUse) {
              onOpenCreateService(consultSrv, summary);
            } else {
              onOpenCallback();
            }
          }}
        />
      </div>
    );
  }

  if (activeTab === 'stations') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
            ศูนย์บริการ สถานี NGV และช่องทางติดต่อ BIGGAS
          </h1>
          <span className="biggas-title-bar" />
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            สำนักงานใหญ่ ศูนย์ปฏิบัติการ สถานีบริการ NGV (JN Energy) และคลังท่อส่งน้ำมัน TPN
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BIGGAS_STATIONS.map((st) => (
            <div
              key={st.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-md bg-[#EBF0FA] text-[#1D3C85] px-2 py-0.5 text-[10px] font-semibold uppercase">
                      {st.type === 'HQ'
                        ? 'สำนักงานใหญ่'
                        : st.type === 'BRANCH'
                        ? 'ศูนย์ปฏิบัติการ'
                        : st.type === 'NGV_STATION'
                        ? 'สถานี NGV'
                        : 'ระบบท่อ TPN'}
                    </span>
                    <h3 className="mt-1.5 text-base font-semibold text-slate-900">{st.name}</h3>
                  </div>
                  <span className="rounded-full bg-emerald-50 text-[#006D28] border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium shrink-0">
                    {st.status}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-600 flex items-start gap-1.5">
                  <MapPin className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                  <span>{st.address}</span>
                </p>
                <div className="mt-2 text-xs text-slate-600 space-y-0.5">
                  <div>
                    โทร: <strong className="font-numeric text-slate-800">{st.phone}</strong>
                  </div>
                  <div>เวลาทำการ: {st.hours}</div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {st.services.map((s) => (
                    <span
                      key={s}
                      className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <a
                  href={`tel:${st.phone.split(',')[0].replace(/[^0-9]/g, '')}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006D28] hover:underline"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  โทรติดต่อสาขานี้
                </a>
                <button
                  type="button"
                  onClick={onOpenCallback}
                  className="rounded-lg bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  ฝากเบอร์โทรกลับ
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'process') {
    const flowSteps = [
      {
        step: '01',
        title: 'ติดต่อ & รับแจ้งเรื่อง (Omnichannel)',
        desc: 'ลูกค้าติดต่อได้ทั้งทาง Web App 24 ชม., Call Center 02-526-9999, สายด่วน LPG 089-605-8888 หรือ LINE OA โดยข้อมูลเข้าสู่ระบบ Ticket กลางเดียวกัน',
      },
      {
        step: '02',
        title: 'คัดกรอง & จัดลำดับ SLA',
        desc: 'เหตุฉุกเฉินแก๊สรั่ว (SOS) ตอบสนองภายใน 15 นาที งานสั่งก๊าซ/ซ่อมด่วนภายใน 2 ชม. งานสำรวจและเสนอราคา EPCms/LNG ภายใน 24 ชม.',
      },
      {
        step: '03',
        title: 'มอบหมายทีมผู้เชี่ยวชาญ (Dispatch)',
        desc: 'จ่ายงานไปยังทีมช่างวิศวกรรม EPCms หรือรถจัดส่งก๊าซ LPG/LNG ที่ใกล้ที่สุด พร้อมแจ้งชื่อช่าง/ทะเบียนรถให้ลูกค้าทราบล่วงหน้า',
      },
      {
        step: '04',
        title: 'ปฏิบัติงานหน้างานตาม ISO 9001:2015',
        desc: 'ตรวจสอบรอยรั่ว 0% LEL เช็คแรงดัน วาล์วนิรภัย และมาตรชั่งตวงวัดผ่าน Digital Checklist บนมือถือของช่างภาคสนาม',
      },
      {
        step: '05',
        title: 'ปิดงาน & ประเมินความพึงพอใจ (CSAT)',
        desc: 'ลูกค้าได้รับรายงานผลบริการย้อนหลัง ประเมินความพึงพอใจ และระบบแจ้งเตือนรอบบำรุงรักษา (PM) ถัดไปโดยอัตโนมัติ',
      },
    ];

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#16191D]">
            5 กลุ่มธุรกิจ และขั้นตอนการให้บริการมาตรฐาน ISO 9001:2015
          </h1>
          <span className="biggas-title-bar" />
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            บริษัท บิ๊กแก๊ส เทคโนโลยี จำกัด ผู้ได้รับใบอนุญาตผู้ค้าน้ำมันมาตรา 7 ในเครือ บมจ. PSTC
          </p>
        </div>

        {/* 5 Business Lines */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Object.entries(BUSINESS_LINE_META).map(([key, bl]) => (
            <div
              key={key}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-numeric rounded-lg px-2.5 py-1 text-xs font-bold"
                    style={{ backgroundColor: bl.bgLight, color: bl.textDark }}
                  >
                    {key}
                  </span>
                  <ShieldCheck className="h-4 w-4 text-[#006D28]" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-900">{bl.name}</h3>
                <p className="mt-1 text-xs text-slate-600">{bl.tagline}</p>
                <ul className="mt-3 space-y-1.5">
                  {bl.highlights.map((h) => (
                    <li key={h} className="text-xs text-slate-700 flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#006D28] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* End-to-End Service Flow */}
        <div className="rounded-2xl bg-[#16191D] text-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">
            ขั้นตอนการให้บริการ <span className="text-[#FFC811]">End-to-End Business Process Flow</span>
          </h2>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-3">
            {flowSteps.map((s) => (
              <div
                key={s.step}
                className="rounded-xl bg-white/5 border border-white/10 p-4 flex flex-col gap-2"
              >
                <span className="font-numeric text-2xl font-black text-[#FFC811]">{s.step}</span>
                <h4 className="text-sm font-semibold text-white leading-snug">{s.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default Guest Home Overview
  return (
    <div className="space-y-6">
      {/* Guest Mode Info Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#13295C] via-[#16191D] to-[#00521E] text-white p-5 sm:p-7 shadow-md relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#FFC811]" />
              <span>กำลังใช้งานโหมดผู้เยี่ยมชม (Guest) • เปิดให้ใช้ {openCount} บริการสาธารณะ</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold leading-snug">
              ศูนย์บริการลูกค้า <span className="text-[#FFC811]">BIGGAS Service Hub</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
              “สรรค์สร้างทุกสิ่งให้เป็นไปได้ ด้วยความทุ่มเทอย่างสุดกำลัง เพื่อสิ่งที่ดีที่สุดให้กับลูกค้า”
              — ติดต่อแจ้งเหตุฉุกเฉิน ขอคำปรึกษา หรือเช็คสถานะใบงานได้ทันที และสมัครสมาชิกเพื่อปลดล็อกบริการสั่งก๊าซ
              LPG/LNG นัดบำรุงรักษา EPCms และแชทตรงกับ Call Center
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-4 py-2.5 text-xs sm:text-sm transition cursor-pointer"
              >
                สมัครสมาชิกปลดล็อกทุกบริการ
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenCallback}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium px-4 py-2.5 text-xs sm:text-sm transition cursor-pointer"
              >
                <Headphones className="h-4 w-4 text-[#FFC811]" />
                ให้ Call Center โทรกลับ
              </button>
              <button
                type="button"
                onClick={onOpenEmergency}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2.5 text-xs sm:text-sm transition cursor-pointer"
              >
                <AlertTriangle className="h-4 w-4" />
                แจ้งแก๊สรั่ว SOS
              </button>
            </div>
          </div>

          {/* Quick Track Ticket by ID Card */}
          <div className="lg:col-span-5 rounded-2xl bg-white/10 border border-white/15 p-4 sm:p-5 backdrop-blur-sm">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Search className="h-4 w-4 text-[#FFC811]" />
              ตรวจสอบสถานะใบงานด้วยรหัส Ticket (Guest)
            </h2>
            <p className="text-[11px] text-slate-300 mt-1">
              กรอกรหัสใบงานที่ได้รับจาก Call Center หรือการแจ้งเหตุ เช่น{' '}
              <button
                type="button"
                onClick={() => setTrackCode('BG-2026-1042')}
                className="underline text-[#FFC811] font-numeric cursor-pointer"
              >
                BG-2026-1042
              </button>{' '}
              หรือ{' '}
              <button
                type="button"
                onClick={() => setTrackCode('BG-2026-1040')}
                className="underline text-[#FFC811] font-numeric cursor-pointer"
              >
                BG-2026-1040
              </button>
            </p>
            <form onSubmit={handleTrackSubmit} className="mt-3 flex gap-2">
              <input
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="BG-2026-XXXX"
                className="flex-1 rounded-xl bg-white text-slate-900 px-3.5 py-2 text-xs sm:text-sm font-numeric focus:outline-none focus:ring-2 focus:ring-[#FFC811]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-4 py-2 text-xs sm:text-sm cursor-pointer shrink-0"
              >
                ค้นหา
              </button>
            </form>
            {trackError && <p className="mt-2 text-[11px] text-amber-300">{trackError}</p>}
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
              <span>สายด่วน Call Center:</span>
              <span className="font-numeric font-bold text-[#FFC811]">
                {settings.hqPhone} / {settings.lpgHotline}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Service Catalog showing Guest-Open vs Member-Only Locked Services */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-[#16191D]">
              รายการบริการของ BIGGAS{' '}
              <span className="text-sm font-normal text-slate-500">
                (ใช้งานได้ทันที {openCount} บริการ • สำหรับสมาชิก {lockedCount} บริการ)
              </span>
            </h2>
            <span className="biggas-title-bar" />
          </div>
          <button
            type="button"
            onClick={() => openAuth('login')}
            className="text-xs font-semibold text-[#1D3C85] hover:underline self-start sm:self-auto cursor-pointer"
          >
            เข้าสู่ระบบเพื่อปลดล็อกบริการทั้งหมด →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {visibleServices.map((srv) => {
            const bl = BUSINESS_LINE_META[srv.businessLine];
            const isLocked = !srv.guestCanUse;
            return (
              <div
                key={srv.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
                  isLocked
                    ? 'bg-slate-50/90 border-slate-200/90'
                    : srv.category === 'emergency'
                    ? 'bg-red-50/70 border-red-200 hover:shadow-md'
                    : 'bg-white border-slate-200 hover:border-[#FFC811] hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className="font-numeric rounded-md px-2 py-0.5 text-[10px] font-bold"
                      style={{ backgroundColor: bl.bgLight, color: bl.textDark }}
                    >
                      {srv.businessLine}
                    </span>
                    {isLocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 text-slate-700 px-2 py-0.5 text-[10px] font-medium">
                        <Lock className="h-3 w-3" />
                        เฉพาะสมาชิก
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-[#006D28] px-2 py-0.5 text-[10px] font-semibold">
                        Guest ใช้ได้
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                    {srv.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {srv.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                  <div className="text-[11px] text-slate-500">{srv.estimatedResponse}</div>
                  <button
                    type="button"
                    onClick={() => handleServiceClick(srv)}
                    className={`w-full rounded-xl py-2 px-3 text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      isLocked
                        ? 'bg-white border border-slate-300 text-slate-700 hover:bg-[#FFC811] hover:text-[#16191D] hover:border-[#FFC811]'
                        : srv.category === 'emergency'
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D]'
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        สมัคร / เข้าสู่ระบบเพื่อใช้งาน
                      </>
                    ) : (
                      <>
                        ใช้งานบริการนี้ทันที
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Public Tools Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onSelectTab('calculator')}
          className="rounded-2xl bg-white border border-slate-200 hover:border-[#006D28] p-5 text-left transition flex items-start gap-3.5 shadow-2xs cursor-pointer"
        >
          <div className="rounded-xl bg-emerald-50 p-3 text-[#006D28]">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">คำนวณความคุ้มค่า LNG / LPG</h3>
            <p className="mt-1 text-xs text-slate-600">
              ประเมินการประหยัดค่าเชื้อเพลิงและ CO₂ สำหรับโรงงาน หรือเลือกขนาดถังก๊าซหุงต้ม
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('stations')}
          className="rounded-2xl bg-white border border-slate-200 hover:border-[#1D3C85] p-5 text-left transition flex items-start gap-3.5 shadow-2xs cursor-pointer"
        >
          <div className="rounded-xl bg-blue-50 p-3 text-[#1D3C85]">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">ค้นหาสถานี NGV &amp; ศูนย์บริการ</h3>
            <p className="mt-1 text-xs text-slate-600">
              JN แก่งคอย, JN น้ำพอง, สำนักงานใหญ่วิภาวดีฯ และระบบท่อ TPN ภาคอีสาน
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('process')}
          className="rounded-2xl bg-white border border-slate-200 hover:border-[#FFC811] p-5 text-left transition flex items-start gap-3.5 shadow-2xs cursor-pointer"
        >
          <div className="rounded-xl bg-amber-50 p-3 text-[#8A6700]">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              5 ธุรกิจ &amp; ขั้นตอน ISO 9001:2015
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              ศึกษาโมเดลบริการ LPG, LNG, EPCms, NGV และ TPN ของ บจก. บิ๊กแก๊ส เทคโนโลยี
            </p>
          </div>
        </button>
      </div>

      {/* Recent Public Sample Ticket Status */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-[#FFF9E0] p-2.5 text-[#8A6700] shrink-0">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              ตัวอย่างใบงานที่กำลังดำเนินการในระบบ (คลิกดู Timeline ได้)
            </h3>
            <p className="text-xs text-slate-500">
              ผู้เยี่ยมชมสามารถทดสอบคลิกดูสถานะใบงานตัวอย่างแบบ Read-only ได้ทันที
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {tickets.slice(0, 2).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onOpenTicket(t.id)}
              className="rounded-xl border border-slate-200 hover:border-[#FFC811] bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 flex items-center gap-2 cursor-pointer"
            >
              <span className="font-numeric font-bold text-[#1D3C85]">{t.id}</span>
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: STATUS_META[t.status]?.bg,
                  color: STATUS_META[t.status]?.color,
                }}
              >
                {STATUS_META[t.status]?.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Corporate Contact Strip */}
      <div className="rounded-2xl bg-[#222628] text-slate-200 p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="flex items-start gap-3">
          <Building2 className="h-5 w-5 text-[#FFC811] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-white">สำนักงานใหญ่ BIGGAS</div>
            <p className="mt-1 text-slate-300 leading-relaxed">
              389 อาคารพีเอสทีซี ถนนวิภาวดีรังสิต แขวงสามเสนใน เขตพญาไท กทม. 10400
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <PhoneCall className="h-5 w-5 text-[#FFC811] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-white">Call Center &amp; สายด่วน</div>
            <p className="mt-1 text-slate-300 font-numeric">
              สนง.ใหญ่: {settings.hqPhone}, {settings.branchPhone}
              <br />
              สายด่วน LPG: {settings.lpgHotline}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[#FFC811] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-white">เวลาทำการ &amp; ช่องทางดิจิทัล</div>
            <p className="mt-1 text-slate-300">
              {settings.officeHours}
              <br />
              Email: {settings.email} | LINE: {settings.lineOa}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
