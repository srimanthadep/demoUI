import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MdClose, MdTrendingUp, MdCategory, MdInfo } from 'react-icons/md';
import { formatCurrency } from '../utils/pdfUtils';

interface CollectionBreakdownModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: any;
}

export default function CollectionBreakdownModal({ isOpen, onClose, data }: CollectionBreakdownModalProps) {
    if (!isOpen) return null;

    const breakdown = data?.categoryBreakdown || {};
    
    // Sort categories: Tuition first, then Books, then alphabetically
    const sortedCategories = Object.keys(breakdown).sort((a, b) => {
        if (a === 'tuition') return -1;
        if (b === 'tuition') return 1;
        if (a === 'book') return -1;
        if (b === 'book') return 1;
        return a.localeCompare(b);
    });

    const totalCollected = Object.values(breakdown).reduce((sum: number, cat: any) => sum + cat.total, 0);

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()} style={{ zIndex: 2000 }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                className="modal"
                style={{ maxWidth: 500, width: '100%', padding: 0, overflow: 'hidden', maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}
            >
                <div style={{ 
                    padding: '20px 24px', 
                    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ 
                            width: 40, height: 40, borderRadius: '10px', 
                            background: 'rgba(255,255,255,0.1)', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center' 
                        }}>
                            <MdTrendingUp size={24} />
                        </div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Collection Breakdown</h3>
                            <p style={{ margin: 0, fontSize: 12, opacity: 0.7 }}>Across all fee categories</p>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 24 }}>
                        <MdClose />
                    </button>
                </div>

                <div style={{ padding: 24, overflowY: 'auto', flex: 1 }}>
                    <div style={{ 
                        background: 'var(--bg-primary, #f8fafc)', 
                        padding: 16, 
                        borderRadius: 12, 
                        marginBottom: 24,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        border: '1px solid var(--border, #e2e8f0)'
                    }}>
                        <div>
                            <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Total Gross Revenue</span>
                            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary, #1e293b)' }}>{formatCurrency(totalCollected)}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: 11, color: '#64748b' }}>Total Count</span>
                            <div style={{ fontWeight: 700 }}>{Object.values(breakdown).reduce((sum: number, cat: any) => sum + cat.count, 0)} Payments</div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 4px 0', color: '#475569', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <MdCategory /> Category Details
                        </h4>
                        
                        {sortedCategories.map((type) => {
                            const cat = breakdown[type];
                            const isMain = type === 'tuition' || type === 'book';
                            
                            return (
                                <div key={type} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                    padding: '12px 14px',
                                    borderRadius: 12,
                                    background: isMain ? '#f1f5f9' : '#fff',
                                    border: '1px solid #e2e8f0',
                                    transition: 'transform 0.2s ease'
                                }}>
                                    <div style={{
                                        width: 36, height: 36, borderRadius: '50%',
                                        background: type === 'tuition' ? '#dbeafe' : type === 'book' ? '#fef9c3' : '#f1f5f9',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14
                                    }}>
                                        {type === 'tuition' ? '🎓' : type === 'book' ? '📚' : '🏷️'}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'capitalize' }}>
                                            {type === 'idcard' ? 'ID Card' : type.replace('_', ' ')}
                                        </div>
                                        <div style={{ fontSize: 11, color: '#64748b' }}>
                                            {cat.count} Payments recording
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: 15, fontWeight: 800, color: type === 'tuition' ? '#1e40af' : '#059669' }}>
                                            {formatCurrency(cat.total)}
                                        </div>
                                        <div style={{ fontSize: 10, color: '#94a3b8' }}>
                                            {((cat.total / totalCollected) * 100).toFixed(1)}% Share
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div style={{ 
                        marginTop: 24, 
                        padding: 12, 
                        borderRadius: 10, 
                        background: '#fffbeb', 
                        border: '1px solid #fef3c7',
                        display: 'flex',
                        gap: 10,
                        alignItems: 'flex-start'
                    }}>
                        <MdInfo style={{ color: '#d97706', marginTop: 2 }} />
                        <p style={{ margin: 0, fontSize: 11, color: '#92400e', lineHeight: 1.5 }}>
                            The primary Fee Collection metric includes all types except Books, which are tracked separately in the system's library budget.
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
