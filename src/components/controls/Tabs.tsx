import type { KeyboardEvent, ReactNode } from 'react';

interface TabListProps<Id extends string> {
  /** Id prefix shared by the tabs and their panels, which ties each pair together. */
  group: string;
  label: string;
  tabs: readonly { id: Id; label: string }[];
  value: Id;
  onChange: (id: Id) => void;
  className?: string;
}

/** Tabs that open as they take focus, so the arrow keys move and select in one step. */
export function TabList<Id extends string>({
  group,
  label,
  tabs,
  value,
  onChange,
  className = '',
}: TabListProps<Id>) {
  const onKeyDown = (event: KeyboardEvent) => {
    const index = tabs.findIndex(({ id }) => id === value);
    const target = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const { id } = tabs[(target + tabs.length) % tabs.length];
    onChange(id);
    document.getElementById(`${group}-${id}`)?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className={`segmented ${className}`} onKeyDown={onKeyDown}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={`${group}-${tab.id}`}
          aria-controls={`${group}-${tab.id}-panel`}
          aria-selected={tab.id === value}
          tabIndex={tab.id === value ? 0 : -1}
          className="segment"
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

interface TabPanelProps {
  group: string;
  id: string;
  open: boolean;
  className: string;
  children: ReactNode;
}

/** Stays mounted while another tab is open, so nothing typed or chosen in it is lost. */
export function TabPanel({ group, id, open, className, children }: TabPanelProps) {
  return (
    <div
      id={`${group}-${id}-panel`}
      role="tabpanel"
      aria-labelledby={`${group}-${id}`}
      hidden={!open}
      className={open ? className : 'hidden'}
    >
      {children}
    </div>
  );
}
