import { useRef, useState } from 'react';
import type { Filter } from '../types/storefront';
import { clsx } from 'clsx';

interface FilterGroupProps {
  filter: Filter;
}
export function FilterGroup({ filter }: FilterGroupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  console.log('FilterGroup:', filter);

  return (
    <div className="collection-sidebar__group">
      <button
        type="button"
        className="collapsible-trigger collapsible-trigger-btn collapsible--auto-height tag-list__header"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="filter-content"
      >
        {filter.label}

        <span
          className="collapsible-trigger__icon collapsible-trigger__icon--open"
          role="presentation"
        >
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
        // data-collapsible-id="filter-availability"
        ref={contentRef}
        style={{
          height: isOpen ? `${contentRef.current?.scrollHeight ?? 0}px` : '0px',
        }}
        aria-hidden={!isOpen}
      >
        <div className="collapsible-content__inner">
          <ul className="no-bullets tag-list">
            {filter.values.map((value) => (
              <li className="tag" key={value.id}>
                <label className="text-label">
                  <input type="checkbox" name={filter.id} value={value.input} />
                  <span className="tag-checkbox"></span>
                  <span className="tag-text">{value.label}</span> ({value.count}
                  )
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
