import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Headphones,
  MessageCircle,
  PhoneCall,
  Send,
  X,
} from 'lucide-react';
import { StoreBrand } from '../types';

interface FloatingQuickActionsProps {
  activeBrand: StoreBrand;
  onNotify: (msg: string) => void;
}

interface SupportMessage {
  id: string;
  sender: 'support' | 'user';
  text: string;
}

export function FloatingQuickActions({
  activeBrand,
  onNotify,
}: FloatingQuickActionsProps) {
  const [socialOpen, setSocialOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<SupportMessage[]>([
    {
      id: 'm1',
      sender: 'support',
      text: `Assalamu Alaikum! Welcome to ${
        activeBrand === 'techzone' ? 'TechZone' : 'FashionZone'
      } Support. How can we help with your order today?`,
    },
  ]);

  const brandName = activeBrand === 'techzone' ? 'TechZone' : 'FashionZone';

  const handleSendSupportMessage = (textToSend?: string) => {
    const content = (textToSend ?? draft).trim();
    if (!content) return;

    const userMsg: SupportMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: content,
    };

    let autoReply =
      'Thanks for reaching out! Our Dhaka support team has received your query and will reply shortly, or call +880 1700-000999.';
    if (content.toLowerCase().includes('delivery') || content.toLowerCase().includes('shipping')) {
      autoReply =
        'Inside Dhaka delivery takes 24–48 hours (free on orders over ৳999). Outside Dhaka takes 2–4 days.';
    } else if (content.toLowerCase().includes('bkash') || content.toLowerCase().includes('nagad') || content.toLowerCase().includes('payment')) {
      autoReply =
        'We accept bKash, Nagad, Rocket, Visa/Mastercard, and Cash on Delivery across Bangladesh.';
    } else if (content.toLowerCase().includes('return')) {
      autoReply =
        'Every order includes an easy 7-day return & replacement guarantee if the product is unused.';
    }

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: `s-${Date.now() + 1}`, sender: 'support', text: autoReply },
    ]);
    if (!textToSend) setDraft('');
  };

  const socialLinks = [
    {
      id: 'facebook',
      label: 'Facebook',
      bg: 'bg-[#1877F2] hover:bg-[#166FE5]',
      href: 'https://facebook.com',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 4v2.2H8v3h2.5V21h3z" />
        </svg>
      ),
    },
    {
      id: 'messenger',
      label: 'Messenger',
      bg: 'bg-gradient-to-tr from-[#0084FF] to-[#A033FF] hover:opacity-95',
      href: 'https://messenger.com',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.9 1.45 5.49 3.72 7.18V22l3.4-1.87c.9.25 1.87.38 2.88.38 5.52 0 10-4.14 10-9.26C22 6.14 17.52 2 12 2zm1 12.45-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72-5.47 5.8z" />
        </svg>
      ),
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      bg: 'bg-[#25D366] hover:bg-[#20BD5A]',
      href: 'https://wa.me/8801700000999',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M12.04 2a9.93 9.93 0 0 0-8.49 15.1L2 22l5.04-1.32A9.93 9.93 0 1 0 12.04 2zm5.79 14.08c-.24.68-1.4 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.02-1.31-4.99-4.35-5.14-4.55-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.27-.3.6-.38.8-.38h.58c.18 0 .43-.07.68.52.25.6.85 2.08.92 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.58.35.08.13.08.73-.16 1.4z" />
        </svg>
      ),
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      bg: 'bg-slate-900 hover:bg-slate-800',
      href: 'https://tiktok.com',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M16.6 5.82A4.27 4.27 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-1.84-2.48V9.77a5.72 5.72 0 1 0 4.93 5.63V9.13a7.33 7.33 0 0 0 4.28 1.37V7.41a4.28 4.28 0 0 1-3.22-1.59z" />
        </svg>
      ),
    },
  ];

  return (
    <>
      {/* Customer Support Mini Chat Panel */}
      <AnimatePresence>
        {supportOpen && (
          <motion.div
            key="support-panel"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="fixed right-4 bottom-40 md:bottom-24 z-50 w-[calc(100vw-2rem)] max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-violet-700 to-indigo-700 px-4 py-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                  <Headphones className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-display font-bold text-sm leading-tight">
                    {brandName} Customer Support
                  </p>
                  <p className="text-[11px] text-violet-100 inline-flex items-center gap-1">
                    <PhoneCall className="w-3 h-3" /> +880 1700-000999
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSupportOpen(false)}
                aria-label="Close customer support"
                className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 space-y-2.5 max-h-60 overflow-y-auto bg-slate-50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-violet-700 text-white rounded-br-xs'
                        : 'bg-white border border-slate-200 text-slate-700 rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Topics */}
            <div className="px-3.5 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto">
              {['Delivery time?', 'bKash / Nagad?', '7-day return?'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSendSupportMessage(q)}
                  className="px-2.5 py-1 rounded-md bg-violet-50 hover:bg-violet-100 text-violet-800 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendSupportMessage();
              }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask a question..."
                className="flex-1 h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:bg-white focus:border-violet-600"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-9 h-9 rounded-lg bg-violet-700 hover:bg-violet-800 text-white flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Two Stacked Floating Buttons at Bottom-Right */}
      <div className="fixed right-3.5 bottom-24 md:right-6 md:bottom-6 z-40 flex flex-col items-end gap-3">
        {/* Button 1 (Top): Customer Support */}
        <motion.button
          type="button"
          onClick={() => {
            setSocialOpen(false);
            setSupportOpen((prev) => !prev);
          }}
          aria-label="Customer Support"
          title="Customer Support"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.88 }}
          transition={{ type: 'spring', stiffness: 460, damping: 20 }}
          className={`w-12 h-12 rounded-full shadow-lg flex items-center justify-center text-white border-2 border-white transition-colors ${
            supportOpen
              ? 'bg-slate-900'
              : 'bg-gradient-to-br from-violet-700 to-indigo-700 hover:from-violet-600 hover:to-indigo-600'
          }`}
        >
          {supportOpen ? <X className="w-5 h-5" /> : <Headphones className="w-5 h-5" />}
        </motion.button>

        {/* Button 2 (Bottom): Social Hub with Animated 4 Icons (Facebook, Messenger, WhatsApp, TikTok) */}
        <div className="relative flex items-center justify-end">
          <AnimatePresence>
            {socialOpen && (
              <motion.div
                key="social-tray"
                initial={{ opacity: 0, x: 18, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 18, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 440, damping: 26 }}
                className="mr-3 flex items-center gap-2.5 p-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl"
              >
                {socialLinks.map((item, idx) => (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    title={item.label}
                    onClick={() => onNotify(`Opening ${brandName} on ${item.label}`)}
                    initial={{ opacity: 0, scale: 0.3, x: 16 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.3, x: 12 }}
                    transition={{
                      type: 'spring',
                      stiffness: 500,
                      damping: 22,
                      delay: idx * 0.045,
                    }}
                    whileHover={{ scale: 1.12, y: -2 }}
                    whileTap={{ scale: 0.88 }}
                    className={`w-10 h-10 rounded-full text-white flex items-center justify-center shadow-sm ${item.bg}`}
                  >
                    {item.icon}
                  </motion.a>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            onClick={() => {
              setSupportOpen(false);
              setSocialOpen((prev) => !prev);
            }}
            aria-label="Connect on Social Media"
            title="Facebook, Messenger, WhatsApp, TikTok"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.88 }}
            animate={{ rotate: socialOpen ? 90 : 0 }}
            transition={{ type: 'spring', stiffness: 460, damping: 20 }}
            className={`w-12 h-12 rounded-full shadow-lg flex items-center justify-center text-white border-2 border-white ${
              socialOpen
                ? 'bg-slate-900'
                : 'bg-gradient-to-br from-fuchsia-600 to-violet-700'
            }`}
          >
            {socialOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <MessageCircle className="w-5 h-5" />
            )}
          </motion.button>
        </div>
      </div>
    </>
  );
}
