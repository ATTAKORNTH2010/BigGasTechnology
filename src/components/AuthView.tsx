import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Home,
  Lock,
  Phone,
  ShieldCheck,
  User,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CustomerSegment } from '../types';
import { BrandLogo } from './BrandLogo';

interface AuthViewProps {
  onOpenEmergency: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onOpenEmergency }) => {
  const {
    authInitialMode,
    currentUser,
    isGuest,
    closeAuth,
    login,
    registerCustomer,
    enterGuestMode,
    switchDemoUser,
    users,
    settings,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>(authInitialMode);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  // Registration state
  const [segment, setSegment] = useState<CustomerSegment>('B2C');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regTaxId, setRegTaxId] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [pdpaAccepted, setPdpaAccepted] = useState(true);

  useEffect(() => {
    setMode(authInitialMode);
    setError('');
  }, [authInitialMode]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('กรุณากรอกอีเมลหรือเบอร์โทรศัพท์ และรหัสผ่าน');
      return;
    }
    const res = login(identifier, password);
    if (!res.ok) setError(res.error ?? 'เข้าสู่ระบบไม่สำเร็จ');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || regPassword.length < 6) {
      setError('กรุณากรอกข้อมูลให้ครบถ้วน และตั้งรหัสผ่านอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (segment === 'B2B' && !regCompany.trim()) {
      setError('สำหรับลูกค้านิติบุคคล กรุณาระบุชื่อบริษัทหรือโรงงาน');
      return;
    }
    if (!pdpaAccepted) {
      setError('กรุณายอมรับนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)');
      return;
    }
    const res = registerCustomer({
      name: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
      segment,
      companyName: regCompany,
      taxId: regTaxId,
      address: regAddress || 'กรุงเทพมหานครและปริมณฑล',
    });
    if (!res.ok) setError(res.error ?? 'สมัครสมาชิกไม่สำเร็จ');
  };

  const demoAccounts = [
    {
      id: 'usr-admin-1',
      label: 'Admin ผู้ดูแลระบบ',
      cred: 'admin@biggas.co.th / admin1234',
      desc: 'จัดการผู้ใช้, SLA, สิทธิ์โหมด Guest & Dashboard',
      badge: 'ADMIN',
      color: 'border-amber-300 bg-amber-50/70 hover:bg-amber-50',
      icon: ShieldCheck,
      iconColor: 'text-amber-700',
    },
    {
      id: 'usr-cust-b2b',
      label: 'ลูกค้าองค์กร / โรงงาน (B2B)',
      cred: 'factory@siamfood.co.th / 123456',
      desc: 'สั่ง LNG, นัด PM/ซ่อม EPCms, ติดตามใบงาน',
      badge: 'B2B',
      color: 'border-emerald-200 bg-emerald-50/60 hover:bg-emerald-50',
      icon: Building2,
      iconColor: 'text-[#006D28]',
    },
    {
      id: 'usr-cust-b2c',
      label: 'ลูกค้าทั่วไป / ร้านอาหาร (B2C)',
      cred: 'somchai@gmail.com / 123456',
      desc: 'สั่ง LPG 4/15/48 กก., แชท Call Center, แจ้ง SOS',
      badge: 'B2C',
      color: 'border-blue-200 bg-blue-50/60 hover:bg-blue-50',
      icon: Home,
      iconColor: 'text-[#1D3C85]',
    },
    {
      id: 'usr-staff-cc',
      label: 'พนักงาน Call Center',
      cred: 'callcenter@biggas.co.th / 123456',
      desc: 'รับเรื่องสายเข้า + Web, จ่ายงานช่าง, คิวโทรกลับ',
      badge: 'CALL CENTER',
      color: 'border-indigo-200 bg-indigo-50/60 hover:bg-indigo-50',
      icon: Headphones,
      iconColor: 'text-indigo-700',
    },
    {
      id: 'usr-staff-tech',
      label: 'ช่างเทคนิคภาคสนาม (EPCms)',
      cred: 'tech@biggas.co.th / 123456',
      desc: 'รับงานมือถือ, เช็คอินหน้างาน, ISO Checklist',
      badge: 'FIELD STAFF',
      color: 'border-slate-300 bg-slate-50 hover:bg-slate-100',
      icon: Wrench,
      iconColor: 'text-slate-700',
    },
  ].filter((d) => users.some((u) => u.id === d.id && u.active));

  const canClose = Boolean(currentUser || isGuest);

  return (
    <div className="min-h-screen w-full bg-[#16191D] flex flex-col lg:flex-row">
      {/* Left Brand Story Panel (Desktop & Tablet Top) */}
      <div className="relative lg:w-[46%] xl:w-[44%] bg-gradient-to-br from-[#13295C] via-[#16191D] to-[#003D17] text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #FFC811 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #006D28 0%, transparent 70%)' }}
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-3">
            <div className="rounded-xl bg-white px-3.5 py-2 shadow-md">
              <BrandLogo variant="light" compact />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-[#FFC811]">
              <ShieldCheck className="h-3.5 w-3.5" />
              ISO 9001:2015
            </span>
          </div>

          <div className="mt-8 lg:mt-12">
            <p className="text-xs sm:text-sm uppercase tracking-widest text-[#FFC811] font-medium">
              BIGGAS Omnichannel Service Hub
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-semibold leading-snug text-white">
              ผู้นำด้านธุรกิจพลังงาน
              <span className="block text-[#FFC811]">ที่ครบวงจรและใส่ใจทุกบริการ</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
              ช่องทางบริการลูกค้าออนไลน์ควบคู่ Call Center และระบบปฏิบัติการช่างภาคสนาม ครอบคลุมทั้ง
              LPG, LNG, EPCms, สถานี NGV และท่อขนส่งน้ำมัน TPN
            </p>
          </div>

          {/* 5 Business Pillars */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5 text-xs">
            {[
              { tag: 'LPG', text: 'ก๊าซหุงต้ม 4/15/48 กก. & Bulk' },
              { tag: 'LNG', text: 'พลังงานสะอาดอุตสาหกรรม -160°C' },
              { tag: 'EPCms', text: 'ออกแบบ ก่อสร้าง & ซ่อมบำรุง PM/CM' },
              { tag: 'NGV / TPN', text: 'สถานี JN & ท่อขนส่งน้ำมันอีสาน' },
            ].map((item) => (
              <div
                key={item.tag}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur-sm"
              >
                <span className="font-numeric font-bold text-[#FFC811]">{item.tag}</span>
                <p className="mt-0.5 text-slate-200 leading-snug">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Emergency + Call Center Quick Strip */}
        <div className="relative z-10 mt-8 pt-6 border-t border-white/15 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center justify-between gap-4">
          <div className="text-xs sm:text-sm space-y-1">
            <div className="flex items-center gap-2 text-slate-200">
              <Phone className="h-4 w-4 text-[#FFC811]" />
              <span>
                Call Center: <strong className="font-numeric text-white">{settings.hqPhone}</strong>{' '}
                | LPG: <strong className="font-numeric text-[#FFC811]">{settings.lpgHotline}</strong>
              </span>
            </div>
            <p className="text-[11px] text-slate-400">{settings.officeHours}</p>
          </div>
          <button
            type="button"
            onClick={onOpenEmergency}
            className="sos-pulse inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2.5 text-xs sm:text-sm font-medium text-white transition cursor-pointer shrink-0"
          >
            <AlertTriangle className="h-4 w-4" />
            แจ้งเหตุฉุกเฉินแก๊สรั่ว 24 ชม.
          </button>
        </div>
      </div>

      {/* Right Interactive Auth Panel */}
      <div className="flex-1 bg-[#F5F7F9] p-5 sm:p-8 lg:p-10 xl:p-12 flex items-center justify-center overflow-y-auto">
        <div className="w-full max-w-xl">
          <div className="rounded-2xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 relative">
            {canClose && (
              <button
                type="button"
                onClick={closeAuth}
                aria-label="ปิดหน้าต่างเข้าสู่ระบบ"
                className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            )}

            {/* Mode Switch Tabs */}
            <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#16191D] shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                เข้าสู่ระบบ
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-[#16191D] shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                สมัครสมาชิกใหม่ (ลูกค้า)
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    อีเมล หรือ เบอร์โทรศัพท์
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="เช่น somchai@gmail.com หรือ admin@biggas.co.th"
                      className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#FFC811] focus:outline-none focus:ring-2 focus:ring-[#FFC811]/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">รหัสผ่าน</label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="กรอกรหัสผ่าน"
                      className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-11 py-2.5 text-sm focus:border-[#FFC811] focus:outline-none focus:ring-2 focus:ring-[#FFC811]/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#FFC811] hover:bg-[#E5B000] text-[#16191D] font-semibold py-3 text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  เข้าสู่ระบบ BIGGAS Service Hub
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                {/* Segment Toggle */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    ประเภทลูกค้า
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSegment('B2C')}
                      className={`flex items-center gap-2 rounded-xl border p-3 text-left transition cursor-pointer ${
                        segment === 'B2C'
                          ? 'border-[#006D28] bg-emerald-50/70 text-[#006D28]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Home className="h-4 w-4 shrink-0" />
                      <div>
                        <div className="text-xs font-semibold">บุคคล / ร้านอาหาร (B2C)</div>
                        <div className="text-[11px] opacity-80">LPG 4 / 15 / 48 กก.</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSegment('B2B')}
                      className={`flex items-center gap-2 rounded-xl border p-3 text-left transition cursor-pointer ${
                        segment === 'B2B'
                          ? 'border-[#1D3C85] bg-blue-50/70 text-[#1D3C85]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Building2 className="h-4 w-4 shrink-0" />
                      <div>
                        <div className="text-xs font-semibold">นิติบุคคล / โรงงาน (B2B)</div>
                        <div className="text-[11px] opacity-80">LNG / EPCms / Bulk</div>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      ชื่อ-นามสกุล ผู้ติดต่อ *
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="เช่น กานดา พลังงาน"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      เบอร์โทรศัพท์ *
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="08x-xxx-xxxx"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
                    />
                  </div>
                </div>

                {segment === 'B2B' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        ชื่อบริษัท / โรงงาน / สถานี *
                      </label>
                      <input
                        type="text"
                        value={regCompany}
                        onChange={(e) => setRegCompany(e.target.value)}
                        placeholder="เช่น บจก. ไทยอินดัสทรี"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        เลขประจำตัวผู้เสียภาษี (ถ้ามี)
                      </label>
                      <input
                        type="text"
                        value={regTaxId}
                        onChange={(e) => setRegTaxId(e.target.value)}
                        placeholder="13 หลัก"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">อีเมล *</label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@company.co.th"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      รหัสผ่าน (6 ตัวอักษรขึ้นไป) *
                    </label>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ที่อยู่จัดส่ง / สถานที่ติดตั้งระบบ
                  </label>
                  <input
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="เลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FFC811] focus:outline-none"
                  />
                </div>

                <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={pdpaAccepted}
                    onChange={(e) => setPdpaAccepted(e.target.checked)}
                    className="mt-0.5 rounded accent-[#006D28]"
                  />
                  <span>
                    ยินยอมให้ บจก. บิ๊กแก๊ส เทคโนโลยี จัดเก็บข้อมูลเพื่อให้บริการลูกค้าและประสานงาน
                    Call Center ตามนโยบาย PDPA
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#006D28] hover:bg-[#00521E] text-white font-semibold py-3 text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  ลงทะเบียนและเริ่มใช้งานทันที
                </button>
              </form>
            )}

            {/* Guest Access CTA */}
            <div className="mt-5 pt-5 border-t border-slate-200">
              <button
                type="button"
                onClick={enterGuestMode}
                className="w-full rounded-xl border-2 border-dashed border-[#1D3C85]/35 bg-[#EBF0FA]/60 hover:bg-[#EBF0FA] text-[#1D3C85] py-3 px-4 text-sm font-medium transition flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 shrink-0" />
                  เข้าใช้งานแบบผู้เยี่ยมชม (Guest Mode)
                </span>
                <span className="text-[11px] bg-white px-2.5 py-0.5 rounded-full text-slate-600 border border-slate-200">
                  เห็นบางบริการ
                </span>
              </button>
              <p className="mt-1.5 text-[11px] text-slate-500 text-center">
                ผู้เยี่ยมชมสามารถแจ้งเหตุฉุกเฉิน 24 ชม., ขอโทรกลับ, เช็คสถานะใบงาน, คำนวณความคุ้มค่า LNG
                และดูสถานี NGV ได้โดยไม่ต้องสมัครสมาชิก
              </p>
            </div>
          </div>

          {/* Quick Demo Accounts Panel for Prototype Testing */}
          <div className="mt-4 rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-xs sm:text-sm font-semibold text-slate-800">
                  ทางลัดทดลองใช้งานตามบทบาท (Prototype Demo Accounts)
                </h2>
                <p className="text-[11px] text-slate-500">
                  คลิกเพื่อเข้าสู่ระบบทันที หรือนำอีเมล/รหัสผ่านไปกรอกด้านบน
                </p>
              </div>
              <span className="rounded-full bg-[#16191D] text-[#FFC811] px-2.5 py-0.5 text-[10px] font-medium shrink-0">
                1-Click Test
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {demoAccounts.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => switchDemoUser(acc.id)}
                    className={`rounded-xl border p-2.5 text-left transition flex items-start gap-2.5 cursor-pointer ${acc.color}`}
                  >
                    <div className="rounded-lg bg-white p-1.5 shadow-xs shrink-0 mt-0.5">
                      <Icon className={`h-4 w-4 ${acc.iconColor}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-slate-800 truncate">
                          {acc.label}
                        </span>
                        <span className="font-numeric text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/90 text-slate-700 border border-slate-200 shrink-0">
                          {acc.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-600 mt-0.5 line-clamp-1">{acc.desc}</p>
                      <p className="font-numeric text-[10px] text-slate-500 mt-0.5 truncate">
                        {acc.cred}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
