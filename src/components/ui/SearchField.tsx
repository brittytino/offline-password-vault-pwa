import React from 'react';
import { Search } from 'lucide-react';

const SearchField: React.FC<{ label: string; value: string; onChange: (value: string) => void }> = ({ label, value, onChange }) => (
  <div className="relative sm:w-64">
    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/60" aria-hidden="true" />
    <input type="search" aria-label={label} placeholder={label} className="field h-12 pl-10" value={value} onChange={(e) => onChange(e.target.value)} />
  </div>
);

export default SearchField;
