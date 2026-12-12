import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPlus,
  Headphones,
  MapPin,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BusinessLine,
  CustomerSegment,
  ServiceCatalogItem,
  ServiceChannel,
  TicketPriority,
} from '../types';

interface CreateServiceModalProps {
  open: boolean;
  onClose: () => void;
  initialService?: ServiceCatalogItem | null;
  initialNote?: string;
  staffCallCenterMode?: boolean;
  onCreated?: (ticketId: string) => void;
}

export const CreateServiceModal: React.FC<CreateServiceModalProps> = ({
  open,
  onClose,
  initialService,
  initialNote,
  staffCallCenterMode = false,
  onCreated,
}) => {
  const { currentUser, users, services, createTicket } = useApp();

  const staffList = users.filter((u) => u.role === 'staff' && u.active);
  const customerList = users.filter((u) => u.role === 'customer' && u.active);

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialService?.id ?? services[1]?.id ?? 'srv-lpg-order'
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('normal');
  const [channel, setChannel] = useState<ServiceChannel>(
    staffCallCenterMode ? 'call_center' : 'web_app'
  );

  // Customer info (editable by Guest or Call Center staff)
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    !staffCallCenterMode && currentUser?.role === 'customer' ? currentUser.id : ''
  );
  const [customerName, setCustomerName] = useState(
    !staffCallCenterMode && currentUser ? currentUser.name : ''
  );
  const [customerPhone, setCustomerPhone] = useState(
    !staffCallCenterMode && currentUser ? currentUser.phone : ''
  );
  const [customerCompany, setCustomerCompany] = useState(
    !staffCallCenterMode && currentUser?.companyName ? currentUser.companyName : ''
  );
  const [customerSegment, setCustomerSegment] = useState<CustomerSegment>(
    currentUser?.segment ?? 'B2C'
  );
  const [location, setLocation] = useState(
    !staffCallCenterMode && currentUser?.address ? currentUser.address : ''
  );
  const [assignedStaffId, setAssignedStaffId] = useState<string>('');

  // Business-line specific fields
  const [cylinderSize, setCylinderSize] = useState<'4 กก.' | '15 กก.' | '48 กก.' | 'Bulk LPG'>('15 กก.');
  const [quantity, setQuantity] = useState<number>(2);
  const [preferredDate, setPreferredDate] = useState<string>('2026-12-13');
  const [lngVolumeTons, setLngVolumeTons] = useState<number>(15);
  const [tankLevelPercent, setTankLevelPercent] = useState<number>(30);
  const [stationOrPlantName, setStationOrPlantName] = useState<string>('');
  const [epcmsJobType, setEpcmsJobType] = useState<string>('Preventive Maintenance (PM)');

  useEffect(() => {
    if (!open) return;
    if (initialService) {
      setSelectedServiceId(initialService.id);
      setPriority(initialService.category === 'emergency' ? 'emergency' : 'normal');
    }
    setChannel(staffCallCenterMode ? 'call_center' : 'web_app');
    if (initialNote) {
      setDescription(initialNote);
    } else {
      setDescription('');
    }
    setTitle('');

    if (!staffCallCenterMode && currentUser) {
      setSelectedCustomerId(currentUser.id);
      setCustomerName(currentUser.name);
      setCustomerPhone(currentUser.phone);
      setCustomerCompany(currentUser.companyName ?? '');
      setCustomerSegment(currentUser.segment ?? 'B2C');
      setLocation(currentUser.address ?? '');
    } else if (staffCallCenterMode) {
      setSelectedCustomerId('');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerCompany('');
      setLocation('');
      setAssignedStaffId('');
    }
  }, [open, initialService, initialNote, staffCallCenterMode, currentUser]);

  if (!open) return null;

  const activeService =
    services.find((s) => s.id === selectedServiceId) ?? services[0];
  const businessLine: BusinessLine = activeService?.businessLine ?? 'LPG';

  const handleSelectExistingCustomer = (cid: string) => {
    setSelectedCustomerId(cid);
    const found = customerList.find((c) => c.id === cid);
    if (found) {
      setCustomerName(found.name);
      setCustomerPhone(found.phone);
      setCustomerCompany(found.companyName ?? '');
      setCustomerSegment(found.segment ?? 'B2C');
      setLocation(found.address ?? '');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !location.trim()) return;

    const autoTitle =
      title.trim() ||
      (businessLine === 'LPG' && activeService.category === 'order'
        ? `สั่งก๊าซ LPG ${cylinderSize} จำนวน ${quantity} หน่วย`
        : businessLine === 'LNG'
        ? `สั่งเติม/ปรึกษา LNG ปริมาณ ${lngVolumeTons} ตัน`
        : businessLine === 'EPCms'
        ? `${epcmsJobType} - ${stationOrPlantName || activeService.title}`
        : activeService.title);

    const created = createTicket({
      title: autoTitle,
      description:
        description.trim() ||
        `ขอใช้บริการ ${activeService.title} วันที่ต้องการ ${preferredDate}`,
      businessLine,
      serviceId: activeService.id,
      channel,
      priority: activeService.category === 'emergency' ? 'emergency' : priority,
      customerId: selectedCustomerId || (!staffCallCenterMode ? currentUser?.id : undefined),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerCompany: customerCompany.trim() || undefined,
      customerSegment,
      location: location.trim(),
      assignedStaffId: staffCallCenterMode && assignedStaffId ? assignedStaffId : undefined,
      metadata: {
        cylinderSize: businessLine === 'LPG' ? cylinderSize : undefined,
        quantity: businessLine === 'LPG' ? quantity : undefined,
        preferredDate,
        lngVolumeTons: businessLine === 'LNG' ? lngVolumeTons : undefined,
        tankLevelPercent: businessLine === 'LNG' ? tankLevelPercent : undefined,
        stationOrPlantName:
          businessLine === 'EPCms' || businessLine === 'LNG' || businessLine === 'NGV'
            ? stationOrPlantName || customerCompany
            : undefined,
        epcmsJobType: businessLine === 'EPCms' ? epcmsJobType : undefined,
      },
    });

    onCreated?.(created.id);
    onClose();
  };

  const availableServices =
    !staffCallCenterMode && !currentUser
      ? services.filter((s) => s.guestVisible && s.guestCanUse)
      : services;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="bg-[#16191D] px-5 py-4 text-white flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-[#FFC811] p-2 text-[#16191D]">
              {staffCallCenterMode ? (
                <Headphones className="h-5 w-5" />
              ) : (
                <ClipboardPlus className="h-5 w-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-semibold">
                {staffCallCenterMode
                  ? 'บันทึกใบงานจาก Call Center / LINE OA'
                  : 'เปิดคำขอรับบริการใหม่ (Service Request)'}
              </h3>
              <p className="text-xs text-slate-300">
                {staffCallCenterMode
                  ? 'เชื่อมข้อมูลสายเข้ากับระบบกลางและจ่ายงานช่างภาคสนามทันที'
                  : 'เลือกกลุ่มธุรกิจและกรอกรายละเอียดเพื่อให้ทีมงานดำเนินการตามมาตรฐาน ISO 9001:2015'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Service selection */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              ประเภทบริการ BIGGAS *
            </label>
            <select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-[#FFC811] focus:outline-none"
            >
              {availableServices.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  [{srv.businessLine}] {srv.title} (SLA {srv.slaMinutes} นาที)
                </option>
              ))}
            </select>
            {activeService && (
              <p className="mt-1 text-[11px] text-slate-500">
                {activeService.description} • <strong>{activeService.estimatedResponse}</strong>
              </p>
            )}
          </div>

          {/* Staff Call Center extra controls */}
          {staffCallCenterMode && (
            <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3.5 space-y-3">
              <div className="text-xs font-semibold text-amber-900">
                ข้อมูลการรับแจ้งโดยเจ้าหน้าที่ Call Center
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    ช่องทางที่ลูกค้าติดต่อ
                  </label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as ServiceChannel)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="call_center">Call Center (02-526-9999 / 089-605-8888)</option>
                    <option value="line_oa">LINE OA (@BigGasService)</option>
                    <option value="emergency_sos">สายด่วนฉุกเฉิน SOS</option>
                    <option value="web_app">Web App</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    ระดับความเร่งด่วน
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="normal">ปกติ</option>
                    <option value="high">ด่วนสูง</option>
                    <option value="emergency">ฉุกเฉิน SOS (SLA 15 นาที)</option>
                    <option value="low">สอบถามทั่วไป</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    มอบหมายช่าง/ทีมทันที
                  </label>
                  <select
                    value={assignedStaffId}
                    onChange={(e) => setAssignedStaffId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="">-- ยังไม่มอบหมาย (รอคิว) --</option>
                    {staffList.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name} ({st.specialty === 'field_epcms' ? 'ช่าง EPCms' : st.specialty === 'logistics_lpg_lng' ? 'ทีมจัดส่ง' : 'Call Center'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  ดึงข้อมูลจากลูกค้าสมาชิก (หรือกรอกใหม่ด้านล่างสำหรับผู้โทรทั่วไป)
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => handleSelectExistingCustomer(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">-- ลูกค้าใหม่ / ผู้โทรเข้าทั่วไป --</option>
                  {customerList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.companyName ? `(${c.companyName})` : ''} — {c.phone}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Dynamic Business-Line Specific Fields */}
          {businessLine === 'LPG' && activeService.category === 'order' && (
            <div className="rounded-xl bg-[#FFF9E0] border border-[#FFC811]/50 p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">ขนาดถัง LPG</label>
                <select
                  value={cylinderSize}
                  onChange={(e) =>
                    setCylinderSize(e.target.value as '4 กก.' | '15 กก.' | '48 กก.' | 'Bulk LPG')
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="4 กก.">ขนาดเล็ก 4 กก.</option>
                  <option value="15 กก.">ขนาดกลาง 15 กก.</option>
                  <option value="48 กก.">ขนาดใหญ่ 48 กก.</option>
                  <option value="Bulk LPG">Bulk LPG (อุตสาหกรรม)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">จำนวน (ถัง/เที่ยว)</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-numeric"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">วันที่ต้องการรับ</label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-numeric"
                />
              </div>
            </div>
          )}

          {businessLine === 'LNG' && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ปริมาณ LNG ที่ต้องการ (ตัน)
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={lngVolumeTons}
                  onChange={(e) => setLngVolumeTons(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-numeric"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ระดับถังคงเหลือปัจจุบัน (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={tankLevelPercent}
                  onChange={(e) => setTankLevelPercent(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-numeric"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">วันที่นัดจัดส่ง/สำรวจ</label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-numeric"
                />
              </div>
            </div>
          )}

          {businessLine === 'EPCms' && (
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">ประเภทงาน EPCms</label>
                <select
                  value={epcmsJobType}
                  onChange={(e) => setEpcmsJobType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs sm:text-sm"
                >
                  <option>Preventive Maintenance (PM)</option>
                  <option>Corrective Maintenance (CM)</option>
                  <option>ออกแบบและก่อสร้างสถานี/ท่อก๊าซ</option>
                  <option>ตรวจรับรองชั่งตวงวัด / ISO</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ชื่อสถานี / โรงงาน
                </label>
                <input
                  type="text"
                  value={stationOrPlantName}
                  onChange={(e) => setStationOrPlantName(e.target.value)}
                  placeholder="เช่น สถานี JN แก่งคอย / โรงงาน..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">วันที่นัดหมาย</label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-numeric"
                />
              </div>
            </div>
          )}

          {/* Title & Description */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              หัวข้อใบงาน (ปล่อยว่างเพื่อให้ระบบตั้งชื่อให้อัตโนมัติ)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`เช่น ${activeService.title}`}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              รายละเอียดเพิ่มเติม *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ระบุอาการ รายละเอียดอุปกรณ์ เวลาสะดวกเข้าหน้างาน หรือเงื่อนไขพิเศษ..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
            />
          </div>

          {/* Customer Contact & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">ชื่อผู้ติดต่อ *</label>
              <input
                required
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="ชื่อ-นามสกุล"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                เบอร์โทรติดต่อกลับ *
              </label>
              <input
                required
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="08x-xxx-xxxx"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              สถานที่จัดส่ง / สถานที่ปฏิบัติงานหน้างาน *
            </label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                required
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="ที่อยู่ นิคมอุตสาหกรรม หรือสถานีบริการ"
                className="w-full rounded-xl border border-slate-300 pl-9 pr-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
              />
            </div>
          </div>

          {!staffCallCenterMode && activeService.category !== 'emergency' && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="text-xs font-medium text-slate-700">ระดับความเร่งด่วน:</span>
              {(['normal', 'high'] as TicketPriority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition cursor-pointer ${
                    priority === p
                      ? 'border-[#1D3C85] bg-[#EBF0FA] text-[#1D3C85]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {p === 'normal' ? 'ปกติตาม SLA' : 'เร่งด่วน (High Priority)'}
                </button>
              ))}
            </div>
          )}

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold px-6 py-2.5 text-sm shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              {staffCallCenterMode ? 'บันทึกใบงานเข้าสู่ระบบกลาง' : 'ยืนยันส่งคำขอรับบริการ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
