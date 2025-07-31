import React, { useState, useCallback } from 'react';
import { Minus, Plus } from 'lucide-react';
import { clsx } from 'clsx';

interface QuantityInputProps {
  name: string;
  initialValue?: number;
  value?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
}

export const QuantityInput: React.FC<QuantityInputProps> = ({
  name,
  initialValue = 0,
  value: controlledValue,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  disabled = false,
  className = '',
}) => {
  const [internalValue, setInternalValue] = useState(initialValue);

  // Determine the current value: use controlledValue if provided, otherwise use internal state
  const value = controlledValue !== undefined ? controlledValue : internalValue;

  const handleValueChange = useCallback(
    (newValue: number) => {
      // Clamp the value between min and max
      const clampedValue = Math.max(min, Math.min(max, newValue));

      if (onChange) {
        onChange(clampedValue);
      } else {
        setInternalValue(clampedValue);
      }
    },
    [min, max, onChange],
  );

  const increment = useCallback(() => {
    handleValueChange(value + step);
  }, [value, step, handleValueChange]);

  const decrement = useCallback(() => {
    handleValueChange(value - step);
  }, [value, step, handleValueChange]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      if (inputValue === '') {
        handleValueChange(min);
        return;
      }

      const numValue = parseInt(inputValue, 10);
      if (!isNaN(numValue)) {
        handleValueChange(numValue);
      }
    },
    [handleValueChange, min],
  );

  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && value < max;

  return (
    <div
      className={clsx(
        'inline-flex items-center border border-gray-300 bg-white transition-shadow duration-200',
        className,
      )}
    >
      <button
        type="button"
        onClick={decrement}
        disabled={!canDecrement}
        className={clsx(
          'flex items-center justify-center w-10 h-10 border-r border-gray-300 transition-all duration-200',
          {
            'text-gray-700 hover:bg-gray-50 hover:text-gray-900 active:bg-gray-100':
              canDecrement,
            'text-gray-300 cursor-not-allowed': !canDecrement,
          },
        )}
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>

      <input
        type="number"
        name={name}
        value={value}
        onChange={handleInputChange}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        className={clsx(
          'w-16 h-10 text-center border-none outline-none bg-transparent font-medium text-gray-900 focus:ring-2 focus:ring-blue-500 focus:ring-inset [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
          { 'cursor-not-allowed text-gray-400': disabled },
        )}
        aria-label="Quantity"
      />

      <button
        type="button"
        onClick={increment}
        disabled={!canIncrement}
        className={clsx(
          'flex items-center justify-center w-10 h-10 border-l border-gray-300 transition-all duration-200',
          {
            'text-gray-700 hover:bg-gray-50 hover:text-gray-900 active:bg-gray-100':
              canIncrement,
            'text-gray-300 cursor-not-allowed': !canIncrement,
          },
        )}
        aria-label="Increase quantity"
      >
        <Plus size={16} />
      </button>
    </div>
  );
};
