import React from 'react';
import { MdClose } from 'react-icons/md';

interface StaffPromoteModalProps {
    show: boolean;
    promoteLoading: boolean;
    promoteResult: any;
    promoteForm: { fromYear: string; toYear: string };
    academicYears: string[];
    onClose: () => void;
    onFormChange: (field: string, value: string) => void;
    onPromote: () => void;
}

export default function StaffPromoteModal({
    show,
    promoteLoading,
    promoteResult,
    promoteForm,
    academicYears,
    onClose,
    onFormChange,
    onPromote
}: StaffPromoteModalProps) {
    if (!show) return null;

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && !promoteLoading && onClose()}>
            <div className="modal" style={{ maxWidth: 500 }}>
                <div className="modal-header">
                    <h3>👥 Promote Staff</h3>
                    <button className="btn-close" onClick={onClose} disabled={promoteLoading}><MdClose /></button>
                </div>
                <div className="modal-body">
                    {promoteResult ? (
                        <div>
                            <div style={{ padding: '20px', background: '#f0fdf4', borderRadius: 10, border: '1px solid #86efac', marginBottom: 16, textAlign: 'center' }}>
                                <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
                                <div style={{ fontWeight: 700, fontSize: 16, color: '#15803d' }}>Promotion Complete!</div>
                                <div style={{ fontSize: 13, color: '#6b7280', marginTop: 8 }}>{promoteResult.message}</div>
                            </div>
                            <div style={{ textAlign: 'center', padding: 16, background: '#eff6ff', borderRadius: 8 }}>
                                <div style={{ fontSize: 28, fontWeight: 800, color: '#1d4ed8' }}>{promoteResult.promoted}</div>
                                <div style={{ fontSize: 12, color: '#6b7280' }}>Staff moved to {promoteForm.toYear}</div>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <div style={{ padding: 14, background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 10, marginBottom: 20 }}>
                                <div style={{ fontWeight: 700, color: '#c2410c', fontSize: 14, marginBottom: 6 }}>ℹ️ What this does</div>
                                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#6b7280', lineHeight: 1.8 }}>
                                    <li>All active staff from <strong>{promoteForm.fromYear}</strong> move to <strong>{promoteForm.toYear}</strong></li>
                                    <li>The new year starts with <strong>fresh payslips</strong> (salary & leave history reset)</li>
                                    <li>The <strong>{promoteForm.fromYear}</strong> salary/leave history is <strong>preserved</strong> as an archived record</li>
                                    <li>Staff logins and monthly salary amounts carry over unchanged</li>
                                    <li>Select the previous year to view historical payslips anytime</li>
                                </ul>
                            </div>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label className="form-label">From Academic Year (current)</label>
                                    <select className="form-control" value={promoteForm.fromYear}
                                        onChange={e => onFormChange('fromYear', e.target.value)}>
                                        {academicYears.map(y => <option key={y} value={y}>{y}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">To Academic Year (new)</label>
                                    <select className="form-control" value={promoteForm.toYear}
                                        onChange={e => onFormChange('toYear', e.target.value)}>
                                        <option value="">Select year…</option>
                                        {academicYears.map(y => <option key={y} value={y}>{y}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                {!promoteResult && (
                    <div className="modal-footer">
                        <button className="btn btn-secondary" onClick={onClose} disabled={promoteLoading}>
                            Cancel
                        </button>
                        <button className="btn" disabled={promoteLoading || !promoteForm.toYear || promoteForm.fromYear === promoteForm.toYear}
                            style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#fff' }}
                            onClick={onPromote}>
                            {promoteLoading ? '⏳ Processing...' : '👥 Confirm & Promote'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
