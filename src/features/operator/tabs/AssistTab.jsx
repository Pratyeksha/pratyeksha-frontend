// Operator screen "assist". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import { motion } from 'motion/react';
import { RefreshCw, AlignJustify, ReceiptIndianRupee, ClipboardList, Package, UtensilsCrossed, Users, ShoppingBag, Sparkles, User, X, Send } from 'lucide-react';

export default function AssistTab({
  assistEndRef, assistFilterCat, assistInput, assistLoading, assistMessages, handleAssistQuery,
  setAssistFilterCat, setAssistInput, setAssistMessages
}) {
  return (
    <motion.div
    key="assist"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    style={{
      display: 'flex', flexDirection: 'column',
      height: 'calc(100vh - 120px)',
      maxWidth: '820px', margin: '0 auto',
      width: '100%', padding: '16px 16px 0 16px',
      boxSizing: 'border-box', fontFamily: 'Poppins, sans-serif'
    }}
  >

    {/* ── HEADER ── */}
    <div style={{
      display: 'flex', alignItems: 'center',
      justifyContent: 'flex-end', marginBottom: '16px', flexShrink: 0
    }}>
      {/* Clear chat */}
      <button type="button"
        onClick={() => setAssistMessages([{ role: 'system', text: 'Hello. Ask me anything about your restaurant — orders, revenue, stock, staff, or menu performance.', ts: new Date() }])}
        style={{
          display: 'flex', alignItems: 'center', gap: '5px',
          padding: '5px 10px', borderRadius: '7px',
          background: 'transparent',
          border: '1px solid rgba(255,255,255,0.07)',
          color: 'rgba(255,255,255,0.2)', cursor: 'pointer',
          fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.5px',
          outline: 'none', transition: 'all 0.2s'
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.2)'; e.currentTarget.style.color = 'rgba(211,191,162,0.5)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = 'rgba(255,255,255,0.2)'; }}
      >
        <RefreshCw size={10} strokeWidth={2} />
        CLEAR
      </button>
    </div>

    {/* ── CATEGORY FILTER TABS ── */}
    {(() => {
      const cats = [
        { key: 'ALL',       label: 'All',         icon: <AlignJustify size={11} strokeWidth={2} /> },
        { key: 'REVENUE',   label: 'Revenue',      icon: <ReceiptIndianRupee size={11} strokeWidth={1.8} /> },
        { key: 'ORDERS',    label: 'Orders',       icon: <ClipboardList size={11} strokeWidth={1.8} /> },
        { key: 'INVENTORY', label: 'Inventory',    icon: <Package size={11} strokeWidth={1.8} /> },
        { key: 'MENU',      label: 'Menu',         icon: <UtensilsCrossed size={11} strokeWidth={1.8} /> },
        { key: 'STAFF',     label: 'Staff',        icon: <Users size={11} strokeWidth={1.8} /> },
        { key: 'EXTRAS',    label: 'Extras',       icon: <ShoppingBag size={11} strokeWidth={1.8} /> },
      ];

      const questions = {
        ALL: [
          { label: 'Restaurant overview',    q: 'Give me a summary of the restaurant status' },
          { label: "Today's revenue",        q: "What is today's revenue?" },
          { label: 'Pending orders',         q: 'Show me pending orders' },
          { label: 'Low stock items',        q: 'Which items are low on stock?' },
          { label: 'Best selling dish',      q: 'What is the best selling dish?' },
          { label: 'Staff attendance',       q: 'How many staff are present today?' },
        ],
        REVENUE: [
          { label: "Today's revenue",       q: "What is today's revenue?" },
          { label: 'Monthly revenue',       q: 'What is the monthly revenue?' },
          { label: 'Weekly revenue',        q: 'What is this week revenue?' },
          { label: 'Average order value',   q: 'What is the average order value?' },
          { label: 'Bills settled today',   q: 'How many bills settled today?' },
          { label: 'Payment split',         q: 'Show me today payment split cash UPI card' },
        ],
        ORDERS: [
          { label: 'Pending orders',        q: 'Show me pending orders' },
          { label: 'Occupied tables',       q: 'How many tables are occupied?' },
          { label: 'Service requests',      q: 'Any service requests from customers?' },
          { label: 'Peak hour today',       q: 'What is the peak hour today?' },
          { label: 'Kitchen status',        q: 'What is the live kitchen order status?' },
          { label: 'Bills today',           q: 'How many invoices settled today?' },
        ],
        INVENTORY: [
          { label: 'Low stock alerts',      q: 'Which items are low on stock?' },
          { label: 'Out of stock',          q: 'What is out of stock?' },
          { label: 'What to purchase',      q: 'What should I procure today?' },
          { label: 'Inventory value',       q: 'What is the total inventory value?' },
          { label: 'Wastage today',         q: 'How much wastage was recorded today?' },
          { label: 'Critical stock',        q: 'Show critical stock items zero stock' },
        ],
        MENU: [
          { label: 'Best selling dish',     q: 'What is the best selling dish?' },
          { label: 'Best profit margin',    q: 'Which dish has the best margin?' },
          { label: 'Slow moving dishes',    q: 'Which dishes are slow or not selling?' },
          { label: 'Hidden dishes',         q: 'Which menu items are hidden?' },
          { label: 'Menu item count',       q: 'How many dishes are on the menu?' },
          { label: 'Top revenue dish',      q: 'Which dish generates most revenue?' },
        ],
        STAFF: [
          { label: 'Attendance today',      q: 'How many staff are present today?' },
          { label: 'Monthly payroll',       q: 'What is the total salary payroll?' },
          { label: 'Staff count',           q: 'How many staff members do we have?' },
        ],
        EXTRAS: [
          { label: 'Extra items stock',     q: 'What is the extra items beverage stock?' },
          { label: 'Extra item revenue',    q: 'What is the extra item revenue?' },
          { label: 'Low beverage stock',    q: 'Which cold drinks are running low?' },
        ],
      };

      const activeQs = questions[assistFilterCat] || questions.ALL;

      return (
        <div style={{ marginBottom: '12px', flexShrink: 0 }}>
          {/* Category pill tabs */}
          <div style={{
            display: 'flex', gap: '5px', overflowX: 'auto',
            paddingBottom: '8px', marginBottom: '10px'
          }} className="no-scrollbar">
            {cats.map(c => {
              const active = assistFilterCat === c.key;
              return (
                <button type="button"
                  key={c.key}
                  onClick={() => setAssistFilterCat(c.key)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '5px',
                    padding: '5px 11px', borderRadius: '7px', flexShrink: 0,
                    background: active ? 'rgba(211,191,162,0.1)' : 'transparent',
                    border: `1px solid ${active ? 'rgba(211,191,162,0.3)' : 'rgba(255,255,255,0.07)'}`,
                    color: active ? '#d3bfa2' : 'rgba(255,255,255,0.25)',
                    cursor: 'pointer', outline: 'none',
                    fontSize: '0.57rem', fontWeight: '700',
                    letterSpacing: '0.3px', transition: 'all 0.15s',
                    fontFamily: 'Poppins, sans-serif'
                  }}
                >
                  {c.icon}
                  {c.label}
                </button>
              );
            })}
          </div>

          {/* Question chips for active category */}
          <div style={{
            display: 'flex', gap: '5px', flexWrap: 'wrap'
          }}>
            {activeQs.map(({ label, q: qText }) => (
              <button type="button"
                key={label}
                onClick={() => handleAssistQuery(qText)}
                style={{
                  padding: '5px 11px', borderRadius: '6px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  color: 'rgba(211,191,162,0.5)', cursor: 'pointer',
                  fontSize: '0.58rem', fontWeight: '600',
                  letterSpacing: '0.2px', transition: 'all 0.15s',
                  outline: 'none', fontFamily: 'Poppins, sans-serif'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(211,191,162,0.07)';
                  e.currentTarget.style.borderColor = 'rgba(211,191,162,0.2)';
                  e.currentTarget.style.color = '#d3bfa2';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
                  e.currentTarget.style.color = 'rgba(211,191,162,0.5)';
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      );
    })()}

    {/* ── MESSAGES ── */}
    <div
      className="no-scrollbar"
      style={{
        flex: 1, overflowY: 'auto',
        display: 'flex', flexDirection: 'column',
        gap: '12px', paddingBottom: '8px'
      }}
    >
      {assistMessages.map((msg, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            alignItems: 'flex-start', gap: '8px'
          }}
        >
          {/* Assistant avatar */}
          {msg.role !== 'user' && (
            <div style={{
              width: '26px', height: '26px', borderRadius: '7px',
              background: 'rgba(211,191,162,0.07)',
              border: '1px solid rgba(211,191,162,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, marginTop: '2px'
            }}>
              <Sparkles size={12} color="#d3bfa2" strokeWidth={1.4} />
            </div>
          )}

          {/* Bubble */}
          <div style={{
            maxWidth: '76%',
            padding: '10px 14px',
            borderRadius: msg.role === 'user' ? '12px 12px 3px 12px' : '3px 12px 12px 12px',
            background: msg.role === 'user'
              ? 'rgba(211,191,162,0.09)'
              : msg.role === 'system'
              ? 'rgba(255,255,255,0.02)'
              : '#0f0f0f',
            border: `1px solid ${msg.role === 'user'
              ? 'rgba(211,191,162,0.2)'
              : 'rgba(255,255,255,0.06)'}`,
            textAlign: 'left',
          }}>
            {/* Message text — handle multi-line with \n */}
            <div style={{
              fontSize: '0.72rem',
              color: msg.role === 'user' ? '#d3bfa2' : 'rgba(255,255,255,0.72)',
              lineHeight: 1.65,
              fontWeight: msg.role === 'user' ? '600' : '400',
              whiteSpace: 'pre-line'
            }}>
              {msg.text}
            </div>
            {/* Timestamp */}
            <div style={{
              fontSize: '0.48rem', color: 'rgba(255,255,255,0.15)',
              marginTop: '6px', textAlign: 'right', fontFamily: 'monospace'
            }}>
              {new Date(msg.ts).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata',
                hour: '2-digit', minute: '2-digit', hour12: true
              })}
            </div>
          </div>

          {/* User avatar placeholder — keeps alignment */}
          {msg.role === 'user' && (
            <div style={{
              width: '26px', height: '26px', borderRadius: '7px',
              background: 'rgba(211,191,162,0.06)',
              border: '1px solid rgba(211,191,162,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, marginTop: '2px'
            }}>
              <User size={12} color="rgba(211,191,162,0.5)" strokeWidth={1.8} />
            </div>
          )}
        </div>
      ))}

      {/* Typing indicator */}
      {assistLoading && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '34px'
        }}>
          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: '5px', height: '5px', borderRadius: '50%',
                background: 'rgba(211,191,162,0.35)',
                animation: `pulse 1.3s ease-in-out ${i * 0.18}s infinite`
              }} />
            ))}
          </div>
          <span style={{
            fontSize: '0.55rem', color: 'rgba(255,255,255,0.15)',
            fontStyle: 'italic'
          }}>
            Fetching from your data...
          </span>
        </div>
      )}

      <div ref={assistEndRef} />
    </div>

    {/* ── INPUT BAR ── */}
    <div style={{
      display: 'flex', gap: '8px', alignItems: 'center',
      padding: '12px 0 16px 0', flexShrink: 0,
      borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: '8px'
    }}>
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(211,191,162,0.18)',
        borderRadius: '11px', padding: '0 14px',
        transition: 'border-color 0.2s'
      }}>
        <input
          value={assistInput}
          onChange={e => setAssistInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !assistLoading) handleAssistQuery(); }}
          placeholder="Ask anything — revenue, orders, stock, staff..."
          style={{
            flex: 1, padding: '11px 0',
            background: 'transparent', border: 'none',
            color: '#fff', fontSize: '0.72rem', outline: 'none',
            fontFamily: 'Poppins, sans-serif', caretColor: '#d3bfa2'
          }}
        />
        {assistInput && (
          <button type="button"
            onClick={() => setAssistInput('')}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '4px', color: 'rgba(255,255,255,0.2)', outline: 'none'
            }}
          >
            <X size={12} strokeWidth={2} />
          </button>
        )}
      </div>

      <button type="button"
        onClick={() => handleAssistQuery()}
        disabled={assistLoading || !assistInput.trim()}
        style={{
          width: '42px', height: '42px', borderRadius: '11px', flexShrink: 0,
          background: assistInput.trim()
            ? 'rgba(211,191,162,0.12)'
            : 'rgba(255,255,255,0.02)',
          border: `1px solid ${assistInput.trim()
            ? 'rgba(211,191,162,0.3)'
            : 'rgba(255,255,255,0.06)'}`,
          cursor: assistInput.trim() && !assistLoading ? 'pointer' : 'default',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          outline: 'none', transition: 'all 0.2s'
        }}
      >
        {assistLoading
          ? <RefreshCw size={14} color="rgba(211,191,162,0.4)" strokeWidth={1.8}
              style={{ animation: 'spin 1s linear infinite' }} />
          : <Send size={14}
              color={assistInput.trim() ? '#d3bfa2' : 'rgba(255,255,255,0.15)'}
              strokeWidth={1.8} />
        }
      </button>
    </div>

  </motion.div>
  );
}
