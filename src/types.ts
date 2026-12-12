export type UserRole = 'guest' | 'customer' | 'staff' | 'admin';

export type CustomerSegment = 'B2C' | 'B2B';

export type StaffSpecialty = 'call_center' | 'field_epcms' | 'logistics_lpg_lng';

export type BusinessLine = 'LPG' | 'LNG' | 'EPCms' | 'NGV' | 'TPN';

export type ServiceChannel = 'web_app' | 'call_center' | 'emergency_sos' | 'line_oa';

export type TicketStatus =
  | 'new'
  | 'assigned'
  | 'en_route'
  | 'on_site'
  | 'completed'
  | 'cancelled';

export type TicketPriority = 'emergency' | 'high' | 'normal' | 'low';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: Exclude<UserRole, 'guest'>;
  segment?: CustomerSegment;
  companyName?: string;
  taxId?: string;
  address?: string;
  specialty?: StaffSpecialty;
  active: boolean;
  createdAt: string;
}

export interface ServiceCatalogItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  businessLine: BusinessLine;
  category: 'order' | 'maintenance' | 'emergency' | 'consult' | 'info';
  guestVisible: boolean;
  guestCanUse: boolean;
  slaMinutes: number;
  estimatedResponse: string;
  description: string;
}

export interface TicketMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  channel: ServiceChannel;
  text: string;
  timestamp: string;
}

export interface IsoChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  note?: string;
}

export interface TicketTimelineEvent {
  status: TicketStatus;
  label: string;
  actor: string;
  timestamp: string;
  note?: string;
}

export interface ServiceTicket {
  id: string;
  title: string;
  description: string;
  businessLine: BusinessLine;
  serviceId: string;
  channel: ServiceChannel;
  priority: TicketPriority;
  status: TicketStatus;
  slaMinutes: number;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerCompany?: string;
  customerSegment: CustomerSegment;
  location: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  metadata?: {
    cylinderSize?: '4 กก.' | '15 กก.' | '48 กก.' | 'Bulk LPG';
    quantity?: number;
    preferredDate?: string;
    lngVolumeTons?: number;
    tankLevelPercent?: number;
    stationOrPlantName?: string;
    epcmsJobType?: string;
    partsUsed?: string;
  };
  isoChecklist: IsoChecklistItem[];
  messages: TicketMessage[];
  timeline: TicketTimelineEvent[];
  csatRating?: number;
  csatComment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CallbackRequest {
  id: string;
  name: string;
  phone: string;
  businessLine: BusinessLine;
  preferredTime: string;
  note: string;
  status: 'pending' | 'contacted';
  handledBy?: string;
  createdAt: string;
}

export interface StationLocation {
  id: string;
  name: string;
  type: 'HQ' | 'BRANCH' | 'NGV_STATION' | 'TPN_DEPOT';
  province: string;
  address: string;
  phone: string;
  hours: string;
  services: string[];
  status: 'เปิดให้บริการ' | 'บำรุงรักษาบางหัวจ่าย';
  lat: number;
  lng: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
}

export interface SystemSettings {
  hqPhone: string;
  branchPhone: string;
  lpgHotline: string;
  emergencyPhone: string;
  email: string;
  lineOa: string;
  facebookPage: string;
  officeHours: string;
  announcementBanner: string;
  showAnnouncement: boolean;
}
