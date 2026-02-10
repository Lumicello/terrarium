export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid #dadce0',
        padding: '16px',
        textAlign: 'center',
        backgroundColor: '#f8f9fa',
        fontSize: '12px',
        color: '#5f6368',
        marginTop: 'auto'
      }}
    >
      🌿 Terrarium test environment · Replicates Google Workspace-style workflows ·{' '}
      <a
        href="https://github.com/Lumicello/terrarium"
        style={{ color: '#5f6368', textDecoration: 'underline' }}
      >
        Not affiliated with Google LLC
      </a>
    </footer>
  );
}
