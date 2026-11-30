import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from 'lucide-react';

export interface AdminColumnOption {
  key: string;
  label: string;
  defaultVisible?: boolean;
}

export function useAdminTableColumns(storageKey: string, columns: AdminColumnOption[]) {
  const getDefaults = () => {
    const map: Record<string, boolean> = {};
    columns.forEach((col) => {
      map[col.key] = col.defaultVisible !== false;
    });
    return map;
  };

  const [visibleMap, setVisibleMap] = useState<Record<string, boolean>>(() => {
    const defaults = getDefaults();
    if (typeof window === 'undefined') return defaults;
    try {
      const saved = window.localStorage.getItem(`achenacidade_cols_${storageKey}`);
      if (!saved) return defaults;
      const parsed = JSON.parse(saved) as Record<string, boolean>;
      return { ...defaults, ...parsed };
    } catch {
      return defaults;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(`achenacidade_cols_${storageKey}`, JSON.stringify(visibleMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, visibleMap]);

  const toggleColumn = (key: string) => {
    setVisibleMap((prev) => ({
      ...prev,
      [key]: !(prev[key] !== false),
    }));
  };

  const resetColumns = () => {
    setVisibleMap(getDefaults());
  };

  const isVisible = (key: string) => visibleMap[key] !== false;

  return { visibleMap, isVisible, toggleColumn, resetColumns };
}

interface AdminTableColumnPickerProps {
  columns: AdminColumnOption[];
  visibleMap: Record<string, boolean>;
  onToggle: (key: string) => void;
  onReset: () => void;
}

export const AdminTableColumnPicker: React.FC<AdminTableColumnPickerProps> = ({
  columns,
  visibleMap,
  onToggle,
  onReset,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const visibleCount = columns.filter((col) => visibleMap[col.key] !== false).length;

  return (
    <div className="mb-2.5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-t-xl rounded-b-xl border text-xs font-bold transition cursor-pointer ${
            isOpen
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white rounded-b-none'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
          <span>Opções de Tela · Colunas ({visibleCount}/{columns.length})</span>
          {isOpen ? (
            <ChevronUp className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
          )}
        </button>
      </div>

      {isOpen && (
        <div className="p-3.5 rounded-b-2xl rounded-tl-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Colunas visíveis na tabela
            </span>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Mostrar todas padrão</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {columns.map((col) => {
              const checked = visibleMap[col.key] !== false;
              return (
                <label
                  key={col.key}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer select-none transition ${
                    checked
                      ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(col.key)}
                    className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span>{col.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
