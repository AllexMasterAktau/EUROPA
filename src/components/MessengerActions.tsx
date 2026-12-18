import React, { useState } from 'react';
import { MessageCircle, Send, Copy, Check, ExternalLink } from 'lucide-react';
import { MessengerSettings } from '../types/terminal';
import {
  buildTelegramUrl,
  buildWhatsappUrl,
  copyToClipboard,
} from '../utils/storage';

interface MessengerActionsProps {
  messengers: MessengerSettings;
  messageText: string;
  secondaryCopyLabel?: string;
  compact?: boolean;
}

export const MessengerActions: React.FC<MessengerActionsProps> = ({
  messengers,
  messageText,
  secondaryCopyLabel = 'Скопировать текст',
  compact = false,
}) => {
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleCopyForMax = async () => {
    const ok = await copyToClipboard(messageText);
    if (ok) {
      showToast('Текст скопирован — вставьте в чат MAX');
    } else {
      showToast('Откройте чат MAX и вставьте сообщение');
    }
  };

  const handleCopyText = async () => {
    const ok = await copyToClipboard(messageText);
    if (ok) {
      showToast('Текст сообщения скопирован в буфер обмена');
    }
  };

  const whatsappUrl = buildWhatsappUrl(messengers.whatsappPhone, messageText);
  const telegramUrl = buildTelegramUrl(messengers.telegramUsername, messageText);
  const maxUrl = messengers.maxProfileUrl?.trim() || 'https://max.ru/';

  return (
    <div className="space-y-2.5">
      <div
        className={`grid gap-2 ${
          compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        }`}
      >
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#284B55] hover:bg-[#1f3c44] text-white text-[13px] font-medium transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>WhatsApp</span>
        </a>

        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#284B55] hover:bg-[#1f3c44] text-white text-[13px] font-medium transition-colors whitespace-nowrap"
        >
          <Send className="w-4 h-4 shrink-0" />
          <span>Telegram</span>
        </a>

        <a
          href={maxUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleCopyForMax}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#B85C38] hover:bg-[#a14e2e] text-white text-[13px] font-medium transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          <span>MAX (текст в буфер)</span>
        </a>

        <button
          type="button"
          onClick={handleCopyText}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5E0D8] bg-white hover:bg-[#F7F5F2] text-[#1C1917] text-[13px] font-medium transition-colors whitespace-nowrap"
        >
          <Copy className="w-4 h-4 text-[#57534E] shrink-0" />
          <span>{secondaryCopyLabel}</span>
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#047857]/10 border border-[#047857]/30 text-[#047857] text-xs font-medium"
        >
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
