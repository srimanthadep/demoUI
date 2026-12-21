import { useState, useEffect } from 'react';
import { getPDFAutoDownloadEnabled, setPDFAutoDownloadEnabled, PDF_AUTO_DOWNLOAD_KEY } from '../utils/pdfSettings';

export function usePDFSettings() {
    const [autoDownloadEnabled, setAutoDownloadEnabled] = useState<boolean>(() => getPDFAutoDownloadEnabled());

    const toggleAutoDownload = () => {
        const newValue = !autoDownloadEnabled;
        setAutoDownloadEnabled(newValue);
        setPDFAutoDownloadEnabled(newValue);
    };

    useEffect(() => {
        const onStorage = (e: StorageEvent) => {
            if (e.key === PDF_AUTO_DOWNLOAD_KEY && e.newValue !== null) {
                setAutoDownloadEnabled(e.newValue === 'true');
            }
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    return {
        autoDownloadEnabled,
        toggleAutoDownload,
        setAutoDownloadEnabled: (enabled: boolean) => {
            setAutoDownloadEnabled(enabled);
            setPDFAutoDownloadEnabled(enabled);
        }
    };
}
