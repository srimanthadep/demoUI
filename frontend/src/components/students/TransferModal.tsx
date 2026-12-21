import React from 'react';
import { MdClose, MdDownload } from 'react-icons/md';
import { Student } from '../../types';

interface TransferForm {
    transferDate: string;
    toSchool: string;
    tcNumber: string;
    reason: string;
    remarks: string;
}

interface TransferModalProps {
    show: boolean;
    student: Student | null;
    form: TransferForm;
    loading: boolean;
    onChange: (field: keyof TransferForm, value: string) => void;
    onClose: () => void;
    onSubmit: () => void;
    onDownloadTC: () => void;
}

export default function TransferModal({
    show, student, form, loading, onChange, onClose, onSubmit, onDownloadTC
}: TransferModalProps) {
    if (!show || !student) return null;

    const alreadyTransferred = !!student.transferInfo?.isTransferred;

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && !loading && onClose()}>
            <div className="modal" style={{ maxWidth: 520 }}>
                <div className="modal-header">
                    <h3>🎫 Transfer Certificate</h3>
                    <button className="btn-close" onClick={onClose} disabled={loading}><MdClose /></button>
                </div>
                <div className="modal-body">
                    <div style={{ padding: 12, background: '#f1f5f9', borderRadius: 8, marginBottom: 16 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{student.name}</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                            {student.studentId} · Class {student.class} · Roll {student.rollNo} · {student.academicYear}
                        </div>
                    </div>

                    {alreadyTransferred && (
                        <div style={{ padding: 10, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, marginBottom: 14, fontSize: 13, color: '#b91c1c' }}>
                            This student is already marked as transferred. Saving will update the details.
                        </div>
                    )}

                    <div className="form-grid">
                        <div className="form-group">
                            <label className="form-label">Transfer Date</label>
                            <input type="date" className="form-control" value={form.transferDate}
                                onChange={e => onChange('transferDate', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">TC Number</label>
                            <input type="text" className="form-control" placeholder="e.g. TC/2026/001" value={form.tcNumber}
                                onChange={e => onChange('tcNumber', e.target.value)} />
                        </div>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label className="form-label">Transferred To (School Name)</label>
                            <input type="text" className="form-control" placeholder="Destination school" value={form.toSchool}
                                onChange={e => onChange('toSchool', e.target.value)} />
                        </div>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label className="form-label">Reason</label>
                            <input type="text" className="form-control" placeholder="e.g. Relocation" value={form.reason}
                                onChange={e => onChange('reason', e.target.value)} />
                        </div>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label className="form-label">Remarks (optional)</label>
                            <textarea className="form-control" rows={2} value={form.remarks}
                                onChange={e => onChange('remarks', e.target.value)} />
                        </div>
                    </div>
                    <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                        The student will be moved out of the active roster and listed under “Transferred”.
                    </p>
                </div>
                <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
                    <button className="btn btn-secondary" onClick={onDownloadTC} disabled={loading} title="Download TC certificate PDF">
                        <MdDownload /> Download TC
                    </button>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
                        <button className="btn" disabled={loading}
                            style={{ background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: '#fff' }}
                            onClick={onSubmit}>
                            {loading ? '⏳ Saving...' : (alreadyTransferred ? 'Update Transfer' : 'Mark Transferred')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
