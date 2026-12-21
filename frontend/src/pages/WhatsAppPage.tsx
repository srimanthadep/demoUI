import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { 
    MdClose, MdSend, MdRefresh, MdPowerSettingsNew, 
    MdQrCode2, MdCheckCircle, MdError, MdSchedule, 
    MdOutlineWhatsapp, MdChatBubbleOutline, MdList 
} from 'react-icons/md';
import QRModal from '../components/QRModal';

type ConnectionStatus = 'disconnected' | 'connecting' | 'awaiting_qr' | 'connected';

interface LogEntry { 
    _id: string; 
    action: string; 
    description: string; 
    createdAt: string; 
    performedBy?: { name: string }; 
}

interface MessageLogEntry {
    _id: string;
    messageId?: string;
    phone: string;
    action: string;
    status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
    error?: string;
    studentId?: { name: string; class: string; rollNo: string };
    staffId?: { name: string; role: string };
    createdAt: string;
}

// ─── Status Badge ────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: ConnectionStatus }) {
    const cfg: Record<ConnectionStatus, { color: string; bg: string; label: string }> = {
        connected: { color: '#16a34a', bg: '#dcfce7', label: 'Connected' },
        connecting: { color: '#d97706', bg: '#fef3c7', label: 'Connecting...' },
        awaiting_qr: { color: '#7c3aed', bg: '#ede9fe', label: 'Awaiting QR Scan' },
        disconnected: { color: '#dc2626', bg: '#fee2e2', label: 'Disconnected' },
    };
    const c = cfg[status] || cfg.disconnected;
    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 600, color: c.color, background: c.bg }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.color, boxShadow: status === 'connected' ? `0 0 8px ${c.color}` : 'none' }} />
            {c.label}
        </span>
    );
}

// ─── Double Check Receipt Status Icons ──────────────────────────────────────
function MessageStatusTicks({ status }: { status: string }) {
    if (status === 'pending') return <span style={{ color: '#94a3b8', fontSize: 13 }} title="Pending Queue">🕒</span>;
    if (status === 'failed') return <span style={{ color: '#ef4444', fontWeight: 'bold' }} title="Send Failed">⚠️</span>;
    if (status === 'sent') return <span style={{ color: '#94a3b8', fontSize: 14, fontWeight: 'bold' }} title="Sent (Single Tick)">✓</span>;
    if (status === 'delivered') return <span style={{ color: '#94a3b8', fontSize: 14, fontWeight: 'bold' }} title="Delivered (Double Tick)">✓✓</span>;
    if (status === 'read') return <span style={{ color: '#25D366', fontSize: 14, fontWeight: 'bold' }} title="Read (Blue Double Tick)">✓✓</span>;
    return null;
}

