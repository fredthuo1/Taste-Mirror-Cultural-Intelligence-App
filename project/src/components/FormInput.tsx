import React from 'react';
import { DivideIcon as LucideIcon } from 'lucide-react';

interface FormInputProps {
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
  error?: string;
  type?: 'input' | 'textarea';
  rows?: number;
  maxLength?: number;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  type = 'input',
  rows = 3,
  maxLength
}) => {
  const baseClasses = "w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200";
  const errorClasses = error ? "border-red-300 bg-red-50" : "border-gray-200";
  const textareaClasses = type === 'textarea' ? "resize-none" : "";

  return (
    <div>
      <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
        <Icon className="w-4 h-4 mr-1" />
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      {type === 'textarea' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          maxLength={maxLength}
          className={`${baseClasses} ${errorClasses} ${textareaClasses}`}
          required={required}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          className={`${baseClasses} ${errorClasses}`}
          required={required}
        />
      )}
      
      {maxLength && (
        <div className="flex justify-between items-center mt-1">
          <div className="text-xs text-gray-500">
            {error && <span className="text-red-500">{error}</span>}
          </div>
          <div className="text-xs text-gray-400">
            {value.length}/{maxLength}
          </div>
        </div>
      )}
      
      {!maxLength && error && (
        <div className="text-xs text-red-500 mt-1">{error}</div>
      )}
    </div>
  );
};