export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid #e6e6e6',
        padding: '24px',
        textAlign: 'center',
        backgroundColor: '#fafafa',
        fontSize: '13px',
        color: '#6a737d',
        marginTop: 'auto'
      }}
    >
      🌿 Terrarium test environment · Replicates Stripe-style workflows ·{' '}
      <a
        href="https://github.com/Lumicello/terrarium"
        style={{ color: '#6a737d', textDecoration: 'underline' }}
      >
        Not affiliated with Stripe, Inc.
      </a>
    </footer>
  );
}
