import { useEffect, useRef, useState } from 'react';
import type { Filter } from '../types/storefront';
import { clsx } from 'clsx';
import type { FilterValue } from '../types/storefront';
import { useFilters } from '../hooks/useFilters';

interface FilterGroupProps {
  filter: Filter;
  isPanelOpen?: boolean;
}
export function FilterGroup({ filter, isPanelOpen }: FilterGroupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [height, setHeight] = useState('0px');
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isPanelOpen) {
      setHeight(isOpen ? `${contentRef.current?.scrollHeight ?? 0}px` : '0px');
    }
  }, [isOpen, isPanelOpen]);

  return (
    <div>
      <div className="collection-sidebar__group">
        <button
          type="button"
          className="collapsible-trigger collapsible-trigger-btn collapsible--auto-height tag-list__header"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="filter-content"
        >
          {filter.label}
          <span className="collapsible-trigger__icon" role="presentation">
            <svg
              aria-hidden="true"
              focusable="false"
              role="presentation"
              className="icon icon--wide icon-chevron-down"
              viewBox="0 0 28 16"
              style={{
                transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            >
              <path
                d="M1.57 1.59l12.76 12.77L27.1 1.59"
                strokeWidth="2"
                stroke="#000"
                fill="none"
                fillRule="evenodd"
              ></path>
            </svg>
          </span>
        </button>
        <div
          id="filter-content"
          className={clsx('collapsible-content collapsible-content--sidebar', {
            'is-open': isOpen,
          })}
          ref={contentRef}
          style={{
            height,
          }}
          aria-hidden={!isOpen}
        >
          <div className="collapsible-content__inner">
            <ul className="no-bullets tag-list">
              {filter.values.map((value) => (
                <li className="tag" key={value.id}>
                  <FilterCheckbox filter={filter} value={value} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterCheckbox({
  filter,
  value,
}: {
  filter: Filter;
  value: FilterValue;
}) {
  const { appliedFilters, toggleFilter } = useFilters();
  const isChecked = appliedFilters.some((f) => f.id === value.id);

  const handleChange = () => {
    toggleFilter(value);
  };

  return (
    <label className="text-label">
      <input
        type="checkbox"
        name={filter.id}
        value={value.input}
        checked={isChecked}
        onChange={handleChange}
      />
      <span className="tag-checkbox"></span>
      <span className="tag-text">{value.label}</span> ({value.count})
    </label>
  );
}
