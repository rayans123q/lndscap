import { useState } from 'react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'licensed',
    question: 'Are you licensed?',
    answer:
      'Yes. Our crews are fully licensed, bonded, and carry comprehensive residential liability and workers compensation coverage on every property visit.',
  },
  {
    id: 'green-waste',
    question: 'How do you handle green waste?',
    answer:
      'All grass clippings, pruned branches, weeds, and leaves are blown clear of walkways, bagged or chipped on-site, and 100% hauled away to green-composting facilities.',
  },
  {
    id: 'seasonal',
    question: 'Do I have to commit to a year-long contract?',
    answer:
      'No. You book one season at a time — Spring, Summer, or Autumn — or schedule a single standalone restoration visit with zero annual lock-in.',
  },
  {
    id: 'walls-patio',
    question: 'Do you also clean stone walls and patios?',
    answer:
      'Yes. Beyond mowing and crisp bed edging, our team soft-washes retaining walls, trims climbing ivy, resets border stones, and sweeps pavers spotless.',
  },
  {
    id: 'weather',
    question: 'What happens if it rains on my scheduled day?',
    answer:
      'If heavy rain makes mowing unsafe for your turf, we automatically notify you and shift your crew slot to the very next clear window that week.',
  },
];

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-heading">
      <div className="container faq-layout">
        <div className="faq-header">
          <h2 id="faq-heading" className="section-title">
            <span className="fade-word-group" data-fade-words="true">
              {'Common Questions.'.split(' ').map((word, idx, arr) => (
                <span key={`${word}-${idx}`}>
                  <span
                    className="fade-word"
                    style={{ '--word-idx': idx } as React.CSSProperties}
                  >
                    {word}
                  </span>
                  {idx < arr.length - 1 ? ' ' : ''}
                </span>
              ))}
            </span>
          </h2>
        </div>

        <div className="faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const btnId = `faq-btn-${item.id}`;
            return (
              <div
                key={item.id}
                className={`faq-item${isOpen ? ' is-open' : ''}`}
              >
                <h3 className="faq-question-wrap">
                  <button
                    id={btnId}
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                  >
                    <span className="faq-index">0{idx + 1}</span>
                    <span className="faq-question-text">{item.question}</span>
                    <span className="faq-plus" aria-hidden="true">
                      <span className="faq-bar-h" />
                      <span className="faq-bar-v" />
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  className="faq-panel"
                >
                  <div className="faq-panel-inner">
                    <p className="faq-answer">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
