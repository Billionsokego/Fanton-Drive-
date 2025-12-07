
import React, { useEffect, useRef } from 'react';

export interface MenuItem {
  label: string;
  action: () => void;
  disabled?: boolean;
  isDestructive?: boolean;
}

interface ContextMenuProps {
  items: MenuItem[];
  position: { x: number; y: number };
  onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ items, position, onClose }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            onClose();
        }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  // Adjust position to keep menu within viewport
  const getMenuPosition = () => {
      const menuHeight = menuRef.current?.offsetHeight || 150;
      const menuWidth = menuRef.current?.offsetWidth || 150;
      let { x, y } = position;

      if (y + menuHeight > window.innerHeight) {
          y = window.innerHeight - menuHeight - 10;
      }
      if (x + menuWidth > window.innerWidth) {
          x = window.innerWidth - menuWidth - 10;
      }
      return { top: y, left: x };
  }

  return (
    <div
      ref={menuRef}
      style={getMenuPosition()}
      className="fixed z-50 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 border border-border-light dark:border-border-dark animate-fade-in-fast"
      role="menu"
      aria-orientation="vertical"
    >
      {items.map((item, index) => (
        <button
          key={index}
          onClick={() => {
            if (!item.disabled) {
              item.action();
              onClose();
            }
          }}
          disabled={item.disabled}
          className={`w-full text-left px-4 py-2 text-sm transition-colors focus:outline-none focus-visible:bg-gray-100 dark:focus-visible:bg-gray-700
            ${item.isDestructive ? 'text-red-600 dark:text-red-500' : 'text-text-light-primary dark:text-text-dark-primary'}
            ${item.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}
          `}
          role="menuitem"
        >
          {item.label}
        </button>
      ))}
      <style>{`
        @keyframes fade-in-fast {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-fast {
          animation: fade-in-fast 0.1s ease-out forwards;
        }
      `}</style>
    </div>
  );
};