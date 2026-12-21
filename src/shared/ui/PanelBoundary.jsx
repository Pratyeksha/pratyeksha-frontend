import React from 'react';

/* Catches a crash inside ONE screen so the sidebar and the rest of the app keep working.
   Changing `resetKey` (the active tab / route) clears the error. */
export default class PanelBoundary extends React.Component {
  constructor(props) { super(props); this.state = { err: false }; }
  static getDerivedStateFromError() { return { err: true }; }
  componentDidCatch(error) { console.error('[panel-boundary]', error); }
  componentDidUpdate(prev) { if (this.state.err && prev.resetKey !== this.props.resetKey) this.setState({ err: false }); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div role="alert" style={{ margin: '48px auto', maxWidth: 380, padding: 24, textAlign: 'center', color: '#f7f3eb', fontFamily: 'system-ui,sans-serif' }}>
        <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>This screen could not load</div>
        <div style={{ fontSize: 13, opacity: .7, marginBottom: 16 }}>The rest of the app still works. Try again, or open another section.</div>
        <button type="button" onClick={() => this.setState({ err: false })} style={{ padding: '10px 18px', borderRadius: 10, border: 0, background: '#d3bfa2', color: '#14110c', fontWeight: 700, cursor: 'pointer' }}>Try again</button>
      </div>
    );
  }
}
