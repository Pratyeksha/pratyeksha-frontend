// Operator screen "audit". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import { BkColumns } from '../../owner/ownerCharts.jsx';
import { motion } from 'motion/react';
import { ShieldCheck, RefreshCw, ReceiptIndianRupee, UtensilsCrossed, EyeOff, Package, ChefHat, Users, FileText, User, ArrowDown, CheckCircle2 } from 'lucide-react';
import { OpDonut, OpVisualGrid, opPanel, opSub, opTitle } from '../operatorShared.jsx';

export default function AuditTab({
  auditExpanded, auditLogs, fetchAuditLogs, setAuditExpanded
}) {
  return (
    <motion.div key="audit" initial={false} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    style={{ maxWidth: '960px', margin: '0 auto', paddingBottom: '100px', width: '100%' }}>

    {/* ══════════ HEADER ══════════ */}
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', paddingBottom: '18px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: 'rgba(211,191,162,0.08)', border: '1px solid rgba(211,191,162,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ShieldCheck size={17} color="#d3bfa2" strokeWidth={1.4} />
        </div>
        <div>
          <div style={{ fontSize: '0.52rem', color: 'rgba(255,255,255,0.25)', marginTop: '3px', fontWeight: '500' }}>
            {auditLogs.length} records · Complete action history
          </div>
        </div>
      </div>
      <button type="button" onClick={fetchAuditLogs}
        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '9px', background: 'rgba(211,191,162,0.06)', border: '1px solid rgba(211,191,162,0.18)', color: 'rgba(211,191,162,0.7)', fontSize: '0.58rem', fontWeight: '800', cursor: 'pointer', outline: 'none', fontFamily: 'Poppins, sans-serif', letterSpacing: '0.5px' }}>
        <RefreshCw size={12} strokeWidth={2} />
        REFRESH
      </button>
    </div>

    {/* ══════════ AUDIT VISUALS (Bklit) ══════════ */}
    {(() => {
      const logs = auditLogs || [];
      if (logs.length === 0) return null;
      const NAMES = { BILLING: 'Billing', MENU_UPDATES: 'Menu updates', MENU_VISIBILITY: 'Menu visibility', INVENTORY: 'Inventory', RECIPE_INGREDIENTS: 'Recipes', SALARY_STAFF: 'Salary & staff', SECURITY_SYSTEM: 'Security' };
      const cat = {}; logs.forEach(l => { const k = NAMES[l.category] || 'Other'; cat[k] = (cat[k] || 0) + 1; });
      const ist = (d) => new Date(new Date(d).getTime() + 330 * 60000).toISOString().slice(0, 10);
      const week = Array.from({ length: 7 }, (_, i) => { const ms = Date.now() - (6 - i) * 864e5; const k = ist(ms); return { label: new Date(ms + 330 * 60000).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' }), value: logs.filter(l => ist(l.createdAt) === k).length }; });
      return (
        <OpVisualGrid mb={20}>
          <OpDonut title="What changed" sub="Records by area" size={140} centerValue={logs.length} centerLabel="RECORDS" rows={Object.entries(cat).map(([label, value]) => ({ label, value }))} />
          <div style={opPanel}>
            <div style={opTitle}>Last 7 days</div>
            <div style={opSub}>Actions recorded per day</div>
            <BkColumns height={170} label="Actions" rows={week} valueFormat={(v) => `${v} ${v === 1 ? 'action' : 'actions'}`} />
          </div>
        </OpVisualGrid>
      );
    })()}

    {/* ══════════ CATEGORY SECTIONS ══════════ */}
    {[
      { key: 'BILLING',            label: 'BILLING',               icon: <ReceiptIndianRupee size={14} strokeWidth={1.5} />, accent: '#d3bfa2' },
      { key: 'MENU_UPDATES',       label: 'MENU UPDATES',          icon: <UtensilsCrossed size={14} strokeWidth={1.5} />,    accent: '#d3bfa2' },
      { key: 'MENU_VISIBILITY',    label: 'MENU VISIBILITY',       icon: <EyeOff size={14} strokeWidth={1.5} />,            accent: '#d3bfa2' },
      { key: 'INVENTORY',          label: 'INVENTORY CHANGES',     icon: <Package size={14} strokeWidth={1.5} />,           accent: '#d3bfa2' },
      { key: 'RECIPE_INGREDIENTS', label: 'RECIPES & INGREDIENTS', icon: <ChefHat size={14} strokeWidth={1.5} />,           accent: '#d3bfa2' },
      { key: 'SALARY_STAFF',       label: 'SALARY & STAFF',        icon: <Users size={14} strokeWidth={1.5} />,             accent: '#d3bfa2' },
      { key: 'SECURITY_SYSTEM',    label: 'SECURITY & SYSTEM',     icon: <ShieldCheck size={14} strokeWidth={1.5} />,       accent: '#d3bfa2' },
      { key: '__other',            label: 'OTHER',                 icon: <FileText size={14} strokeWidth={1.5} />,          accent: '#d3bfa2' },
    ].map(({ key, label, icon, accent }) => {
      // Entries whose category is missing or not one of the sections above were counted in the header total but never shown anywhere.
      const KNOWN = ['BILLING','MENU_UPDATES','MENU_VISIBILITY','INVENTORY','RECIPE_INGREDIENTS','SALARY_STAFF','SECURITY_SYSTEM'];
      const sectionLogs = auditLogs.filter(l => key === '__other' ? !KNOWN.includes(l.category) : l.category === key);
      if (sectionLogs.length === 0) return null;

      return (
        <div key={key} style={{ marginBottom: '20px' }}>

          {/* Section header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', marginBottom: '10px', background: 'rgba(211,191,162,0.04)', border: '1px solid rgba(211,191,162,0.1)', borderLeft: `3px solid ${accent}`, borderRadius: '10px' }}>
            <span style={{ color: '#d3bfa2' }}>{icon}</span>
            <span style={{ color: '#d3bfa2', fontSize: '0.6rem', fontWeight: '900', letterSpacing: '2px', flex: 1 }}>{label}</span>
            <span style={{ padding: '2px 9px', borderRadius: '12px', background: 'rgba(211,191,162,0.08)', border: '1px solid rgba(211,191,162,0.15)', color: 'rgba(211,191,162,0.6)', fontSize: '0.5rem', fontWeight: '800', fontFamily: 'monospace' }}>
              {sectionLogs.length}
            </span>
          </div>

          {/* Log rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {(auditExpanded[key] ? sectionLogs : sectionLogs.slice(0, 8)).map((log, idx) => {
              const ts = new Date(log.createdAt);
              const timeStr = ts.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true });
              const beforeStr = log.before ? JSON.stringify(log.before).replace(/,/g, ' · ').replace(/:/g, ': ').replace(/[{}"]/g, '').slice(0, 160) : null;
              const afterStr  = log.after  ? JSON.stringify(log.after).replace(/,/g, ' · ').replace(/:/g, ': ').replace(/[{}"]/g, '').slice(0, 160)  : null;

              return (
                <div key={log._id || idx} style={{ background: '#070707', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '12px 16px', transition: 'border-color 0.15s' }}>

                  {/* Row 1: action + timestamp */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '7px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#d3bfa2', flexShrink: 0, opacity: 0.6 }} />
                      <span style={{ color: '#ffffff', fontSize: '0.72rem', fontWeight: '800', letterSpacing: '0.2px' }}>
                        {log.action?.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.52rem', fontFamily: 'monospace', flexShrink: 0, marginLeft: '12px' }}>{timeStr}</span>
                  </div>

                  {/* Row 2: actor + entity */}
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: (beforeStr || afterStr) ? '8px' : 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <User size={10} color="rgba(255,255,255,0.2)" strokeWidth={1.8} />
                      <span style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)' }}>
                        By&nbsp;<strong style={{ color: 'rgba(255,255,255,0.6)', fontWeight: '700' }}>{log.actorName || 'System'}</strong>
                      </span>
                    </div>
                    {log.entity && (
                      <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.18)', padding: '1px 7px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '4px' }}>
                        {log.entity}
                      </span>
                    )}
                    {log.note && (
                      <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' }}>"{log.note}"</span>
                    )}
                  </div>

                  {/* Row 3: before / after diff */}
                  {(beforeStr || afterStr) && (
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {beforeStr && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 9px', background: 'rgba(211,191,162,0.04)', border: '1px solid rgba(211,191,162,0.1)', borderRadius: '6px', maxWidth: '100%' }}>
                          <ArrowDown size={9} color="rgba(211,191,162,0.4)" strokeWidth={2} />
                          <span style={{ fontSize: '0.58rem', color: 'rgba(211,191,162,0.45)', wordBreak: 'break-all' }}>
                            {beforeStr}
                          </span>
                        </div>
                      )}
                      {afterStr && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 9px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', maxWidth: '100%' }}>
                          <CheckCircle2 size={9} color="rgba(255,255,255,0.3)" strokeWidth={2} />
                          <span style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.4)', wordBreak: 'break-all' }}>
                            {afterStr}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {sectionLogs.length > 8 && (
              <button type="button" onClick={() => setAuditExpanded(p => ({ ...p, [key]: !p[key] }))}
                style={{ textAlign: 'center', padding: '8px', fontSize: '0.55rem', color: 'rgba(211,191,162,0.7)', fontWeight: '700', background: 'transparent', border: 'none', cursor: 'pointer', letterSpacing: '1px' }}>
                {auditExpanded[key] ? 'SHOW LESS' : `SHOW ALL ${sectionLogs.length} RECORDS (+${sectionLogs.length - 8} more)`}
              </button>
            )}
          </div>
        </div>
      );
    })}

    {/* ══════════ EMPTY STATE ══════════ */}
    {auditLogs.length === 0 && (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: '80px', gap: '14px' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FileText size={24} color="rgba(255,255,255,0.1)" strokeWidth={1.3} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.75rem', fontWeight: '700', marginBottom: '5px' }}>No audit records yet</div>
          <div style={{ color: 'rgba(255,255,255,0.12)', fontSize: '0.62rem', maxWidth: '280px', lineHeight: 1.6 }}>
            Settlements, menu edits, inventory changes and recipe saves will appear here automatically.
          </div>
        </div>
      </div>
    )}
  </motion.div>
  );
}
