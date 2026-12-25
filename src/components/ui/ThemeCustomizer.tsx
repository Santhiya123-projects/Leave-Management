import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Check, Moon, Palette, RotateCcw, Sun, X } from 'lucide-react';
import { PRIMARY_COLOR_PRESETS, SECONDARY_COLOR_PRESETS } from '@/src/data/seedData';
import { useCampus } from '@/src/lib/store';
import { useDialogFocus } from '@/src/lib/useDialogFocus';

interface ThemeCustomizerProps {
  open: boolean;
  onClose: () => void;
}

export function ThemeCustomizer({ open, onClose }: ThemeCustomizerProps) {
  const { theme, setThemeMode, setPrimaryColor, setSecondaryColor, resetDemoData } = useCampus();
  const panelRef = useRef<HTMLElement>(null);
  useDialogFocus(open, panelRef);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Appearance Settings"
      className="fixed inset-0 z-[70] h-dvh w-full flex justify-end bg-slate-950/45 backdrop-blur-xs no-print"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        ref={panelRef}
        className="w-full max-w-xs h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-accent-primary" />
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
              Appearance Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appearance settings"
            className="sc-btn-icon p-1.5 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6 overflow-y-auto flex-1">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
              Color Mode
            </p>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                className={`sc-btn py-2 px-3 rounded-lg text-xs whitespace-nowrap ${
                  theme.mode === 'light'
                    ? 'sc-btn-tab-active'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700/60'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                Light Mode
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                className={`sc-btn py-2 px-3 rounded-lg text-xs whitespace-nowrap ${
                  theme.mode === 'dark'
                    ? 'sc-btn-tab-active'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700/60'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                Dark Mode
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
              Primary Color
            </p>
            <div className="space-y-2">
              {PRIMARY_COLOR_PRESETS.map((preset) => {
                const active = theme.primaryId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPrimaryColor(preset.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
                      active
                        ? 'border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-[#4169E1]/50 hover:bg-[#F1EDFF]/50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border border-black/10"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                        {preset.name}
                      </span>
                    </span>
                    {active && <Check className="w-4 h-4 text-slate-900 dark:text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
              Secondary Color
            </p>
            <div className="grid grid-cols-5 gap-2">
              {SECONDARY_COLOR_PRESETS.map((preset) => {
                const active = theme.secondaryId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSecondaryColor(preset.id)}
                    title={preset.name}
                    aria-label={`Set secondary color to ${preset.name}`}
                    className={`h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 ${
                      active ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-105 shadow-md' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  >
                    {active && <Check className="w-4 h-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
              Preferences and demo records are saved automatically in your browser localStorage.
            </p>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                onClose();
              }}
              className="sc-btn sc-btn-warning w-full py-2.5 px-4 rounded-xl text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Sample Data
            </button>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
