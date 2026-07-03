import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh', textAlign: 'center' }}>
      <div>
        <div className="brand-sigil" style={{ margin: '0 auto 16px', width: 44, height: 44, fontSize: 22 }}>C</div>
        <h1 style={{ fontSize: 22 }}>Not found</h1>
        <p className="mut" style={{ marginTop: 6 }}>That command doesn't exist in the hub.</p>
        <Link href="/" className="btn primary" style={{ marginTop: 16, display: 'inline-flex' }}>← Mission Control</Link>
      </div>
    </div>
  );
}
