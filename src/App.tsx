import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Calculator,
  ClipboardList,
  Compass,
  Flame,
  Headphones,
  Home,
  PhoneForwarded,
  Settings,
  User,
  Users,
  Workflow,
  Wrench,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell, NavItem } from './components/AppShell';
import { AuthView } from './components/AuthView';
import { GuestPortal } from './components/GuestPortal';
import { CustomerPortal } from './components/CustomerPortal';
import { StaffPortal } from './components/StaffPortal';
import { AdminPortal } from './components/AdminPortal';
import { EmergencyModal } from './components/EmergencyModal';
import { CallbackModal } from './components/CallbackModal';
import { CreateServiceModal } from './components/CreateServiceModal';
import { TicketDetailModal } from './components/TicketDetailModal';
import { ServiceCatalogItem } from './types';

const MainApp: React.FC = () => {
  const { currentUser, isGuest, role, showAuthModal, tickets, callbacks } = useApp();

  const [activeTab, setActiveTab] = useState<string>('home');
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [createModalState, setCreateModalState] = useState<{
    open: boolean;
    service: ServiceCatalogItem | null;
    note?: string;
    staffMode?: boolean;
  }>({ open: false, service: null });
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  // Reset sensible default tab whenever role / user switches
  useEffect(() => {
    if (role === 'admin') {
      setActiveTab('overview');
    } else if (role === 'staff') {
      setActiveTab(currentUser?.specialty === 'call_center' ? 'queue' : 'field');
    } else if (role === 'customer') {
      setActiveTab('dashboard');
    } else {
      setActiveTab('home');
    }
  }, [role, currentUser?.id, currentUser?.specialty, isGuest]);

  const openEmergencyCount = tickets.filter(
    (t) => t.priority === 'emergency' && t.status !== 'completed' && t.status !== 'cancelled'
  ).length;
  const pendingCallbacksCount = callbacks.filter((c) => c.status === 'pending').length;
  const myAssignedCount = currentUser
    ? tickets.filter(
        (t) =>
          t.assignedStaffId === currentUser.id &&
          t.status !== 'completed' &&
          t.status !== 'cancelled'
      ).length
    : 0;
  const myActiveCustomerCount = currentUser
    ? tickets.filter(
        (t) =>
          (t.customerId === currentUser.id || t.customerPhone === currentUser.phone) &&
          t.status !== 'completed' &&
          t.status !== 'cancelled'
      ).length
    : 0;

  // Build role-specific navigation (renders in Desktop Sidebar, Tablet Drawer, and Mobile Bottom Bar)
  const navItems: NavItem[] =
    role === 'admin'
      ? [
          { id: 'overview', label: 'ภาพรวมระบบ & SLA', shortLabel: 'ภาพรวม', icon: BarChart3 },
          {
            id: 'tickets',
            label: 'ใบงานทั้งหมด',
            shortLabel: 'ใบงาน',
            icon: ClipboardList,
            badge: openEmergencyCount,
          },
          { id: 'users', label: 'ผู้ใช้งาน & สิทธิ์', shortLabel: 'ผู้ใช้', icon: Users },
          {
            id: 'settings',
            label: 'ตั้งค่าบริการ & Guest',
            shortLabel: 'ตั้งค่า',
            icon: Settings,
          },
        ]
      : role === 'staff'
      ? [
          {
            id: 'queue',
            label: 'คิว Call Center',
            shortLabel: 'คิวงาน',
            icon: Headphones,
            badge: openEmergencyCount,
          },
          {
            id: 'field',
            label: 'งานภาคสนามของฉัน',
            shortLabel: 'หน้างาน',
            icon: Wrench,
            badge: myAssignedCount,
          },
          {
            id: 'callbacks',
            label: 'คิวโทรกลับลูกค้า',
            shortLabel: 'โทรกลับ',
            icon: PhoneForwarded,
            badge: pendingCallbacksCount,
          },
        ]
      : role === 'customer'
      ? [
          { id: 'dashboard', label: 'หน้าหลักลูกค้า', shortLabel: 'หน้าหลัก', icon: Home },
          { id: 'services', label: 'สั่งก๊าซ / ขอรับบริการ', shortLabel: 'บริการ', icon: Flame },
          {
            id: 'tickets',
            label: 'ติดตามใบงาน',
            shortLabel: 'ใบงาน',
            icon: ClipboardList,
            badge: myActiveCustomerCount,
          },
          { id: 'tools', label: 'คำนวณพลังงาน & สถานี', shortLabel: 'คำนวณ', icon: Calculator },
          { id: 'profile', label: 'โปรไฟล์ของฉัน', shortLabel: 'โปรไฟล์', icon: User },
        ]
      : [
          { id: 'home', label: 'บริการสำหรับ Guest', shortLabel: 'หน้าแรก', icon: Home },
          { id: 'calculator', label: 'คำนวณ LNG / LPG', shortLabel: 'คำนวณ', icon: Calculator },
          { id: 'stations', label: 'สถานี NGV & สาขา', shortLabel: 'สถานี', icon: Compass },
          { id: 'process', label: '5 ธุรกิจ & ISO Flow', shortLabel: 'ขั้นตอน', icon: Workflow },
        ];

  if (showAuthModal || (!currentUser && !isGuest)) {
    return (
      <>
        <AuthView onOpenEmergency={() => setEmergencyOpen(true)} />
        <EmergencyModal
          open={emergencyOpen}
          onClose={() => setEmergencyOpen(false)}
          onCreated={(id) => {
            if (currentUser || isGuest) setSelectedTicketId(id);
          }}
        />
      </>
    );
  }

  return (
    <>
      <AppShell
        navItems={navItems}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenEmergency={() => setEmergencyOpen(true)}
        onOpenCallback={() => setCallbackOpen(true)}
      >
        {role === 'admin' ? (
          <AdminPortal
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onOpenTicket={(id) => setSelectedTicketId(id)}
            onOpenCallCenterLog={() =>
              setCreateModalState({ open: true, service: null, staffMode: true })
            }
          />
        ) : role === 'staff' ? (
          <StaffPortal
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onOpenCallCenterLog={() =>
              setCreateModalState({ open: true, service: null, staffMode: true })
            }
            onOpenTicket={(id) => setSelectedTicketId(id)}
          />
        ) : role === 'customer' ? (
          <CustomerPortal
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onOpenEmergency={() => setEmergencyOpen(true)}
            onOpenCallback={() => setCallbackOpen(true)}
            onOpenCreateService={(service, note) =>
              setCreateModalState({ open: true, service, note, staffMode: false })
            }
            onOpenTicket={(id) => setSelectedTicketId(id)}
          />
        ) : (
          <GuestPortal
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onOpenEmergency={() => setEmergencyOpen(true)}
            onOpenCallback={() => setCallbackOpen(true)}
            onOpenCreateService={(service, note) =>
              setCreateModalState({ open: true, service, note, staffMode: false })
            }
            onOpenTicket={(id) => setSelectedTicketId(id)}
          />
        )}
      </AppShell>

      {/* Shared Modals across all roles */}
      <EmergencyModal
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
        onCreated={(id) => setSelectedTicketId(id)}
      />

      <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />

      <CreateServiceModal
        open={createModalState.open}
        onClose={() => setCreateModalState({ open: false, service: null })}
        initialService={createModalState.service}
        initialNote={createModalState.note}
        staffCallCenterMode={createModalState.staffMode}
        onCreated={(id) => setSelectedTicketId(id)}
      />

      <TicketDetailModal
        ticketId={selectedTicketId}
        onClose={() => setSelectedTicketId(null)}
      />
    </>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

export default App;
