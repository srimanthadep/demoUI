
export const PDF_AUTO_DOWNLOAD_KEY = 'pdf_auto_download_enabled';

export const getPDFAutoDownloadEnabled = (): boolean => {
    const stored = localStorage.getItem(PDF_AUTO_DOWNLOAD_KEY);
    // Default to false if not set
    return stored === null ? false : stored === 'true';
};

export const setPDFAutoDownloadEnabled = (enabled: boolean): void => {
    localStorage.setItem(PDF_AUTO_DOWNLOAD_KEY, String(enabled));
};