// ─── Format action type label ──────────────────────────────────────────────
function getActionLabel(action: string) {
    const labels: Record<string, string> = {
        'SEND_RECEIPT': 'Receipt',
        'SEND_REMINDER': 'Reminder',
        'SEND_ATTENDANCE': 'Attendance',
        'SEND_ANNOUNCEMENT': 'Announcement',
        'SEND_SALARY': 'Salary Slip'
    };
    return labels[action] || action;
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function WhatsAppPage() {
    const [status, setStatus] = useState<ConnectionStatus>('disconnected');
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [messageLogs, setMessageLogs] = useState<MessageLogEntry[]>([]);
    const [activeTab, setActiveTab] = useState<'receipts' | 'activity'>('receipts');
    const [qrOpen, setQrOpen] = useState(false);
    const [testPhone, setTestPhone] = useState('');
    const [testMsg, setTestMsg] = useState('');
    const [sending, setSending] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchStatus = useCallback(async () => {
        try {
            const { data } = await API.get('/whatsapp/status');
            setStatus(data.status);
        } catch {} finally { setLoading(false); }
    }, []);

    const fetchLogs = useCallback(async () => {
        try { 
            const { data } = await API.get('/whatsapp/logs?limit=15'); 
            setLogs(data.logs || []); 
        } catch {}
    }, []);

    const fetchMessageLogs = useCallback(async () => {
        try {
            const { data } = await API.get('/whatsapp/message-logs?limit=30');
            setMessageLogs(data.logs || []);
        } catch {}
    }, []);

    // Initial Load & Polling Fallback
    useEffect(() => { 
        fetchStatus(); 
        fetchLogs(); 
        fetchMessageLogs(); 
        const i = setInterval(() => {
            fetchStatus();
            if (activeTab === 'receipts') fetchMessageLogs();
            else fetchLogs();
        }, 10000); 
        return () => clearInterval(i); 
    }, [fetchStatus, fetchLogs, fetchMessageLogs, activeTab]);

    // Demo mode: no backend SSE stream; polling above refreshes status/logs.

    const handleConnect = async () => {
        try { 
            await API.post('/whatsapp/connect'); 
            setQrOpen(true); 
            toast('Connecting to WhatsApp...', { icon: '📱' }); 
        } catch (e: any) { 
            toast.error(e.response?.data?.message || 'Connection failed'); 
        }
    };

    const handleDisconnect = async () => {
        if (!confirm('Disconnect WhatsApp? You will need to re-scan QR.')) return;
        try { 
            await API.post('/whatsapp/disconnect'); 
            setStatus('disconnected'); 
            toast.success('WhatsApp disconnected'); 
            fetchLogs(); 
        } catch (e: any) { 
            toast.error(e.response?.data?.message || 'Disconnect failed'); 
        }
    };

    const handleTest = async () => {
        if (!testPhone || !testMsg) return toast.error('Phone and message required');
        setSending(true);
        try { 
            await API.post('/whatsapp/test-message', { phone: testPhone, message: testMsg }); 
            toast.success('Test message sent!'); 
            setTestMsg(''); 
            fetchLogs(); 
            fetchMessageLogs();
        } catch (e: any) { 
            toast.error(e.response?.data?.message || 'Send failed'); 
        } finally { 
            setSending(false); 
        }
    };

    const card: React.CSSProperties = { background: 'var(--card-bg, #fff)', borderRadius: 16, padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,.08)', border: '1px solid var(--border, #e2e8f0)' };

    if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

    return (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 950, margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #25D366, #128C7E)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 26 }}><MdOutlineWhatsapp /></div>
                    <div><h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>WhatsApp</h2><p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>Manage messaging & notifications</p></div>
                </div>
                <StatusBadge status={status} />
            </div>

            {/* Connection Card */}
            <div style={{ ...card, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 600 }}>Connection</h3>
                    <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>
                        {status === 'connected' ? 'WhatsApp is active and ready to send messages.' : 'Connect your WhatsApp to start sending messages.'}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    {status !== 'connected' ? (
                        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: .97 }} onClick={handleConnect}
                            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 22px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #25D366, #128C7E)', color: '#fff', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
                            <MdQrCode2 /> Connect
                        </motion.button>
                    ) : (
                        <>
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: .97 }} onClick={fetchStatus}
                                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 18px', borderRadius: 10, border: '1px solid var(--border, #e2e8f0)', background: 'transparent', fontWeight: 500, fontSize: 13, cursor: 'pointer', color: 'inherit' }}>
                                <MdRefresh /> Refresh
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: .97 }} onClick={handleDisconnect}
                                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 18px', borderRadius: 10, border: 'none', background: '#fee2e2', color: '#dc2626', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                                <MdPowerSettingsNew /> Disconnect
                            </motion.button>
                        </>
                    )}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, marginBottom: 20 }}>
                {/* Test Message */}
                <div style={card}>
                    <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>Send Test Message</h3>
                    <input value={testPhone} onChange={e => setTestPhone(e.target.value)} placeholder="Phone (e.g. 9876543210)" disabled={status !== 'connected'}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border, #e2e8f0)', marginBottom: 10, fontSize: 14, background: 'var(--bg-secondary, #f8fafc)', boxSizing: 'border-box', color: 'inherit' }} />
                    <textarea value={testMsg} onChange={e => setTestMsg(e.target.value)} placeholder="Type your message..." rows={3} disabled={status !== 'connected'}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border, #e2e8f0)', marginBottom: 12, fontSize: 14, resize: 'vertical', fontFamily: 'inherit', background: 'var(--bg-secondary, #f8fafc)', boxSizing: 'border-box', color: 'inherit' }} />
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: .97 }} onClick={handleTest} disabled={sending || status !== 'connected'}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', padding: '10px', borderRadius: 10, border: 'none', background: status === 'connected' ? '#25D366' : '#94a3b8', color: '#fff', fontWeight: 600, fontSize: 14, cursor: status === 'connected' ? 'pointer' : 'not-allowed', opacity: sending ? .7 : 1 }}>
                        <MdSend /> {sending ? 'Sending...' : 'Send Test'}
                    </motion.button>
                </div>

                {/* Receipts vs Audit Logs Card */}
                <div style={{ ...card, display: 'flex', flexDirection: 'column' }}>
                    {/* Tabs */}
                    <div style={{ display: 'flex', gap: 12, borderBottom: '1px solid var(--border, #e2e8f0)', paddingBottom: 10, marginBottom: 14 }}>
                        <button 
                            onClick={() => setActiveTab('receipts')}
                            style={{ 
                                background: 'none', border: 'none', cursor: 'pointer',
                                fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6,
                                color: activeTab === 'receipts' ? 'var(--primary, #242f8c)' : '#64748b',
                                borderBottom: activeTab === 'receipts' ? '2px solid var(--primary, #242f8c)' : '2px solid transparent',
                                paddingBottom: 6
                            }}
                        >
                            <MdChatBubbleOutline /> Outbox Receipts
                        </button>
                        <button 
                            onClick={() => setActiveTab('activity')}
                            style={{ 
                                background: 'none', border: 'none', cursor: 'pointer',
                                fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6,
                                color: activeTab === 'activity' ? 'var(--primary, #242f8c)' : '#64748b',
                                borderBottom: activeTab === 'activity' ? '2px solid var(--primary, #242f8c)' : '2px solid transparent',
                                paddingBottom: 6
                            }}
                        >
                            <MdList /> Audit Logs
                        </button>
                    </div>

                    {/* Tab Panels */}
                    <div style={{ flex: 1, maxHeight: 260, overflowY: 'auto' }}>
                        {activeTab === 'receipts' ? (
                            messageLogs.length === 0 ? (
                                <p style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: 20 }}>No messages sent yet.</p>
                            ) : messageLogs.map(log => (
                                <div key={log._id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border, #f1f5f9)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                                            {log.studentId ? `${log.studentId.name} (${log.studentId.class})` : log.staffId ? `${log.staffId.name} (${log.staffId.role})` : 'General Alert'}
                                        </div>
                                        <div style={{ color: '#64748b', fontSize: 11, marginTop: 2 }}>
                                            {getActionLabel(log.action)} &bull; {log.phone}
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                                        <MessageStatusTicks status={log.status} />
                                        <span style={{ fontSize: 9, color: '#94a3b8' }}>
                                            {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            logs.length === 0 ? (
                                <p style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: 20 }}>No audit logs yet.</p>
                            ) : logs.map(log => (
                                <div key={log._id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border, #f1f5f9)', fontSize: 12 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                        {log.action.includes('FAIL') ? <MdError style={{ color: '#ef4444', flexShrink: 0 }} /> : log.action.includes('SENT') || log.action.includes('CONNECT') ? <MdCheckCircle style={{ color: '#22c55e', flexShrink: 0 }} /> : <MdSchedule style={{ color: '#64748b', flexShrink: 0 }} />}
                                        <span style={{ fontWeight: 500 }}>{log.description || log.action}</span>
                                    </div>
                                    <div style={{ color: '#94a3b8', fontSize: 11, marginTop: 2, marginLeft: 22 }}>
                                        {new Date(log.createdAt).toLocaleString()} {log.performedBy?.name ? `· ${log.performedBy.name}` : ''}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <QRModal open={qrOpen} onClose={() => { setQrOpen(false); fetchStatus(); fetchLogs(); fetchMessageLogs(); }} />
        </motion.div>
    );
}
