import { useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Global keyboard shortcuts for POS (web only).
 * Ignores browser-reserved keys (F5, F11, F12, Ctrl+R).
 */
export default function usePosHotkeys(handlers = {}, enabled = true) {
  useEffect(() => {
    if (!enabled || Platform.OS !== 'web' || typeof window === 'undefined') {
      return undefined;
    }

    const onKeyDown = (event) => {
      const key = event.key;
      const lower = typeof key === 'string' ? key.toLowerCase() : '';
      const target = event.target;
      const tag = target && target.tagName ? target.tagName.toUpperCase() : '';
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        (target && target.isContentEditable);

      // Ignore browser reserved keys
      if (key === 'F5' || key === 'F11' || key === 'F12') return;
      if ((event.ctrlKey || event.metaKey) && lower === 'r') return;

      // Ctrl+Enter / Cmd+Enter -> process sale even from input
      if ((event.ctrlKey || event.metaKey) && key === 'Enter') {
        if (handlers.onSubmitSale) {
          event.preventDefault();
          handlers.onSubmitSale();
        }
        return;
      }

      // Function keys work anywhere
      if (key === 'F1') {
        event.preventDefault();
        handlers.onToggleHelp?.();
        return;
      }
      if (key === 'F2') {
        event.preventDefault();
        handlers.onFocusSearch?.();
        return;
      }
      if (key === 'F3') {
        event.preventDefault();
        handlers.onCycleUnit?.();
        return;
      }
      if (key === 'F4') {
        event.preventDefault();
        handlers.onEditPrice?.();
        return;
      }
      if (key === 'F6') {
        event.preventDefault();
        handlers.onCycleReceiptType?.();
        return;
      }
      if (key === 'F7') {
        event.preventDefault();
        handlers.onCyclePaymentMethod?.();
        return;
      }
      if (key === 'F8') {
        event.preventDefault();
        handlers.onFocusDiscount?.();
        return;
      }
      if (key === 'F9') {
        event.preventDefault();
        handlers.onFocusReceived?.();
        return;
      }
      if (key === 'F10') {
        event.preventDefault();
        handlers.onSubmitSale?.();
        return;
      }
      if (key === 'Escape') {
        if (handlers.onEscape) {
          event.preventDefault();
          handlers.onEscape();
        }
        return;
      }

      // Arrows & Enter when search dropdown is active
      if (handlers.isSearchDropdownOpen && handlers.isSearchFocused) {
        if (key === 'ArrowDown') {
          event.preventDefault();
          handlers.onSearchNext?.();
          return;
        }
        if (key === 'ArrowUp') {
          event.preventDefault();
          handlers.onSearchPrev?.();
          return;
        }
        if (key === 'Enter') {
          event.preventDefault();
          handlers.onSearchSelect?.();
          return;
        }
      }

      // Shortcuts below only run when NOT typing inside an input
      if (isTyping) return;

      if (key === '/') {
        event.preventDefault();
        handlers.onFocusSearch?.();
      } else if (key === 'ArrowDown') {
        event.preventDefault();
        handlers.onCartNext?.();
      } else if (key === 'ArrowUp') {
        event.preventDefault();
        handlers.onCartPrev?.();
      } else if (key === '+' || key === '=' || key === 'ArrowRight') {
        event.preventDefault();
        handlers.onQtyInc?.();
      } else if (key === '-' || key === 'ArrowLeft') {
        event.preventDefault();
        handlers.onQtyDec?.();
      } else if (key === 'Delete' || key === 'Backspace') {
        event.preventDefault();
        handlers.onRemoveLine?.();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, handlers]);
}
