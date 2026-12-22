import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  light?: boolean;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, light = false }) => {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-2 text-sm">
      <Link
        to="/"
        className={`inline-flex items-center gap-1.5 transition-colors ${
          light
            ? 'text-[#E9E1D2]/80 hover:text-[#FAF9F6]'
            : 'text-[#777D77] hover:text-[#244A3C]'
        }`}
      >
        <Home className="h-3.5 w-3.5" />
        <span>Home</span>
      </Link>
      {items.map((item, index) => (
        <React.Fragment key={item.label}>
          <ChevronRight
            className={`h-3.5 w-3.5 ${light ? 'text-[#C5A46D]' : 'text-[#A8B9A1]'}`}
          />
          {item.to && index < items.length - 1 ? (
            <Link
              to={item.to}
              className={`transition-colors ${
                light
                  ? 'text-[#E9E1D2]/80 hover:text-[#FAF9F6]'
                  : 'text-[#777D77] hover:text-[#244A3C]'
              }`}
            >
              {item.label}
            </Link>
          ) : (
            <span
              className={`font-medium ${
                light ? 'text-[#FAF9F6]' : 'text-[#244A3C]'
              }`}
            >
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
