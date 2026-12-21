import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
    sidebarOpen: boolean;
    sidebarCollapsed: boolean;
    commandPaletteOpen: boolean;
    setSidebarOpen: (isOpen: boolean) => void;
    toggleSidebarCollapse: () => void;
    setCommandPaletteOpen: (isOpen: boolean) => void;
}

export const useUIStore = create<UIState>()(
    persist(
        (set) => ({
            sidebarOpen: false,
            sidebarCollapsed: false,
            commandPaletteOpen: false,
            setSidebarOpen: (isOpen) => set({ sidebarOpen: isOpen }),
            toggleSidebarCollapse: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
            setCommandPaletteOpen: (isOpen) => set({ commandPaletteOpen: isOpen }),
        }),
        {
            name: 'sfm-ui-storage', // key in localStorage
            partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }), // only persist sidebarCollapsed
        }
    )
);
