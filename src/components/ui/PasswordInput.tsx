import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  hint?: React.ReactNode;
  /** Extra buttons beside the reveal toggle. */
  extra?: React.ReactNode;
  onReveal?: (shown: boolean) => void;
}

const PasswordInput: React.FC<PasswordInputProps> = ({ label, hint, extra, onReveal, id, className, ...input }) => {
  const [shown, setShown] = useState(false);
  const auto = React.useId();
  const inputId = id ?? auto;

  return (
    <div>
      <label htmlFor={inputId} className="field-label">{label}</label>
      <div className="relative">
        <input
          id={inputId}
          type={shown ? 'text' : 'password'}
          autoComplete="off"
          className={`field ${extra ? 'pr-24' : 'pr-12'} ${shown ? 'font-mono' : ''} ${className ?? ''}`}
          {...input}
        />
        <div className="absolute inset-y-0 right-1 flex items-center">
          <button
            type="button"
            className="btn btn-ghost btn-sm h-10 w-10 px-0"
            aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-pressed={shown}
            onClick={() => {
              setShown(!shown);
              onReveal?.(!shown);
            }}
          >
            {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
          {extra}
        </div>
      </div>
      {hint && <div className="mt-1.5 text-sm">{hint}</div>}
    </div>
  );
};

export default PasswordInput;
