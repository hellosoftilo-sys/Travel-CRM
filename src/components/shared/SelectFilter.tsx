'use client';

import { useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export interface SelectFilterOption {
  label: string;
  value: string;
}

interface SelectFilterProps {
  paramName: string;
  label?: string;
  placeholder?: string;
  options: SelectFilterOption[];
  className?: string;
}

export function SelectFilter({
  paramName,
  label,
  placeholder = 'All',
  options,
  className = '',
}: SelectFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentValue = searchParams.get(paramName) ?? '';

  const handleChange = (newValue: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newValue) {
      params.set(paramName, newValue);
    } else {
      params.delete(paramName);
    }
    params.set('page', '1');

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <div className={`flex w-full items-center gap-2 sm:w-auto ${className}`}>
      {label && (
        <span className="whitespace-nowrap text-xs font-medium text-gray-500">
          {label}
        </span>
      )}
      <select
        value={currentValue}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value)}
        className={`h-9.5 w-full rounded-xl border px-3 py-1.5 text-xs transition focus:border-[#1E1B4B] focus:outline-none sm:w-auto sm:text-sm ${
          currentValue
            ? 'border-[#1E1B4B] bg-[#EEF2FF] font-semibold text-[#1E1B4B]'
            : 'border-gray-200 bg-white text-gray-700'
        }`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default SelectFilter;
