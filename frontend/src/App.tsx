import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink, useLocation, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationBell from './components/NotificationBell';
import InstallPromptBanner from './components/InstallPromptBanner';
import SEOHead from './components/SEOHead';
import { usePWA } from './hooks/usePWA';
import { useTheme } from './hooks/useTheme';
import { usePageSEO } from './hooks/usePageSEO';
import { useUIStore } from './store/uiStore';
import CommandPalette from './components/CommandPalette';
import API from './utils/api';
import toast from 'react-hot-toast';
import QRModal from './components/QRModal';

// Lazy Loaded Pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const StudentsPage = lazy(() => import('./pages/StudentsPage'));
const StaffPage = lazy(() => import('./pages/StaffPage'));
const ReportsPage = lazy(() => import('./pages/ReportsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const StaffPortal = lazy(() => import('./pages/StaffPortal'));
const StudentPortal = lazy(() => import('./pages/StudentPortal'));
const ExpensePage = lazy(() => import('./pages/ExpensePage'));
const AttendancePage = lazy(() => import('./pages/AttendancePage'));
const GeminiChat = lazy(() => import('./components/GeminiChat'));
const WhatsAppPage = lazy(() => import('./pages/WhatsAppPage'));

import { format } from 'date-fns';

// Icons
import {
    MdDashboard, MdPeople, MdSchool,
    MdBarChart, MdSettings, MdLogout, MdMenu, MdAdminPanelSettings, MdReceiptLong, MdChecklist,
    MdChevronLeft, MdChevronRight,
    MdSearch, MdKeyboardCommandKey, MdOutlineLightMode, MdOutlineDarkMode, MdAutorenew
} from 'react-icons/md';
import { MdOutlineWhatsapp } from 'react-icons/md';

const NAV_ITEMS = [
    { path: '/dashboard', label: 'Dashboard', icon: <MdDashboard /> },
    { path: '/students', label: 'Students', icon: <MdSchool /> },
    { path: '/staff', label: 'Staff', icon: <MdPeople /> },
    { path: '/reports', label: 'Reports', icon: <MdBarChart /> },
    { path: '/expenses', label: 'Expenses', icon: <MdReceiptLong /> },
    { path: '/attendance', label: 'Attendance', icon: <MdChecklist /> },
    { path: '/settings', label: 'Settings', icon: <MdSettings /> },
];

interface SidebarProps {}

function Sidebar() {
    const { user, logout } = useAuth();
    const { sidebarOpen, setSidebarOpen, sidebarCollapsed, toggleSidebarCollapse } = useUIStore();

    return (
        <>
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="sidebar-overlay active"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
                <div className="sidebar-logo">
                    <button
                        className="sidebar-collapse-btn"
                        onClick={toggleSidebarCollapse}
                        title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        {sidebarCollapsed ? <MdChevronRight /> : <MdChevronLeft />}
                    </button>
                    <motion.img
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        src="/pwa-512x512.png"
                        alt="Oxford School Logo"
                        style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', mixBlendMode: 'screen', marginBottom: 6 }}
                    />
                    <h2>Oxford School</h2>
                    <p style={{ fontSize: 11, opacity: 0.75 }}>Chityala &bull; Fee &amp; Salary Management</p>
                </div>
                <nav className="sidebar-nav">
                    <span className="nav-section-title">Main Navigation</span>
                    {NAV_ITEMS.map((item, idx) => (
                        <motion.div
                            key={item.path}
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.1 + idx * 0.05 }}
                        >
                            <NavLink
                                to={item.path}
                                className={({ isActive }) => `nav-item ${isActive ? 'active shadow-sm' : ''}`}
                                onClick={() => setSidebarOpen(false)}
                                title={sidebarCollapsed ? item.label : undefined}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span className="nav-label">{item.label}</span>
                            </NavLink>
                        </motion.div>
                    ))}
                    {/* Fix #25: Show Admin Panel for any 'owner' role, not just one hardcoded email */}
                    {user?.role === 'owner' && (
                        <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            <NavLink
                                to="/admin"
                                className={({ isActive }) => `nav-item ${isActive ? 'active shadow-sm' : ''}`}
                                onClick={() => setSidebarOpen(false)}
                                title={sidebarCollapsed ? 'Admin Panel' : undefined}
                            >
                                <span className="nav-icon"><MdAdminPanelSettings /></span>
                                <span className="nav-label">Admin Panel</span>
                            </NavLink>
                        </motion.div>
                    )}
                    {user?.role === 'owner' && (
                        <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.45 }}
                        >
                            <NavLink
                                to="/whatsapp"
                                className={({ isActive }) => `nav-item ${isActive ? 'active shadow-sm' : ''}`}
                                onClick={() => setSidebarOpen(false)}
                                title={sidebarCollapsed ? 'WhatsApp' : undefined}
                            >
                                <span className="nav-icon" style={{ color: '#25D366' }}><MdOutlineWhatsapp /></span>
                                <span className="nav-label">WhatsApp</span>
                            </NavLink>
                        </motion.div>
                    )}
                </nav>
                <div className="sidebar-footer">
                    <button className="nav-item hover-lift" onClick={logout} title={sidebarCollapsed ? 'Sign Out' : undefined} style={{ color: '#ef4444', width: '100%', textAlign: 'left' }}>
                        <span className="nav-icon"><MdLogout /></span>
                        <span className="nav-label">Sign Out</span>
                    </button>
                </div>
            </aside>
        </>
    );
}

