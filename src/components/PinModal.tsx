import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface PinModalProps {
  open: boolean;
  expectedPin: string;
  onSuccess: () => void;
  onClose: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  open,
  expectedPin,
  onSuccess,
  onClose,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setPin('');
      setError('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === expectedPin.trim()) {
      onSuccess();
    } else {
      setError('Неверный PIN-код. Проверьте ввод и повторите.');
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="w-full max-w-sm bg-white border border-[#E5E0D8] rounded-lg p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h2 id="pin-modal-title" className="text-base font-semibold text-[#1C1917]">
              Вход в настройки терминала
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">
              Локальный режим редактирования (браузер)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2]"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-pin-input"
              className="block text-xs font-medium text-[#1C1917] mb-1.5"
            >
              PIN-код
            </label>
            <input
              ref={inputRef}
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError('');
              }}
              placeholder="Введите PIN-код"
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-sm font-mono-num text-[#1C1917] focus:outline-none focus:border-[#284B55] focus:bg-white"
            />
            {error && (
              <p className="text-xs text-[#BE123C] mt-1.5" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-[#E5E0D8] text-xs font-medium text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2]"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#284B55] text-white text-xs font-medium hover:bg-[#1f3c44] transition-colors"
            >
              Открыть
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
