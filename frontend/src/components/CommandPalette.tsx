import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import commandScore from 'command-score';
import { useUIStore } from '../store/uiStore';
import { MdSearch, MdSchool, MdPeople, MdReceipt, MdSettings } from 'react-icons/md';
import API from '../utils/api';

interface SearchResult {
    id: string;
    title: string;
    subtitle: string;
    type: 'student' | 'staff' | 'receipt' | 'page';
    url: string;
}

const STATIC_PAGES: SearchResult[] = [
    { id: 'page-dashboard', title: 'Dashboard', subtitle: 'Go to Home', type: 'page', url: '/dashboard' },
    { id: 'page-students', title: 'Students', subtitle: 'Manage Students', type: 'page', url: '/students' },
    { id: 'page-staff', title: 'Staff', subtitle: 'Manage Employees', type: 'page', url: '/staff' },
    { id: 'page-reports', title: 'Reports', subtitle: 'View Financials', type: 'page', url: '/reports' },
    { id: 'page-settings', title: 'Settings', subtitle: 'Configure School', type: 'page', url: '/settings' },
];

export default function CommandPalette() {
    const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>(STATIC_PAGES);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [loading, setLoading] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (commandPaletteOpen) {
            setQuery('');
            setSelectedIndex(0);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [commandPaletteOpen]);

    useEffect(() => {
        const fetchResults = async () => {
            if (!query.trim()) {
                setResults(STATIC_PAGES);
                return;
            }

            setLoading(true);
            try {
                const res = await API.get('/database/global-search', { params: { q: query } });
                
                const apiResults: SearchResult[] = res.data;
                
                // Also search static pages
                const matchedPages = STATIC_PAGES.filter(p => commandScore(p.title, query) > 0);
                
                setResults([...matchedPages, ...apiResults]);
            } catch (error) {
                console.error('Search failed', error);
                // Fallback to static
                const matchedPages = STATIC_PAGES.filter(p => commandScore(p.title, query) > 0);
                setResults(matchedPages);
            } finally {
                setLoading(false);
                setSelectedIndex(0);
            }
        };

        const debounce = setTimeout(fetchResults, 250);
        return () => clearTimeout(debounce);
    }, [query]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!commandPaletteOpen) return;

            if (e.key === 'Escape') {
                setCommandPaletteOpen(false);
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => (prev + 1) % results.length);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => (prev - 1 + results.length) % results.length);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (results[selectedIndex]) {
                    handleSelect(results[selectedIndex]);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [commandPaletteOpen, results, selectedIndex]);

    const handleSelect = (item: SearchResult) => {
        setCommandPaletteOpen(false);
        navigate(item.url);
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'student': return <MdSchool />;
            case 'staff': return <MdPeople />;
            case 'receipt': return <MdReceipt />;
            case 'page': return <MdSettings />;
            default: return <MdSearch />;
        }
    };

    if (!commandPaletteOpen) return null;

    return (
        <AnimatePresence>
            <div className="command-palette-overlay" onClick={() => setCommandPaletteOpen(false)}>
                <motion.div
                    className="command-palette-modal"
                    initial={{ opacity: 0, scale: 0.95, y: -20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -20 }}
                    transition={{ duration: 0.15 }}
                    onClick={e => e.stopPropagation()}
                >
                    <div className="command-palette-header">
                        <MdSearch size={22} color="#64748b" />
                        <input
                            ref={inputRef}
                            type="text"
                            placeholder="Search students, staff, receipts, or jump to page..."
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                        />
                        {loading && <div className="spinner" style={{ width: 16, height: 16 }} />}
                    </div>
                    
                    <div className="command-palette-results">
                        {results.length === 0 && !loading && (
                            <div className="command-palette-empty">No results found for "{query}"</div>
                        )}
                        {results.map((item, idx) => (
                            <div
                                key={item.id}
                                className={`command-palette-item ${idx === selectedIndex ? 'selected' : ''}`}
                                onMouseEnter={() => setSelectedIndex(idx)}
                                onClick={() => handleSelect(item)}
                            >
                                <div className="item-icon">{getIcon(item.type)}</div>
                                <div className="item-info">
                                    <div className="item-title">{item.title}</div>
                                    <div className="item-subtitle">{item.subtitle}</div>
                                </div>
                                <div className="item-type">{item.type}</div>
                            </div>
                        ))}
                    </div>
                    <div className="command-palette-footer">
                        <span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span>
                        <span><kbd>↵</kbd> to select</span>
                        <span><kbd>esc</kbd> to close</span>
                    </div>
                </motion.div>
            </div>
            
            <style>{`
                .command-palette-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(15, 23, 42, 0.4);
                    backdrop-filter: blur(4px);
                    z-index: 10000;
                    display: flex;
                    justify-content: center;
                    align-items: flex-start;
                    padding-top: 10vh;
                }
                .command-palette-modal {
                    background: white;
                    width: 100%;
                    max-width: 600px;
                    border-radius: 12px;
                    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
                    overflow: hidden;
                    border: 1px solid #e2e8f0;
                }
                .command-palette-header {
                    display: flex;
                    align-items: center;
                    padding: 16px;
                    border-bottom: 1px solid #e2e8f0;
                    gap: 12px;
                }
                .command-palette-header input {
                    flex: 1;
                    border: none;
                    outline: none;
                    font-size: 16px;
                    color: #0f172a;
                    background: transparent;
                }
                .command-palette-header input::placeholder {
                    color: #94a3b8;
                }
                .command-palette-results {
                    max-height: 400px;
                    overflow-y: auto;
                    padding: 8px 0;
                }
                .command-palette-empty {
                    padding: 24px;
                    text-align: center;
                    color: #64748b;
                    font-size: 14px;
                }
                .command-palette-item {
                    display: flex;
                    align-items: center;
                    padding: 12px 16px;
                    gap: 12px;
                    cursor: pointer;
                }
                .command-palette-item.selected {
                    background: #f8fafc;
                    border-left: 3px solid #3b82f6;
                }
                .item-icon {
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    background: #f1f5f9;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #64748b;
                }
                .command-palette-item.selected .item-icon {
                    background: #eff6ff;
                    color: #3b82f6;
                }
                .item-info {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                }
                .item-title {
                    font-weight: 500;
                    color: #0f172a;
                    font-size: 14px;
                }
                .item-subtitle {
                    font-size: 12px;
                    color: #64748b;
                }
                .item-type {
                    font-size: 11px;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    color: #94a3b8;
                    background: #f1f5f9;
                    padding: 2px 8px;
                    border-radius: 12px;
                }
                .command-palette-footer {
                    padding: 12px 16px;
                    border-top: 1px solid #e2e8f0;
                    background: #f8fafc;
                    display: flex;
                    gap: 16px;
                    font-size: 12px;
                    color: #64748b;
                }
                .command-palette-footer kbd {
                    background: white;
                    border: 1px solid #cbd5e1;
                    border-radius: 4px;
                    padding: 2px 6px;
                    font-family: inherit;
                    box-shadow: 0 1px 1px rgba(0,0,0,0.05);
                }
            `}</style>
        </AnimatePresence>
    );
}
