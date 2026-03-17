import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

interface MultiSelectProps {
  label: string;
  options: string[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}

export function MultiSelect({ options, selectedValues, onChange, placeholder = "Select options" }: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (option: string) => {
    onChange(selectedValues.includes(option)
      ? selectedValues.filter(v => v !== option)
      : [...selectedValues, option]);
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', height: 48, padding: '0 12px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', background: '#fff', border: '1px solid #E2E8F0',
          borderRadius: 8, fontSize: 13, color: selectedValues.length ? '#1A202C' : '#A0AEC0', cursor: 'pointer'
        }}
      >
        <span>{selectedValues.length > 0 ? `${selectedValues.length} region(s) selected` : placeholder}</span>
        <ChevronDown size={16} style={{ opacity: 0.5, flexShrink: 0 }} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
          background: '#fff', border: '1px solid #E2E8F0', borderRadius: 8,
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)', maxHeight: 256, overflowY: 'auto', marginTop: 4
        }}>
          {options.map(option => (
            <div
              key={option}
              onClick={() => toggle(option)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px',
                cursor: 'pointer', fontSize: 13,
                background: selectedValues.includes(option) ? '#EBF4FD' : 'transparent'
              }}
              onMouseEnter={e => { if (!selectedValues.includes(option)) (e.currentTarget as HTMLDivElement).style.background = '#F7FAFC'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = selectedValues.includes(option) ? '#EBF4FD' : 'transparent'; }}
            >
              <div style={{
                width: 16, height: 16, border: '2px solid', flexShrink: 0, borderRadius: 3,
                borderColor: selectedValues.includes(option) ? '#005EB8' : '#CBD5E0',
                background: selectedValues.includes(option) ? '#005EB8' : '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {selectedValues.includes(option) && <Check size={10} color="#fff" strokeWidth={3} />}
              </div>
              <span style={{ flex: 1 }}>{option}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
