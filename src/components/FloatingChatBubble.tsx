import { type FormEvent, useEffect, useRef, useState } from 'react';

interface ChatMessage {
  sender: 'bot' | 'user';
  text: string;
  action?: 'booking' | 'whatsapp' | 'location';
}

interface FloatingChatBubbleProps {
  hidden?: boolean;
  onOpenBooking?: () => void;
}

interface IWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onstart: () => void;
  onresult: (event: SpeechRecognitionEventInstance) => void;
  onerror: () => void;
  onend: () => void;
}

interface SpeechRecognitionEventInstance {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

type BubbleEmotion = 'happy' | 'angry' | 'sad' | 'curious' | 'speaking';

export function FloatingChatBubble({ hidden = false, onOpenBooking }: FloatingChatBubbleProps) {
  const [open, setOpen] = useState<boolean>(false);
  const [paused, setPaused] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [emotion, setEmotion] = useState<BubbleEmotion>('happy');
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [driftOffset, setDriftOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [eyeLook, setEyeLook] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [voiceMuted, setVoiceMuted] = useState<boolean>(false);

  const isDraggingRef = useRef<boolean>(false);
  const hasMovedRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number; startX: number; startY: number }>({ x: 0, y: 0, startX: 0, startY: 0 });

  const [input, setInput] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voicePromptActive, setVoicePromptActive] = useState<boolean>(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'bot',
      text: "Hello! I'm your Greenspace AI landscaping guide. Ask me anything about Kampala yard care, seasonal schedules, or let's book your visit!",
      action: 'booking',
    },
  ]);
  const [isTyping, setIsTyping] = useState<boolean>(false);

  const bubbleRef = useRef<HTMLButtonElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  // Pupil gaze tracking mouse cursor across the screen
  useEffect(() => {
    if (open || hidden) return;

    const onPointerMove = (e: PointerEvent) => {
      const el = bubbleRef.current;
      if (!el || isDraggingRef.current) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < 150 && !isHovered) {
        setEmotion('curious');
      } else if (!isHovered && emotion === 'curious') {
        setEmotion('happy');
      }

      const maxGaze = 4.5;
      const angle = Math.atan2(dy, dx);
      const intensity = Math.min(dist / 260, 1);
      setEyeLook({
        x: Math.cos(angle) * maxGaze * intensity,
        y: Math.sin(angle) * maxGaze * intensity,
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [open, hidden, isHovered, emotion]);

  // Continuous organic drift around current position (whether default or dragged & dropped)
  useEffect(() => {
    if (open || hidden) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (!paused && !isDraggingRef.current) {
        const t = (now - start) * 0.001;
        const dx = Math.sin(t * 0.72) * 18 + Math.cos(t * 0.35) * 8;
        const dy = Math.sin(t * 1.1) * 12 - 5;
        setDriftOffset({ x: dx, y: dy });
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, hidden, paused]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      chatInputRef.current?.focus();
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isTyping]);

  if (hidden) return null;

  const handlePointerDown = (e: React.PointerEvent) => {
    if (open) return;
    isDraggingRef.current = true;
    hasMovedRef.current = false;
    setPaused(true);
    setEmotion('angry');
    const rect = bubbleRef.current?.getBoundingClientRect();
    const currentX = rect ? rect.left : window.innerWidth - 88;
    const currentY = rect ? rect.top : window.innerHeight - 88;
    dragStartRef.current = { x: e.clientX, y: e.clientY, startX: currentX, startY: currentY };
    try {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 5) {
      hasMovedRef.current = true;
    }

    const newX = dragStartRef.current.startX + dx;
    const newY = dragStartRef.current.startY + dy;

    if (dist > 160) {
      setEmotion('sad');
    } else {
      setEmotion('angry');
    }

    setPos({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setPaused(false);
    setEmotion('happy');
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  const speakBotReply = (text: string) => {
    if (voiceMuted || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/[*_#📍✓]/g, '');
      const utter = new SpeechSynthesisUtterance(clean);
      utter.rate = 1.05;
      utter.pitch = 1.0;
      window.speechSynthesis.speak(utter);
    } catch {}
  };

  const handleToggleVoice = () => {
    if (isListening || voicePromptActive) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsListening(false);
      setVoicePromptActive(false);
      return;
    }

    setVoicePromptActive(true);
    const win = window as unknown as IWindow;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const recognition = new SpeechRec();
        recognition.lang = 'en-US';
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setIsListening(true);
        };
        recognition.onresult = (event: SpeechRecognitionEventInstance) => {
          const results = event.results;
          const transcript = results[0]?.[0]?.transcript || '';
          if (transcript) {
            setInput(transcript);
            setIsListening(false);
            setVoicePromptActive(false);
            sendMessage(transcript, true);
          }
        };
        recognition.onerror = () => {
          setIsListening(false);
        };
        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        setIsListening(false);
      }
    } else {
      setIsListening(false);
    }
  };

  const generateIntelligentResponse = (userInput: string): { reply: string; action?: 'booking' | 'whatsapp' | 'location' } => {
    const lower = userInput.toLowerCase();

    if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey') || lower.includes('greetings')) {
      return {
        reply: "Hello! I'm your Greenspace AI landscaping consultant. What outdoor transformation are you envisioning for your property today?",
        action: 'booking',
      };
    } else if (lower.includes('book') || lower.includes('schedule') || lower.includes('visit') || lower.includes('appointment')) {
      return {
        reply: "You can schedule a walkthrough visit in seconds! Our onboarding wizard lets you select your services, pin your live location, and send your request straight to our dispatch team.",
        action: 'booking',
      };
    } else if (lower.includes('price') || lower.includes('cost') || lower.includes('rate') || lower.includes('quote') || lower.includes('how much')) {
      return {
        reply: "Our pricing is transparent and based on yard dimensions (Small <3k sq ft, Standard 3k–6k sq ft, or Large Estate) and your chosen services. Everything includes green waste haulage and our 48-hour Touch-Up Guarantee.",
        action: 'booking',
      };
    } else if (lower.includes('locat') || lower.includes('where') || lower.includes('kampala') || lower.includes('address') || lower.includes('area') || lower.includes('neighborhood')) {
      return {
        reply: "Our headquarters is at Old Kira Rd, Kampala. Our uniformed crews service properties across Bukoto, Kololo, Nakasero, Naguru, Ntinda, Muyenga, Munyonyo, and Lubowa, starting at 7:00 AM Monday–Saturday.",
        action: 'location',
      };
    } else if (lower.includes('whatsapp') || lower.includes('contact') || lower.includes('phone') || lower.includes('call') || lower.includes('number')) {
      return {
        reply: "You can chat directly with our Kampala crew lead on WhatsApp at +256 772 897766 or phone us for instant walkthrough inquiries.",
        action: 'whatsapp',
      };
    } else if (lower.includes('waste') || lower.includes('clipping') || lower.includes('debris') || lower.includes('cleanup') || lower.includes('haul') || lower.includes('trash')) {
      return {
        reply: "100% of cut grass, hedge trimmings, pruned branches, and organic debris are bagged and hauled away for composting before our crew packs up.",
      };
    } else if (lower.includes('guarantee') || lower.includes('insur') || lower.includes('safe') || lower.includes('trust') || lower.includes('quality')) {
      return {
        reply: "Every Greenspace visit is fully insured and covered by our 48-hour Touch-Up Guarantee. If any border or hedge isn't razor-sharp, our crew returns free of charge.",
      };
    } else if (lower.includes('mow') || lower.includes('grass') || lower.includes('turf') || lower.includes('sod') || lower.includes('lawn')) {
      return {
        reply: "We specialize in precision striped lawn mowing, crisp steel edging, and new turfgrass installation (including drought-hardy Paspalum and Bermuda grass tailored for Uganda's climate).",
        action: 'booking',
      };
    } else if (lower.includes('wall') || lower.includes('stone') || lower.includes('moss') || lower.includes('pressure') || lower.includes('wash')) {
      return {
        reply: "Our high-pressure rotary washes gently strip algae, lichen, and red-dust stains from basalt stone retaining walls and flagstone pavers without damaging masonry joints.",
        action: 'booking',
      };
    } else if (lower.includes('hedge') || lower.includes('bush') || lower.includes('shrub') || lower.includes('topiary') || lower.includes('prun') || lower.includes('tree')) {
      return {
        reply: "Our crew shears boxwood hedges into razor-sharp architectural lines and provides certified tree crown reduction to allow natural sunlight onto your lawn.",
        action: 'booking',
      };
    } else if (lower.includes('season') || lower.includes('rain') || lower.includes('dry') || lower.includes('weather')) {
      return {
        reply: "In Kampala's wet seasons (March–May and Sept–Nov), rapid grass growth benefits from bi-weekly mowing and drainage bed checks. In dry months, mulching and turf conditioning keep lawns vibrant.",
      };
    } else {
      return {
        reply: "That sounds like a great enhancement for your property. Whether it's lawn striping, stone washing, or hedge sculpting, our Kampala team has you covered. Would you like to schedule a visit?",
        action: 'booking',
      };
    }
  };

  const sendMessage = (text: string, spoken = false) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const { reply, action: actionType } = generateIntelligentResponse(trimmed);

    setMessages((prev) => [...prev, { sender: 'user', text: trimmed }]);
    setInput('');
    setIsTyping(true);

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    replyTimerRef.current = window.setTimeout(() => {
      replyTimerRef.current = null;
      setIsTyping(false);
      setMessages((prev) => [...prev, { sender: 'bot', text: reply, action: actionType }]);
      if (spoken || !voiceMuted) {
        speakBotReply(reply);
      }
    }, 260);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const renderEmotionFace = () => {
    const lookX = eyeLook.x;
    const lookY = eyeLook.y;

    if (emotion === 'angry') {
      return (
        <>
          <path d="M 72 86 Q 92 102 112 86" stroke="#0c100e" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M 144 86 Q 164 102 184 86" stroke="#0c100e" strokeWidth="8" strokeLinecap="round" fill="none" />
          <ellipse cx="92" cy="122" rx="18" ry="22" fill="#eff3f1" stroke="#0c100e" strokeWidth="5" />
          <circle cx={92 + lookX} cy={122 + lookY} r="8" fill="#101511" />
          <ellipse cx="164" cy="122" rx="18" ry="22" fill="#eff3f1" stroke="#0c100e" strokeWidth="5" />
          <circle cx={164 + lookX} cy={122 + lookY} r="8" fill="#101511" />
          <path d="M 108 168 Q 128 160 148 168" stroke="#0c100e" strokeWidth="7" strokeLinecap="round" fill="none" />
        </>
      );
    }
    if (emotion === 'sad') {
      return (
        <>
          <path d="M 72 98 Q 92 110 112 98" stroke="#0c100e" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M 144 98 Q 164 110 184 98" stroke="#0c100e" strokeWidth="8" strokeLinecap="round" fill="none" />
          <ellipse cx="92" cy="124" rx="18" ry="20" fill="#eff3f1" stroke="#0c100e" strokeWidth="5" />
          <circle cx={92 + lookX} cy={126 + lookY} r="7" fill="#101511" />
          <ellipse cx="164" cy="124" rx="18" ry="20" fill="#eff3f1" stroke="#0c100e" strokeWidth="5" />
          <circle cx={164 + lookX} cy={126 + lookY} r="7" fill="#101511" />
          <path d="M 104 172 Q 128 158 152 172" stroke="#0c100e" strokeWidth="7" strokeLinecap="round" fill="none" />
        </>
      );
    }
    if (emotion === 'curious') {
      return (
        <>
          <path d="M 72 84 Q 92 72 112 84" stroke="#0c100e" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M 144 92 Q 164 92 184 92" stroke="#0c100e" strokeWidth="8" strokeLinecap="round" fill="none" />
          <ellipse cx="92" cy="122" rx="19" ry="23" fill="#eff3f1" stroke="#0c100e" strokeWidth="5" />
          <circle cx={92 + lookX} cy={122 + lookY} r="9" fill="#101511" />
          <ellipse cx="164" cy="122" rx="18" ry="22" fill="#eff3f1" stroke="#0c100e" strokeWidth="5" />
          <circle cx={164 + lookX} cy={122 + lookY} r="8" fill="#101511" />
          <circle cx="128" cy="166" r="8" fill="#0c100e" />
        </>
      );
    }
    // Happy & friendly
    return (
      <>
        <path d="M 72 92 Q 92 78 112 92" stroke="#0c100e" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M 144 92 Q 164 78 184 92" stroke="#0c100e" strokeWidth="8" strokeLinecap="round" fill="none" />
        <ellipse cx="92" cy="122" rx="18" ry="22" fill="#eff3f1" stroke="#0c100e" strokeWidth="5" />
        <circle cx={92 + lookX} cy={122 + lookY} r="8" fill="#101511" />
        <circle cx={89 + lookX} cy={119 + lookY} r="2.5" fill="#c2f05f" />
        <ellipse cx="164" cy="122" rx="18" ry="22" fill="#eff3f1" stroke="#0c100e" strokeWidth="5" />
        <circle cx={164 + lookX} cy={122 + lookY} r="8" fill="#101511" />
        <circle cx={161 + lookX} cy={119 + lookY} r="2.5" fill="#c2f05f" />
        <path d="M 104 162 Q 128 182 152 162" stroke="#0c100e" strokeWidth="7" strokeLinecap="round" fill="none" />
      </>
    );
  };

  const bubbleStyle: React.CSSProperties = pos
    ? {
        position: 'fixed',
        left: `${pos.x + driftOffset.x}px`,
        top: `${pos.y + driftOffset.y}px`,
        right: 'auto',
        bottom: 'auto',
      }
    : {
        transform: `translate3d(${driftOffset.x}px, ${driftOffset.y}px, 0)`,
      };

  if (!open) {
    return (
      <button
        ref={bubbleRef}
        type="button"
        className="ai-bubble-float"
        aria-label="Open Greenspace AI assistant (Drag to move, click to chat)"
        style={bubbleStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onMouseEnter={() => {
          setPaused(true);
          setIsHovered(true);
          setEmotion('curious');
        }}
        onMouseLeave={() => {
          setPaused(false);
          setIsHovered(false);
          if (!isDraggingRef.current) setEmotion('happy');
        }}
        onClick={() => {
          if (!hasMovedRef.current) {
            setOpen(true);
          }
        }}
      >
        <span className="ai-drop-shine" aria-hidden="true" />
        <span className="ai-drop-caustic" aria-hidden="true" />
        <svg className="ai-drop-icon" width="34" height="34" viewBox="0 0 256 256" fill="none" aria-hidden="true">
          {renderEmotionFace()}
        </svg>
        <span className="ai-drop-badge" aria-hidden="true">AI</span>
      </button>
    );
  }

  return (
    <section
      className="chat-panel"
      role="dialog"
      aria-modal="false"
      aria-label="Greenspace AI Assistant"
    >
      <div className="chat-panel-header">
        <div className="onboarding-brand-head">
          <span className="brand-logo-wrap brand-logo-sm">
            <img
              src="/assets/aistudio/image_ce5af6ac.png"
              alt=""
              referrerPolicy="no-referrer"
              className="brand-logo-img"
              width={26}
              height={26}
            />
          </span>
          <span className="chat-panel-title">Greenspace AI Assistant</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            aria-label={voiceMuted ? 'Unmute voice' : 'Mute voice'}
            title={voiceMuted ? 'Voice is muted. Click to unmute' : 'Voice is active. Click to mute'}
            onClick={() => setVoiceMuted((prev) => !prev)}
            style={{ width: '30px', height: '30px', fontSize: '13px' }}
          >
            {voiceMuted ? '🔇' : '🔊'}
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close AI assistant"
            onClick={() => setOpen(false)}
          >
            <svg width="17" height="17" viewBox="0 0 256 256" fill="none" aria-hidden="true">
              <line x1="200" y1="56" x2="56" y2="200" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
              <line x1="200" y1="200" x2="56" y2="56" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <div className="chat-body">
        <div className="chat-messages" data-lenis-prevent>
          {messages.map((msg, i) => (
            <div key={i} className={`chat-msg ${msg.sender === 'bot' ? 'is-bot' : 'is-user'}`}>
              <p>{msg.text}</p>
              {msg.action === 'booking' && onOpenBooking && (
                <div style={{ marginTop: '10px' }}>
                  <button
                    type="button"
                    className="btn btn-lime btn-sm"
                    onClick={() => {
                      setOpen(false);
                      onOpenBooking();
                    }}
                  >
                    Open Schedule Visit
                  </button>
                </div>
              )}
              {msg.action === 'whatsapp' && (
                <div style={{ marginTop: '10px' }}>
                  <a
                    href="https://wa.me/256772897766?text=Hello%20Greenspace%20Homes,%20I%20would%20like%20to%20schedule%20a%20visit."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost btn-sm"
                  >
                    Message WhatsApp
                  </a>
                </div>
              )}
            </div>
          ))}
          {isTyping && (
            <div className="chat-msg is-bot chat-typing" aria-label="Assistant is typing">
              <span />
              <span />
              <span />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-quick-topics">
          {['Book Visit', 'Services & Pricing', 'Kampala Location', 'WhatsApp Dispatch', 'Seasonal Advice'].map((topic) => (
            <button
              key={topic}
              type="button"
              className="topic-btn"
              onClick={() => {
                if (topic === 'Book Visit' && onOpenBooking) {
                  setOpen(false);
                  onOpenBooking();
                } else {
                  sendMessage(topic);
                }
              }}
            >
              {topic}
            </button>
          ))}
        </div>

        {voicePromptActive && (
          <div className="voice-listening-card">
            <div className="voice-wave-head">
              <div className="voice-wave-bars">
                <span className="wave-bar wb1" />
                <span className="wave-bar wb2" />
                <span className="wave-bar wb3" />
                <span className="wave-bar wb4" />
              </div>
              <span className="voice-wave-text">
                {isListening ? 'Listening to your voice... Speak now' : 'Voice Mode: Speak or tap a query below:'}
              </span>
              <button
                type="button"
                className="icon-btn icon-btn-xs"
                aria-label="Close voice mode"
                onClick={() => {
                  setIsListening(false);
                  setVoicePromptActive(false);
                }}
              >
                ×
              </button>
            </div>
            <div className="voice-quick-queries">
              {[
                'I would like to book a landscaping visit',
                'What are your services and prices?',
                'Where in Kampala is your crew based?',
                'Do you haul away all cut green waste?',
              ].map((query) => (
                <button
                  key={query}
                  type="button"
                  className="voice-query-chip"
                  onClick={() => {
                    setIsListening(false);
                    setVoicePromptActive(false);
                    setInput(query);
                    sendMessage(query, true);
                  }}
                >
                  "{query}"
                </button>
              ))}
            </div>
          </div>
        )}

        <form className="chat-compose" onSubmit={handleSubmit}>
          <button
            type="button"
            className={`icon-btn${isListening ? ' is-listening' : ''}`}
            aria-label="Voice input"
            title="Click to speak your question"
            onClick={handleToggleVoice}
            style={{ borderColor: isListening ? '#c2f05f' : undefined, background: isListening ? 'rgba(194, 240, 95, 0.2)' : undefined }}
          >
            <svg width="18" height="18" viewBox="0 0 256 256" fill="none" aria-hidden="true">
              <rect x="96" y="32" width="64" height="112" rx="32" stroke="currentColor" strokeWidth="18" />
              <path d="M 48 128 C 48 172 84 208 128 208 C 172 208 208 172 208 128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              <line x1="128" y1="208" x2="128" y2="240" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
            </svg>
          </button>
          <input
            ref={chatInputRef}
            type="text"
            className="booking-input"
            aria-label="Ask Greenspace AI Assistant"
            placeholder={isListening ? 'Listening... Speak now...' : 'Ask anything or use mic...'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            Send
          </button>
        </form>
      </div>
    </section>
  );
}
