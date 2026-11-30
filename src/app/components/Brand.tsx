export function Brand({ logoOnly = false }: { logoOnly?: boolean }) {
  return <a className={`brand${logoOnly ? ' brand--logo-only' : ''}`} href="#/home" aria-label="MindAtom home">
    <img className="brand-logo" src="/brand/mindatom-logo.png" alt="" width="104" height="104" />
    {!logoOnly && <span className="brand-copy"><span className="brand-name">MindAtom</span><span className="brand-tagline">One concept at a time.</span></span>}
  </a>
}
