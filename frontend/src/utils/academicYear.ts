/**
 * Returns the default academic year used across the app.
 */
export function getCurrentAcademicYear(): string {
    return localStorage.getItem('academicYear') || '2026-27';
}

/**
 * Generate the list of selectable academic years.
 * Starts at 2025-26 (the earliest tracked year) and extends to a couple of
 * years past the current one.
 */
export function getAcademicYearOptions(): string[] {
    const START_YEAR = 2025;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const baseYear = month >= 3 ? year : year - 1;
    const endYear = Math.max(baseYear + 2, START_YEAR + 3);
    const years: string[] = [];
    for (let y = START_YEAR; y <= endYear; y++) {
        years.push(`${y}-${String(y + 1).slice(2)}`);
    }
    return years;
}

/**
 * Get current month label, e.g. "February 2026"
 */
export function getCurrentMonthLabel(): string {
    return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
