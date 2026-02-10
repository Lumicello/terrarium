export default function LoginPage() {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8f9fa'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '450px',
          backgroundColor: 'white',
          border: '1px solid #dadce0',
          borderRadius: '8px',
          padding: '48px 40px'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <svg width="75" height="24" viewBox="0 0 75 24" fill="none" style={{ marginBottom: '16px' }}>
            <path d="M37.5 12C37.5 18.35 32.35 23.5 26 23.5C19.65 23.5 14.5 18.35 14.5 12C14.5 5.65 19.65 0.5 26 0.5C32.35 0.5 37.5 5.65 37.5 12Z" fill="#EA4335"/>
            <path d="M37.5 12C37.5 5.65 32.35 0.5 26 0.5C19.65 0.5 14.5 5.65 14.5 12H37.5Z" fill="#4285F4"/>
          </svg>
          <h1 style={{ fontSize: '24px', fontWeight: '400', margin: '0 0 8px', fontFamily: "'Google Sans', arial, sans-serif" }}>
            Sign in
          </h1>
          <p style={{ fontSize: '16px', color: '#5f6368', margin: 0 }}>
            Use your account
          </p>
        </div>

        <form>
          <div style={{ marginBottom: '24px' }}>
            <input
              type="email"
              placeholder="Email"
              style={{
                width: '100%',
                padding: '14px 16px',
                fontSize: '16px',
                border: '1px solid #dadce0',
                borderRadius: '4px',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <input
              type="password"
              placeholder="Password"
              style={{
                width: '100%',
                padding: '14px 16px',
                fontSize: '16px',
                border: '1px solid #dadce0',
                borderRadius: '4px',
                outline: 'none'
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#1a73e8',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            Sign in
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <a href="#" style={{ color: '#1a73e8', fontSize: '14px', textDecoration: 'none' }}>
            Create account
          </a>
        </div>
      </div>
    </div>
  );
}
