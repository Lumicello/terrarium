export default function LoginPage() {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fafafa'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '400px',
          backgroundColor: 'white',
          border: '1px solid #e6e6e6',
          borderRadius: '4px',
          padding: '40px'
        }}
      >
        <div style={{ marginBottom: '32px' }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" style={{ marginBottom: '24px' }}>
            <rect width="32" height="32" rx="4" fill="#635BFF"/>
            <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">S</text>
          </svg>
          <h1 style={{ fontSize: '28px', fontWeight: '600', margin: '0 0 8px', fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
            Sign in to your account
          </h1>
          <p style={{ fontSize: '14px', color: '#6a737d', margin: 0 }}>
            Access your payment dashboard
          </p>
        </div>

        <form>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: '#0a2540' }}>
              Email
            </label>
            <input
              type="email"
              style={{
                width: '100%',
                padding: '10px 12px',
                fontSize: '14px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: '#0a2540' }}>
              Password
            </label>
            <input
              type="password"
              style={{
                width: '100%',
                padding: '10px 12px',
                fontSize: '14px',
                border: '1px solid #d1d5db',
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
              backgroundColor: '#635BFF',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Sign in
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '14px' }}>
          <span style={{ color: '#6a737d' }}>Don't have an account? </span>
          <a href="#" style={{ color: '#635BFF', textDecoration: 'none', fontWeight: '500' }}>
            Sign up
          </a>
        </div>
      </div>
    </div>
  );
}
