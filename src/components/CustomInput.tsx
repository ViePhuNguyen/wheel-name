// React import removed - not needed with new JSX transform
import { Mail, Key, BadgeCheck } from 'lucide-react';

interface CustomInputProps {
  type?: 'text' | 'email' | 'password';
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  icon?: 'mail' | 'key' | 'badge';
  label?: string;
  error?: string;
  helper?: string;
  disabled?: boolean;
}

export function CustomInput({
  type = 'text',
  placeholder,
  value,
  onChange,
  icon,
  label,
  error,
  helper,
  disabled = false
}: CustomInputProps) {
  const Icon = icon === 'mail' ? Mail : icon === 'key' ? Key : icon === 'badge' ? BadgeCheck : null;

  return (
    <div className="w-full">
      {label && (
        <label className="block mb-2 text-heading">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-sub">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={`
            w-full px-4 py-3 rounded-xl border-2 transition-all
            ${Icon ? 'pl-12' : ''}
            ${error
              ? 'border-error bg-red-50 focus:border-error focus:ring-4 focus:ring-error/10'
              : 'border-border bg-input-background focus:border-primary focus:ring-4 focus:ring-primary/10'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            outline-none
          `}
        />
      </div>
      {(error || helper) && (
        <p className={`mt-2 ${error ? 'text-error' : 'text-sub'}`}>
          {error || helper}
        </p>
      )}
    </div>
  );
}
