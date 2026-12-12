import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuditLogEntry,
  BusinessLine,
  CallbackRequest,
  CustomerSegment,
  ServiceCatalogItem,
  ServiceChannel,
  ServiceTicket,
  StaffSpecialty,
  SystemSettings,
  TicketPriority,
  TicketStatus,
  UserAccount,
  UserRole,
} from '../types';
import {
  DEFAULT_ISO_CHECKLIST,
  DEFAULT_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CALLBACKS,
  INITIAL_SERVICES,
  INITIAL_TICKETS,
  INITIAL_USERS,
  STATUS_META,
} from '../data/seedData';

const STORAGE_KEY = 'biggas_service_hub_v1';

interface PersistedState {
  users: UserAccount[];
  services: ServiceCatalogItem[];
  tickets: ServiceTicket[];
  callbacks: CallbackRequest[];
  auditLogs: AuditLogEntry[];
  settings: SystemSettings;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  text: string;
}

interface NewTicketInput {
  title: string;
  description: string;
  businessLine: BusinessLine;
  serviceId: string;
  channel: ServiceChannel;
  priority: TicketPriority;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerCompany?: string;
  customerSegment: CustomerSegment;
  location: string;
  assignedStaffId?: string;
  metadata?: ServiceTicket['metadata'];
}

interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  segment: CustomerSegment;
  companyName?: string;
  taxId?: string;
  address: string;
}

interface AppContextValue {
  // Auth & Session
  currentUser: UserAccount | null;
  isGuest: boolean;
  role: UserRole;
  showAuthModal: boolean;
  authInitialMode: 'login' | 'register';
  openAuth: (mode?: 'login' | 'register') => void;
  closeAuth: () => void;
  login: (identifier: string, password: string) => { ok: boolean; error?: string };
  registerCustomer: (data: RegisterInput) => { ok: boolean; error?: string };
  enterGuestMode: () => void;
  logout: () => void;
  switchDemoUser: (userId: string) => void;

  // Data
  users: UserAccount[];
  services: ServiceCatalogItem[];
  tickets: ServiceTicket[];
  callbacks: CallbackRequest[];
  auditLogs: AuditLogEntry[];
  settings: SystemSettings;

  // Ticket Operations
  createTicket: (input: NewTicketInput) => ServiceTicket;
  updateTicketStatus: (ticketId: string, status: TicketStatus, note?: string) => void;
  assignTicketStaff: (ticketId: string, staffId: string) => void;
  updateTicketPriority: (ticketId: string, priority: TicketPriority) => void;
  addTicketMessage: (ticketId: string, text: string, channel?: ServiceChannel) => void;
  toggleIsoChecklist: (ticketId: string, itemId: string) => void;
  updateTicketParts: (ticketId: string, partsUsed: string) => void;
  submitTicketCsat: (ticketId: string, rating: number, comment: string) => void;

  // Call Center Callbacks
  createCallback: (data: {
    name: string;
    phone: string;
    businessLine: BusinessLine;
    preferredTime: string;
    note: string;
  }) => CallbackRequest;
  markCallbackContacted: (callbackId: string) => void;

