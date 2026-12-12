import React, { useState } from 'react';
import { Calculator, Flame, Leaf, Sparkles, TrendingDown } from 'lucide-react';

interface EnergyCalculatorProps {
  onRequestConsult?: (summary: string) => void;
}

export const EnergyCalculator: React.FC<EnergyCalculatorProps> = ({ onRequestConsult }) => {
  const [tab, setTab] = useState<'lng' | 'lpg'>('lng');

  // LNG Factory Calculator (based on BigGas 52,000 BTU/kg clean industrial fuel specs)
  const [currentFuel, setCurrentFuel] = useState<'diesel' | 'fuel_oil' | 'lpg_bulk'>('fuel_oil');
  const [monthlySpend, setMonthlySpend] = useState<number>(800000);

  const savingsRateMap = {
    diesel: { costPct: 0.24, co2Pct: 0.27, label: 'น้ำมันดีเซล' },
    fuel_oil: { costPct: 0.16, co2Pct: 0.31, label: 'น้ำมันเตา (Fuel Oil)' },
    lpg_bulk: { costPct: 0.14, co2Pct: 0.15, label: 'LPG Bulk อุตสาหกรรม' },
  };
  const currentRate = savingsRateMap[currentFuel];
  const monthlySaving = Math.round(monthlySpend * currentRate.costPct);
  const annualSaving = monthlySaving * 12;
  const estCo2TonsYear = Math.round((monthlySpend / 28000) * currentRate.co2Pct * 12);

  // LPG Cylinder Advisor (4 / 15 / 48 kg — real BigGas sizes)
  const [usageType, setUsageType] = useState<'condo' | 'family' | 'restaurant' | 'factory'>('restaurant');
  const [burners, setBurners] = useState<number>(3);

  const lpgRec =
    usageType === 'condo'
      ? {
          size: '4 กก.',
          qty: '1 ถัง',
          cycle: 'ทุก 4-6 สัปดาห์',
          reason: 'ขนาดกะทัดรัด ประหยัดพื้นที่ เคลื่อนย้ายสะดวก เหมาะสำหรับหอพักหรือการทำอาหารเบาๆ',
        }
      : usageType === 'family'
      ? {
          size: '15 กก.',
          qty: '1-2 ถัง',
          cycle: 'ทุก 4-8 สัปดาห์',
          reason: 'ขนาดมาตรฐานยอดนิยมสำหรับครัวเรือน ให้ไฟแรงสม่ำเสมอ ปลอดภัยด้วยถังมาตรฐาน มอก.',
        }
      : usageType === 'restaurant'
      ? {
          size: burners >= 3 ? '48 กก.' : '15 กก.',
          qty: burners >= 3 ? `${Math.max(2, Math.ceil(burners / 2))} ถัง (ต่อท่อร่วม)` : '2-3 ถัง',
          cycle: 'ทุก 1-2 สัปดาห์',
          reason: 'ประหยัดเวลาเปลี่ยนถังช่วงลูกค้าหนาแน่น จ่ายแรงดันคงที่สำหรับเตาไฟแรงหลายหัว',
        }
      : {
          size: 'Bulk LPG / 48 กก.',
          qty: 'ประเมินระบบถังเก็บโดยทีม EPCms',
          cycle: 'จัดส่งตามรอบอัตโนมัติ',
          reason: 'รองรับกำลังการผลิตต่อเนื่อง ลดต้นทุนต่อหน่วย พร้อมตรวจเช็ค PM ตามมาตรฐาน ISO 9001:2015',
        };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
      <div className="bg-[#16191D] px-5 py-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-[#FFC811] p-2 text-[#16191D]">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold">เครื่องมือประเมินความคุ้มค่าพลังงาน BIGGAS</h3>
            <p className="text-xs text-slate-300">
              คำนวณจุดคุ้มทุนเปลี่ยนเป็น LNG (52,000 BTU/kg) หรือเลือกขนาดถัง LPG ที่เหมาะสม
            </p>
          </div>
        </div>
        <div className="inline-flex rounded-xl bg-white/10 p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('lng')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              tab === 'lng' ? 'bg-[#006D28] text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            ประเมิน LNG โรงงาน
          </button>
          <button
            type="button"
            onClick={() => setTab('lpg')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              tab === 'lpg' ? 'bg-[#FFC811] text-[#16191D]' : 'text-slate-300 hover:text-white'
            }`}
          >
            เลือกขนาดถัง LPG
          </button>
        </div>
      </div>

      <div className="p-5">
        {tab === 'lng' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  เชื้อเพลิงปัจจุบันของโรงงาน (นอกแนวท่อก๊าซ)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['fuel_oil', 'น้ำมันเตา'],
                      ['diesel', 'น้ำมันดีเซล'],
                      ['lpg_bulk', 'LPG Bulk'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setCurrentFuel(val)}
                      className={`rounded-xl border py-2.5 px-2 text-xs font-medium transition cursor-pointer ${
                        currentFuel === val
                          ? 'border-[#006D28] bg-emerald-50 text-[#006D28]'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700">ค่าเชื้อเพลิงเฉลี่ยต่อเดือน</span>
                  <span className="font-numeric font-bold text-base text-[#1D3C85]">
                    {monthlySpend.toLocaleString()} บาท/เดือน
                  </span>
                </div>
                <input
                  type="range"
                  min={200000}
                  max={5000000}
                  step={100000}
                  value={monthlySpend}
                  onChange={(e) => setMonthlySpend(Number(e.target.value))}
                  className="w-full accent-[#006D28] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-numeric mt-1">
                  <span>200,000 บ.</span>
                  <span>2.5 ล้าน บ.</span>
                  <span>5 ล้าน บ.</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                * การคำนวณเบื้องต้นอ้างอิงค่าความร้อน LNG 52,000 BTU/kg และอัตราการเผาไหม้ที่สมบูรณ์กว่า
                เชื้อเพลิงฟอสซิลเดิม สำหรับประเมินเบื้องต้นก่อนทีมวิศวกร BigGas สำรวจหน้างานจริง
              </p>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-gradient-to-br from-[#006D28] to-[#13295C] text-white p-5 flex flex-col justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] text-[#FFC811]">
                  <Sparkles className="h-3 w-3" />
                  ผลการประเมินเบื้องต้น ({currentRate.label} → LNG)
                </span>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/10 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-200">
                      <TrendingDown className="h-3.5 w-3.5 text-[#FFC811]" />
                      ประหยัดได้ต่อปี (ประมาณ)
                    </div>
                    <div className="mt-1 font-numeric text-xl sm:text-2xl font-bold text-[#FFC811]">
                      ฿{annualSaving.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-emerald-200">
                      (~{monthlySaving.toLocaleString()} บ./เดือน)
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-200">
                      <Leaf className="h-3.5 w-3.5 text-emerald-300" />
                      ลดก๊าซ CO₂ &amp; PM2.5
                    </div>
                    <div className="mt-1 font-numeric text-xl sm:text-2xl font-bold text-white">
                      -{Math.round(currentRate.co2Pct * 100)}%
                    </div>
                    <div className="text-[11px] text-emerald-200">
                      ~{estCo2TonsYear.toLocaleString()} ตัน CO₂/ปี
                    </div>
                  </div>
                </div>
              </div>

              {onRequestConsult && (
                <button
                  type="button"
                  onClick={() =>
                    onRequestConsult(
                      `สนใจประเมินเปลี่ยนเชื้อเพลิงจาก${currentRate.label} (งบประมาณ ${monthlySpend.toLocaleString()} บ./เดือน) เป็น LNG — คาดการณ์ประหยัด ${annualSaving.toLocaleString()} บ./ปี`
                    )
                  }
                  className="w-full rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold py-2.5 text-xs sm:text-sm transition cursor-pointer"
                >
                  นัดวิศวกร LNG &amp; EPCms สำรวจหน้างานฟรี
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  ลักษณะการใช้งานก๊าซหุงต้ม LPG
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['condo', 'คอนโด / หอพัก'],
                      ['family', 'บ้านพักอาศัย / ครอบครัว'],
                      ['restaurant', 'ร้านอาหาร / คาเฟ่ / โรงแรม'],
                      ['factory', 'โรงงาน / ครัวกลางขนาดใหญ่'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setUsageType(val)}
                      className={`rounded-xl border py-2.5 px-3 text-xs font-medium text-left transition cursor-pointer ${
                        usageType === val
                          ? 'border-[#FFC811] bg-amber-50 text-[#16191D] font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {usageType === 'restaurant' && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-700 font-medium">จำนวนหัวเตาที่ใช้งานพร้อมกัน</span>
                    <span className="font-numeric font-bold text-[#1D3C85]">{burners} หัวเตา</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={burners}
                    onChange={(e) => setBurners(Number(e.target.value))}
                    className="w-full accent-[#FFC811] cursor-pointer"
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#FFF9E0] border border-[#FFC811]/60 p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8A6700]">
                  <Flame className="h-4 w-4 text-[#006D28]" />
                  ขนาดถังก๊าซหุงต้ม BIGGAS ที่แนะนำ
                </div>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-numeric text-3xl font-black text-[#16191D]">
                    {lpgRec.size}
                  </span>
                  <span className="rounded-full bg-white border border-amber-300 px-3 py-0.5 text-xs font-medium text-[#1D3C85]">
                    แนะนำ {lpgRec.qty}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-700 leading-relaxed">{lpgRec.reason}</p>
                <p className="mt-2 text-[11px] text-slate-600">
                  รอบสั่งเติมโดยประมาณ: <strong>{lpgRec.cycle}</strong>
                </p>
              </div>
              {onRequestConsult && (
                <button
                  type="button"
                  onClick={() =>
                    onRequestConsult(`สนใจสั่งก๊าซ LPG ขนาด ${lpgRec.size} (${lpgRec.qty})`)
                  }
                  className="w-full rounded-xl bg-[#16191D] hover:bg-slate-800 text-[#FFC811] font-semibold py-2.5 text-xs sm:text-sm transition cursor-pointer"
                >
                  สั่งก๊าซ / ขอเจ้าหน้าที่ LPG โทรกลับ
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
