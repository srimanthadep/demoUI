import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { MdClose, MdCheckCircle, MdOutlineWhatsapp } from 'react-icons/md';

type ConnectionStatus = 'disconnected' | 'connecting' | 'awaiting_qr' | 'connected';

export default function QRModal({ open, onClose }: { open: boolean; onClose: () => void }) {
    const [qr, setQr] = useState<string | null>(null);
    const [status, setStatus] = useState<ConnectionStatus>('connecting');

    useEffect(() => {
        if (!open) return;
        let cancelled = false;

        const poll = async () => {
            try {
                const { data } = await API.get('/whatsapp/qr-status');
                if (cancelled) return;
                setStatus(data.status);
                if (data.qr) setQr(data.qr);
                if (data.status === 'connected') {
                    toast.success('WhatsApp connected!');
                    setTimeout(() => onClose(), 1200);
                    return;
                }
            } catch {}
            if (!cancelled) timerId = setTimeout(poll, 1500);
        };

        let timerId: ReturnType<typeof setTimeout> = setTimeout(poll, 300);
        return () => { cancelled = true; clearTimeout(timerId); };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <AnimatePresence>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,.6)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={onClose}>
                <motion.div initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .9, opacity: 0 }}
                    onClick={e => e.stopPropagation()}
                    style={{ background: 'var(--card-bg, #fff)', borderRadius: 20, padding: '32px 28px', maxWidth: 400, width: '92%', textAlign: 'center', position: 'relative', boxShadow: '0 25px 50px rgba(0,0,0,.25)' }}>
                    <button onClick={onClose} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: '#94a3b8' }}><MdClose /></button>
                    <MdOutlineWhatsapp style={{ fontSize: 48, color: '#25D366', marginBottom: 8 }} />
                    <h3 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700 }}>Scan QR Code</h3>
                    <p style={{ color: '#64748b', fontSize: 13, marginBottom: 20 }}>Open WhatsApp → Linked Devices → Link a Device</p>
                    <div style={{ minHeight: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: 14, padding: 16 }}>
                        {status === 'connected' ? (
                            <div><MdCheckCircle style={{ fontSize: 64, color: '#22c55e' }} /><p style={{ fontWeight: 600, marginTop: 8 }}>Connected!</p></div>
                        ) : qr ? (
                            <motion.img key={qr.slice(-20)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} src={qr} alt="QR" style={{ width: 240, height: 240, borderRadius: 10 }} />
                        ) : (
                            <div><div className="spinner" style={{ width: 36, height: 36, margin: '0 auto 12px' }} /><p style={{ color: '#64748b', fontSize: 13 }}>Generating QR code...</p></div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