  // Admin Operations
  adminCreateUser: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: Exclude<UserRole, 'guest'>;
    segment?: CustomerSegment;
    specialty?: StaffSpecialty;
    companyName?: string;
    address?: string;
  }) => { ok: boolean; error?: string };
  adminToggleUserActive: (userId: string) => void;
  adminUpdateUserRole: (userId: string, newRole: Exclude<UserRole, 'guest'>) => void;
  adminUpdateServiceConfig: (
    serviceId: string,
    patch: Partial<Pick<ServiceCatalogItem, 'guestVisible' | 'guestCanUse' | 'slaMinutes'>>
  ) => void;
  adminUpdateSettings: (patch: Partial<SystemSettings>) => void;
  resetDemoData: () => void;

  // Toast
  toasts: ToastMessage[];
  pushToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function formatThaiNow(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const day = now.getDate();
  const months = [
    'ม.ค.',
    'ก.พ.',
    'มี.ค.',
    'เม.ย.',
    'พ.ค.',
    'มิ.ย.',
    'ก.ค.',
    'ส.ค.',
    'ก.ย.',
    'ต.ค.',
    'พ.ย.',
    'ธ.ค.',
  ];
  return `${day} ${months[now.getMonth()]} ${hh}:${mm}`;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.tickets)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed
  }
  return {
    users: INITIAL_USERS,
    services: INITIAL_SERVICES,
    tickets: INITIAL_TICKETS,
    callbacks: INITIAL_CALLBACKS,
    auditLogs: INITIAL_AUDIT_LOGS,
    settings: DEFAULT_SETTINGS,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(true);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const currentUser = currentUserId
    ? state.users.find((u) => u.id === currentUserId) ?? null
    : null;

  const role: UserRole = currentUser ? currentUser.role : 'guest';

  const pushToast = (text: string, type: ToastMessage['type'] = 'success') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const appendLog = (
    prev: PersistedState,
    actorName: string,
    actorRole: UserRole,
    action: string,
    target: string
  ): AuditLogEntry[] => {
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: formatThaiNow(),
      actorName,
      actorRole,
      action,
      target,
    };
    return [entry, ...prev.auditLogs].slice(0, 60);
  };

  const openAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthInitialMode(mode);
    setShowAuthModal(true);
  };

  const closeAuth = () => {
    if (currentUser || isGuest) {
      setShowAuthModal(false);
    }
  };

  const login = (identifier: string, password: string) => {
    const key = identifier.trim().toLowerCase();
    const user = state.users.find(
      (u) =>
        (u.email.toLowerCase() === key || u.phone.replace(/[-\s]/g, '') === key.replace(/[-\s]/g, '')) &&
        u.password === password
    );
    if (!user) {
      return { ok: false, error: 'อีเมล/เบอร์โทรศัพท์ หรือรหัสผ่านไม่ถูกต้อง' };
    }
    if (!user.active) {
      return { ok: false, error: 'บัญชีนี้ถูกระงับการใช้งานชั่วคราว กรุณาติดต่อผู้ดูแลระบบ' };
    }
    setCurrentUserId(user.id);
    setIsGuest(false);
    setShowAuthModal(false);
    setState((prev) => ({
      ...prev,
      auditLogs: appendLog(prev, user.name, user.role, 'เข้าสู่ระบบ', user.email),
    }));
    pushToast(`ยินดีต้อนรับคุณ${user.name}`, 'success');
    return { ok: true };
  };

  const registerCustomer = (data: RegisterInput) => {
    const emailNorm = data.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'อีเมลนี้ถูกลงทะเบียนในระบบแล้ว กรุณาเข้าสู่ระบบ' };
    }
    const newUser: UserAccount = {
      id: `usr-cust-${Date.now()}`,
      name: data.name.trim(),
      email: emailNorm,
      phone: data.phone.trim(),
      password: data.password,
      role: 'customer',
      segment: data.segment,
      companyName: data.companyName?.trim() || undefined,
      taxId: data.taxId?.trim() || undefined,
      address: data.address.trim(),
      active: true,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      auditLogs: appendLog(
        prev,
        newUser.name,
        'customer',
        `สมัครสมาชิกใหม่ (${newUser.segment})`,
        newUser.email
      ),
    }));
    setCurrentUserId(newUser.id);
    setIsGuest(false);
    setShowAuthModal(false);
    pushToast('สมัครสมาชิก BIGGAS Service Hub สำเร็จ! พร้อมใช้งานทุกบริการ', 'success');
    return { ok: true };
  };

  const enterGuestMode = () => {
    setCurrentUserId(null);
    setIsGuest(true);
    setShowAuthModal(false);
    pushToast('เข้าใช้งานโหมดผู้เยี่ยมชม (Guest) — แสดงเฉพาะบริการที่เปิดให้บุคคลทั่วไป', 'info');
  };

  const logout = () => {
    if (currentUser) {
      setState((prev) => ({
        ...prev,
        auditLogs: appendLog(prev, currentUser.name, currentUser.role, 'ออกจากระบบ', currentUser.email),
      }));
    }
    setCurrentUserId(null);
    setIsGuest(false);
    setShowAuthModal(true);
    setAuthInitialMode('login');
    pushToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
  };

  const switchDemoUser = (userId: string) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    setCurrentUserId(target.id);
    setIsGuest(false);
    setShowAuthModal(false);
    pushToast(`สลับบัญชีทดสอบเป็น ${target.name} (${target.role.toUpperCase()})`, 'info');
  };

  const createTicket = (input: NewTicketInput): ServiceTicket => {
    const seq = 1043 + state.tickets.length;
    const id = `BG-2026-${seq}`;
    const service = state.services.find((s) => s.id === input.serviceId);
    const assignedStaff = input.assignedStaffId
      ? state.users.find((u) => u.id === input.assignedStaffId)
      : undefined;
    const nowLabel = formatThaiNow();
    const actorName = currentUser ? currentUser.name : `${input.customerName} (Guest)`;
    const status: TicketStatus = assignedStaff ? 'assigned' : 'new';

    const newTicket: ServiceTicket = {
      id,
      title: input.title,
      description: input.description,
      businessLine: input.businessLine,
      serviceId: input.serviceId,
      channel: input.channel,
      priority: input.priority,
      status,
      slaMinutes: input.priority === 'emergency' ? 15 : service?.slaMinutes ?? 240,
      customerId: input.customerId,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerCompany: input.customerCompany,
      customerSegment: input.customerSegment,
      location: input.location,
      assignedStaffId: assignedStaff?.id,
      assignedStaffName: assignedStaff?.name,
      metadata: input.metadata,
      isoChecklist: DEFAULT_ISO_CHECKLIST.map((item) => ({ ...item })),
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderId: currentUser?.id ?? 'guest',
          senderName: actorName,
          senderRole: role,
          channel: input.channel,
          text: input.description,
          timestamp: nowLabel,
        },
      ],
      timeline: [
        {
          status: 'new',
          label:
            input.channel === 'emergency_sos'
              ? 'แจ้งเหตุฉุกเฉิน SOS 24 ชม.'
              : input.channel === 'call_center'
              ? 'บันทึกเคสจากสายโทรศัพท์ Call Center'
              : 'เปิดใบงานผ่าน Web App',
          actor: actorName,
          timestamp: nowLabel,
        },
        ...(assignedStaff
          ? [
              {
                status: 'assigned' as TicketStatus,
                label: `มอบหมายทีม ${assignedStaff.name}`,
                actor: actorName,
                timestamp: nowLabel,
              },
            ]
          : []),
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
      auditLogs: appendLog(
        prev,
        actorName,
        role,
        `สร้างใบงานใหม่ (${newTicket.businessLine} / ${newTicket.priority})`,
        newTicket.id
      ),
    }));

    pushToast(`เปิดใบงาน ${id} เรียบร้อยแล้ว`, input.priority === 'emergency' ? 'warning' : 'success');
    return newTicket;
  };

  const updateTicketStatus = (ticketId: string, status: TicketStatus, note?: string) => {
    const actorName = currentUser?.name ?? 'เจ้าหน้าที่ระบบ';
    const nowLabel = formatThaiNow();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status,
          updatedAt: new Date().toISOString(),
          timeline: [
            ...t.timeline,
            {
              status,
              label: STATUS_META[status]?.label ?? status,
              actor: actorName,
              timestamp: nowLabel,
              note,
            },
          ],
          messages: note
            ? [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderId: currentUser?.id ?? 'system',
                  senderName: `${actorName} (${role === 'admin' ? 'Admin' : 'เจ้าหน้าที่'})`,
                  senderRole: role,
                  channel: 'web_app',
                  text: `[อัปเดตสถานะ: ${STATUS_META[status]?.label}] ${note}`,
                  timestamp: nowLabel,
                },
              ]
            : t.messages,
        };
      }),
      auditLogs: appendLog(
        prev,
        actorName,
        role,
        `เปลี่ยนสถานะเป็น "${STATUS_META[status]?.label}"`,
        ticketId
      ),
    }));
    pushToast(`อัปเดตสถานะใบงาน ${ticketId} เป็น "${STATUS_META[status]?.label}"`, 'success');
  };

  const assignTicketStaff = (ticketId: string, staffId: string) => {
    const staff = state.users.find((u) => u.id === staffId);
    if (!staff) return;
    const actorName = currentUser?.name ?? 'ผู้ดูแลระบบ';
    const nowLabel = formatThaiNow();

    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        const nextStatus: TicketStatus = t.status === 'new' ? 'assigned' : t.status;
        return {
          ...t,
          status: nextStatus,
          assignedStaffId: staff.id,
          assignedStaffName: staff.name,
          updatedAt: new Date().toISOString(),
          timeline: [
            ...t.timeline,
            {
              status: nextStatus,
              label: `มอบหมายผู้รับผิดชอบ: ${staff.name}`,
              actor: actorName,
              timestamp: nowLabel,
            },
          ],
        };
      }),
      auditLogs: appendLog(prev, actorName, role, `มอบหมายงานให้ ${staff.name}`, ticketId),
    }));
    pushToast(`มอบหมายใบงาน ${ticketId} ให้คุณ${staff.name} แล้ว`, 'success');
  };

  const updateTicketPriority = (ticketId: string, priority: TicketPriority) => {
    const actorName = currentUser?.name ?? 'ผู้ดูแลระบบ';
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              priority,
              slaMinutes: priority === 'emergency' ? 15 : t.slaMinutes,
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
      auditLogs: appendLog(prev, actorName, role, `ปรับความเร่งด่วนเป็น ${priority}`, ticketId),
    }));
    pushToast(`อัปเดตระดับความเร่งด่วนของ ${ticketId} เรียบร้อย`, 'info');
  };

  const addTicketMessage = (ticketId: string, text: string, channel: ServiceChannel = 'web_app') => {
    if (!text.trim()) return;
    const actorName = currentUser ? currentUser.name : 'ลูกค้า (Guest)';
    const nowLabel = formatThaiNow();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: new Date().toISOString(),
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderId: currentUser?.id ?? 'guest',
                  senderName: actorName,
                  senderRole: role,
                  channel,
                  text: text.trim(),
                  timestamp: nowLabel,
                },
              ],
            }
          : t
      ),
    }));
  };

  const toggleIsoChecklist = (ticketId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              isoChecklist: t.isoChecklist.map((c) =>
                c.id === itemId ? { ...c, checked: !c.checked } : c
              ),
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    }));
  };

  const updateTicketParts = (ticketId: string, partsUsed: string) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              metadata: { ...t.metadata, partsUsed },
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    }));
    pushToast('บันทึกอะไหล่และหมายเหตุหน้างานแล้ว', 'success');
  };

  const submitTicketCsat = (ticketId: string, rating: number, comment: string) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, csatRating: rating, csatComment: comment.trim() } : t
      ),
      auditLogs: appendLog(
        prev,
        currentUser?.name ?? 'ลูกค้า',
        role,
        `ประเมินความพึงพอใจ CSAT ${rating}/5 ดาว`,
        ticketId
      ),
    }));
    pushToast('ขอบคุณสำหรับคะแนนประเมินความพึงพอใจ!', 'success');
  };

  const createCallback = (data: {
    name: string;
    phone: string;
    businessLine: BusinessLine;
    preferredTime: string;
    note: string;
  }): CallbackRequest => {
    const cb: CallbackRequest = {
      id: `CB-2026-${82 + state.callbacks.length}`,
      ...data,
      status: 'pending',
      createdAt: formatThaiNow(),
    };
    setState((prev) => ({
      ...prev,
      callbacks: [cb, ...prev.callbacks],
      auditLogs: appendLog(prev, data.name, role, `ส่งคำขอให้ Call Center โทรกลับ (${data.businessLine})`, cb.id),
    }));
    pushToast(`ส่งคำขอโทรกลับ (${cb.id}) เรียบร้อย เจ้าหน้าที่จะติดต่อกลับตามเวลาที่ระบุ`, 'success');
    return cb;
  };

  const markCallbackContacted = (callbackId: string) => {
    const actorName = currentUser?.name ?? 'เจ้าหน้าที่ Call Center';
    setState((prev) => ({
      ...prev,
      callbacks: prev.callbacks.map((c) =>
        c.id === callbackId ? { ...c, status: 'contacted', handledBy: actorName } : c
      ),
      auditLogs: appendLog(prev, actorName, role, 'ยืนยันโทรติดต่อกลับลูกค้าแล้ว', callbackId),
    }));
    pushToast(`อัปเดตสถานะโทรกลับ ${callbackId} เรียบร้อย`, 'success');
  };

  const adminCreateUser: AppContextValue['adminCreateUser'] = (data) => {
    const emailNorm = data.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'อีเมลนี้มีอยู่ในระบบแล้ว' };
    }
    const newUser: UserAccount = {
      id: `usr-${data.role}-${Date.now()}`,
      name: data.name.trim(),
      email: emailNorm,
      phone: data.phone.trim(),
      password: data.password,
      role: data.role,
      segment: data.role === 'customer' ? data.segment ?? 'B2C' : undefined,
      specialty: data.role === 'staff' ? data.specialty ?? 'call_center' : undefined,
      companyName: data.companyName?.trim(),
      address: data.address?.trim(),
      active: true,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      auditLogs: appendLog(
        prev,
        currentUser?.name ?? 'Admin',
        'admin',
        `สร้างบัญชีผู้ใช้ใหม่ (${data.role})`,
        newUser.email
      ),
    }));
    pushToast(`เพิ่มบัญชี ${newUser.name} (${newUser.role}) สำเร็จ`, 'success');
    return { ok: true };
  };

  const adminToggleUserActive = (userId: string) => {
    if (userId === currentUser?.id) {
      pushToast('ไม่สามารถระงับบัญชี Admin ที่กำลังใช้งานอยู่ได้', 'error');
      return;
    }
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
      auditLogs: appendLog(
        prev,
        currentUser?.name ?? 'Admin',
        'admin',
        target.active ? 'ระงับสิทธิ์ผู้ใช้' : 'เปิดใช้งานบัญชีผู้ใช้',
        target.email
      ),
    }));
    pushToast(`${target.active ? 'ระงับ' : 'เปิดใช้งาน'}บัญชี ${target.name} แล้ว`, 'info');
  };

  const adminUpdateUserRole = (userId: string, newRole: Exclude<UserRole, 'guest'>) => {
    if (userId === currentUser?.id) {
      pushToast('ไม่สามารถเปลี่ยนสิทธิ์บัญชีตัวเองได้', 'error');
      return;
    }
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId
          ? {
              ...u,
              role: newRole,
              specialty: newRole === 'staff' ? u.specialty ?? 'call_center' : undefined,
              segment: newRole === 'customer' ? u.segment ?? 'B2C' : undefined,
            }
          : u
      ),
      auditLogs: appendLog(
        prev,
        currentUser?.name ?? 'Admin',
        'admin',
        `เปลี่ยนบทบาทเป็น ${newRole}`,
        target.email
      ),
    }));
    pushToast(`ปรับบทบาทคุณ${target.name} เป็น ${newRole} แล้ว`, 'success');
  };

  const adminUpdateServiceConfig: AppContextValue['adminUpdateServiceConfig'] = (serviceId, patch) => {
    const target = state.services.find((s) => s.id === serviceId);
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === serviceId ? { ...s, ...patch } : s)),
      auditLogs: appendLog(
        prev,
        currentUser?.name ?? 'Admin',
        'admin',
        'อัปเดตสิทธิ์ Guest / SLA บริการ',
        target?.code ?? serviceId
      ),
    }));
    pushToast(`อัปเดตการตั้งค่าบริการ ${target?.code ?? ''} เรียบร้อย`, 'success');
  };

  const adminUpdateSettings = (patch: Partial<SystemSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      auditLogs: appendLog(
        prev,
        currentUser?.name ?? 'Admin',
        'admin',
        'อัปเดตการตั้งค่าระบบและ Call Center',
        'System Settings'
      ),
    }));
    pushToast('บันทึกการตั้งค่าระบบเรียบร้อยแล้ว', 'success');
  };

  const resetDemoData = () => {
    const fresh: PersistedState = {
      users: INITIAL_USERS,
      services: INITIAL_SERVICES,
      tickets: INITIAL_TICKETS,
      callbacks: INITIAL_CALLBACKS,
      auditLogs: INITIAL_AUDIT_LOGS,
      settings: DEFAULT_SETTINGS,
    };
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    pushToast('รีเซ็ตข้อมูลทดสอบกลับเป็นค่าเริ่มต้นเรียบร้อย', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isGuest,
        role,
        showAuthModal,
        authInitialMode,
        openAuth,
        closeAuth,
        login,
        registerCustomer,
        enterGuestMode,
        logout,
        switchDemoUser,
        users: state.users,
        services: state.services,
        tickets: state.tickets,
        callbacks: state.callbacks,
        auditLogs: state.auditLogs,
        settings: state.settings,
        createTicket,
        updateTicketStatus,
        assignTicketStaff,
        updateTicketPriority,
        addTicketMessage,
        toggleIsoChecklist,
        updateTicketParts,
        submitTicketCsat,
        createCallback,
        markCallbackContacted,
        adminCreateUser,
        adminToggleUserActive,
        adminUpdateUserRole,
        adminUpdateServiceConfig,
        adminUpdateSettings,
        resetDemoData,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