interface AdminLayoutWrapperProps {
    // No specific props needed anymore as we'll get info from current route or context
}

function AdminLayoutWrapper() {
    // Dynamic per-route SEO titles & meta descriptions
    usePageSEO();

    const { sidebarCollapsed, setSidebarOpen, setCommandPaletteOpen } = useUIStore();
    const [userMenuOpen, setUserMenuOpen] = useState(false);

    const userMenuRef = useRef<HTMLDivElement | null>(null);
    const { user, logout } = useAuth();
    const { themeId, selectTheme } = useTheme();
    const toggleTheme = () => {
        selectTheme(themeId === 'oxford-navy' ? 'charcoal-slate' : 'oxford-navy');
    };
    const today = format(new Date(), "EEEE, d MMMM yyyy");
    
    const initials = user?.name
        ?.split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "S";

    const location = useLocation();

    // Command Palette Trigger Listener
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setCommandPaletteOpen(true);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Mapping of paths to titles
    const routeInfo: Record<string, { title: string; subtitle: string }> = {
        '/dashboard': { title: 'Dashboard', subtitle: 'Overview of school finances' },
        '/students': { title: 'Students', subtitle: 'Manage student records and fees' },
        '/staff': { title: 'Staff', subtitle: 'Manage staff and salaries' },
        '/reports': { title: 'Reports', subtitle: 'Financial reports and analytics' },
        '/expenses': { title: 'Expenses', subtitle: 'Manage current bills and land lease payments' },
        '/attendance': { title: 'Attendance', subtitle: 'Swipe to mark student attendance' },
        '/settings': { title: 'Settings', subtitle: 'School configuration' },
        '/admin': { title: 'Super Admin', subtitle: 'System-wide access and limits' },
        '/whatsapp': { title: 'WhatsApp', subtitle: 'Messaging & notification controls' },
    };

    const { title: pageTitle, subtitle: pageSubtitle } = routeInfo[location.pathname] || { title: 'Oxford School', subtitle: '' };
    const bottomNavItems = NAV_ITEMS.filter(item => item.path !== '/reports' && item.path !== '/settings');

    useEffect(() => {
        setUserMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (!userMenuRef.current) return;
            if (!userMenuRef.current.contains(event.target as Node)) {
                setUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    const [waEnabled, setWaEnabled] = useState(false);
    const [waLoading, setWaLoading] = useState(false);
    const [waStatus, setWaStatus] = useState<string>('disconnected');
    const [qrOpen, setQrOpen] = useState(false);

    useEffect(() => {
        API.get('/settings').then(res => {
            setWaEnabled(res.data.settings?.whatsappEnabled || false);
            if (res.data.settings?.academicYear) {
                localStorage.setItem('academicYear', res.data.settings.academicYear);
            }
        }).catch(err => console.error('Failed to fetch settings', err));
        
        // Also fetch connection status
        API.get('/whatsapp/status').then(res => {
            setWaStatus(res.data.status);
        }).catch(() => {});
        
        // Poll connection status occasionally
        const interval = setInterval(() => {
            API.get('/whatsapp/status').then(res => setWaStatus(res.data.status)).catch(() => {});
        }, 15000);
        return () => clearInterval(interval);
    }, []);

    const toggleWhatsAppAuto = async () => {
        setWaLoading(true);
        try {
            const nextState = !waEnabled;
            await API.put('/settings', { whatsappEnabled: nextState });
            setWaEnabled(nextState);
            toast.success(`WhatsApp Auto-Send ${nextState ? 'enabled' : 'disabled'}`);
        } catch (err) {
            toast.error('Failed to update WhatsApp Auto-Send');
        } finally {
            setWaLoading(false);
        }
    };

    const toggleWhatsAppConnection = async () => {
        if (waStatus === 'connected') {
            if (!confirm('Disconnect WhatsApp? You will need to re-scan QR.')) return;
            try {
                await API.post('/whatsapp/disconnect');
                setWaStatus('disconnected');
                toast.success('WhatsApp disconnected');
            } catch (e: any) {
                toast.error(e.response?.data?.message || 'Disconnect failed');
            }
        } else {
            try {
                await API.post('/whatsapp/connect');
                setWaStatus('connecting');
                setQrOpen(true);
                toast('Connecting to WhatsApp...', { icon: '📱' });
            } catch (e: any) {
                toast.error(e.response?.data?.message || 'Connection failed');
            }
        }
    };

    return (
        <div className={`app-layout${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
            <Sidebar />
            <div className="main-content">
                <header className="topbar glass">
                    <button className="hamburger" onClick={() => setSidebarOpen(true)}>
                        <MdMenu />
                    </button>
                    
                    <div className="modern-header-container">
                        {/* ─── 1. Search Bar ─── */}
                        <div className="modern-search-wrapper desktop-only">
                            <MdSearch className="modern-search-icon" />
                            <input
                                readOnly
                                onClick={() => setCommandPaletteOpen(true)}
                                placeholder="Search students, staff, settings..."
                                className="modern-search-input"
                            />
                            <kbd className="modern-search-kbd">
                                <span style={{ fontSize: 10, marginRight: 2 }}>⌘</span>K
                            </kbd>
                        </div>

                        {/* Right side items */}
                        <div className="modern-right-actions">
                            
                            {/* ─── 2. Date display ─── */}
                            <div className="modern-date-badge desktop-only">
                                <span className="modern-date-title">Date</span>
                                <span className="modern-date-val">{today}</span>
                            </div>

                            {/* ─── 3. WhatsApp Connection Toggle ─── */}
                            <div className={`modern-wa-badge ${waStatus === 'connected' ? 'connected' : 'disconnected'}`}>
                                <div 
                                    className="modern-wa-icon-container"
                                    onClick={() => setQrOpen(true)}
                                    title="Open WhatsApp Status/QR Scanner"
                                >
                                    <MdOutlineWhatsapp />
                                </div>
                                <div className="modern-wa-text" onClick={() => setQrOpen(true)}>
                                    <span className="modern-wa-lbl">WhatsApp</span>
                                    <span className="modern-wa-val">
                                        {waStatus === 'connected' ? 'Connected' : waStatus === 'connecting' ? 'Connecting...' : waStatus === 'awaiting_qr' ? 'Scan QR' : 'Disconnected'}
                                    </span>
                                </div>
                                <div className="modern-wa-switch-container">
                                    {waLoading && <MdAutorenew className="h-3.5 w-3.5 animate-spin" style={{ marginRight: 6, color: 'var(--primary)' }} />}
                                    <button
                                        onClick={toggleWhatsAppConnection}
                                        disabled={waLoading}
                                        className={`modern-wa-switch ${waStatus === 'connected' ? 'active' : 'inactive'}`}
                                    >
                                        <motion.div
                                            animate={{ x: waStatus === 'connected' ? 16 : 2 }}
                                            className="modern-wa-switch-dot"
                                        />
                                    </button>
                                </div>
                            </div>

                            {/* ─── 3.5 WhatsApp Auto-Send Toggle ─── */}
                            <div className={`modern-wa-badge ${waEnabled ? 'connected' : 'disconnected'}`}>
                                <div className="modern-wa-icon-container">
                                    <MdAutorenew className={waLoading ? 'animate-spin' : ''} />
                                </div>
                                <div className="modern-wa-text">
                                    <span className="modern-wa-lbl">Auto Send</span>
                                    <span className="modern-wa-val">
                                        {waEnabled ? 'Enabled' : 'Disabled'}
                                    </span>
                                </div>
                                <div className="modern-wa-switch-container">
                                    <button
                                        onClick={toggleWhatsAppAuto}
                                        disabled={waLoading}
                                        className={`modern-wa-switch ${waEnabled ? 'active' : 'inactive'}`}
                                        style={{ opacity: waLoading ? 0.7 : 1 }}
                                    >
                                        <motion.div
                                            animate={{ x: waEnabled ? 16 : 2 }}
                                            className="modern-wa-switch-dot"
                                        />
                                    </button>
                                </div>
                            </div>

                            {/* ─── 4. Theme Toggle (Navy <-> Slate) ─── */}
                            <button
                                onClick={toggleTheme}
                                className="modern-theme-btn"
                                title="Toggle Theme Preset"
                            >
                                {themeId === 'oxford-navy' ? (
                                    <MdOutlineDarkMode className="h-[18px] w-[18px]" />
                                ) : (
                                    <MdOutlineLightMode className="h-[18px] w-[18px]" />
                                )}
                            </button>

                            {/* Notification Bell */}
                            <NotificationBell />

                            {/* ─── 5. User Profile Menu Dropdown ─── */}
                            <div className="user-menu-wrap" ref={userMenuRef}>
                                <button 
                                    className="modern-user-menu-btn"
                                    onClick={() => setUserMenuOpen(prev => !prev)}
                                >
                                    <div className="modern-avatar-fallback">
                                        {initials}
                                    </div>
                                    <div className="modern-user-info desktop-only">
                                        <p className="modern-user-name">{user?.name || 'School Admin'}</p>
                                        <p className="modern-user-role">{user?.role === 'owner' ? '👑 Main Admin' : 'Staff Access'}</p>
                                    </div>
                                </button>

                                {userMenuOpen && (
                                    <div className="user-menu-dropdown">
                                        <NavLink to="/reports" className="user-menu-item" onClick={() => setUserMenuOpen(false)}>
                                            <MdBarChart /> Reports
                                        </NavLink>
                                        <NavLink to="/settings" className="user-menu-item" onClick={() => setUserMenuOpen(false)}>
                                            <MdSettings /> Settings
                                        </NavLink>
                                        <div style={{ margin: '4px 0', borderTop: '1px solid var(--border-light)' }} />
                                        <button 
                                            className="user-menu-item" 
                                            onClick={logout} 
                                            style={{ color: '#ef4444', border: 'none', background: 'transparent', width: '100%', textAlign: 'left', cursor: 'pointer' }}
                                        >
                                            <MdLogout /> Sign Out
                                        </button>
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                </header>
                <main className="content-area">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
            {/* Mobile Bottom Nav */}
            <nav className="bottom-nav">
                {bottomNavItems.map(item => (
                    <NavLink key={item.path} to={item.path} className={({ isActive }) => isActive ? 'active' : ''}>
                        {item.icon}
                        {item.label}
                    </NavLink>
                ))}
            </nav>
            <QRModal open={qrOpen} onClose={() => {
                setQrOpen(false);
                API.get('/whatsapp/status').then(res => setWaStatus(res.data.status)).catch(() => {});
            }} />
        </div>
    );
}

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: string[];
}

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const { user, loading } = useAuth();
    if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
    if (!user) return <Navigate to="/dashboard" replace />;

    // Only specified roles allowed
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        if (user.role === 'staff') return <Navigate to="/portal/staff" replace />;
        if (user.role === 'student') return <Navigate to="/portal/student" replace />;
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

function AppRoutes() {
    const { user } = useAuth();
    const hostname = window.location.hostname;
    const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
    const isAdminDomain = hostname === 'admin.oxfordschool.cc';

    if (isAdminDomain || (isLocal && window.location.pathname.startsWith('/admin'))) {
        return (
            <Routes>
                <Route path="/login" element={<Navigate to="/dashboard" replace />} />
                <Route element={
                    <ProtectedRoute allowedRoles={['admin', 'owner']}>
                        <AdminLayoutWrapper />
                    </ProtectedRoute>
                }>
                    <Route path="/admin" element={<AdminPage />} />
                </Route>
                <Route path="/" element={<Navigate to="/admin" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        );
    }

    return (
        <Routes>
            <Route path="/login" element={<Navigate to="/dashboard" replace />} />

            {/* Admin Layout Perspective */}
            <Route element={
                <ProtectedRoute allowedRoles={['admin', 'owner']}>
                    <AdminLayoutWrapper />
                </ProtectedRoute>
            }>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/students" element={<StudentsPage />} />
                <Route path="/staff" element={<StaffPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/expenses" element={<ExpensePage />} />
                <Route path="/attendance" element={<AttendancePage />} />
                <Route path="/settings" element={<SettingsPage />} />
                {/* Fix #28 & #33: Add /admin route to regular domain for owner users */}
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/whatsapp" element={<WhatsAppPage />} />
            </Route>

            <Route path="/portal/staff" element={
                <ProtectedRoute allowedRoles={['staff']}>
                    <StaffPortal />
                </ProtectedRoute>
            } />

            <Route path="/portal/student" element={
                <ProtectedRoute allowedRoles={['student']}>
                    <StudentPortal />
                </ProtectedRoute>
            } />

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 5 * 60 * 1000, // 5 minutes cache
        },
    },
});

// Wrapper component to conditionally show Gemini chat only when logged in
function AuthenticatedGeminiChat() {
    const { user } = useAuth();
    return user ? <GeminiChat /> : null;
}

export default function App() {
    // Apply theme globally
    useTheme();

    return (
        <QueryClientProvider client={queryClient}>
            {/* JSON-LD Structured Data – injected once into <head> */}
            <SEOHead />
            <AuthProvider>
                <NotificationProvider>
                    <BrowserRouter>

                        <Suspense fallback={<div className="loading-spinner"><div className="spinner" /></div>}>
                            <AppRoutes />
                            <AuthenticatedGeminiChat />
                        </Suspense>
                        <CommandPalette />
                        <Toaster
                            position="top-right"
                            toastOptions={{
                                duration: 3500,
                                style: { fontFamily: "'Inter', sans-serif", fontSize: 14, borderRadius: 10 }
                            }}
                        />
                    </BrowserRouter>
                </NotificationProvider>
            </AuthProvider>
        </QueryClientProvider>
    );
}
