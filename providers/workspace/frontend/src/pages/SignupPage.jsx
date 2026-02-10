import { useState } from 'react';

export default function SignupPage() {
  const [step, setStep] = useState('name'); // name -> email -> verify
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleNameSubmit = (e) => {
    e.preventDefault();
    setStep('email');
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    // Would call API here
    setStep('verify');
  };

  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
      <div style={{ width: '100%', maxWidth: '450px', padding: '40px' }}>
        {/* Google Logo Placeholder - just colored blocks */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'inline-flex', gap: '4px' }}>
            <div style={{ width: '12px', height: '12px', backgroundColor: '#4285F4', borderRadius: '50%' }}></div>
            <div style={{ width: '12px', height: '12px', backgroundColor: '#EA4335', borderRadius: '50%' }}></div>
            <div style={{ width: '12px', height: '12px', backgroundColor: '#FBBC04', borderRadius: '50%' }}></div>
            <div style={{ width: '12px', height: '12px', backgroundColor: '#34A853', borderRadius: '50%' }}></div>
          </div>
        </div>

        {step === 'name' && (
          <>
            <h1 style={{ fontSize: '24px', fontWeight: '400', margin: '0 0 8px', textAlign: 'center', fontFamily: "'Google Sans', arial, sans-serif" }}>
              Create your Account
            </h1>
            <p style={{ fontSize: '16px', color: '#5f6368', margin: '0 0 24px', textAlign: 'center' }}>
              to continue to Workspace
            </p>

            <form onSubmit={handleNameSubmit}>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                <div style={{ flex: 1 }}>
                  <input
                    type="text"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      fontSize: '16px',
                      border: '1px solid #dadce0',
                      borderRadius: '4px',
                      outline: 'none',
                      fontFamily: 'arial, sans-serif'
                    }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <input
                    type="text"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      fontSize: '16px',
                      border: '1px solid #dadce0',
                      borderRadius: '4px',
                      outline: 'none',
                      fontFamily: 'arial, sans-serif'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <a href="/login" style={{ color: '#1a73e8', fontSize: '14px', textDecoration: 'none', fontWeight: '500' }}>
                  Sign in instead
                </a>
                <button
                  type="submit"
                  style={{
                    padding: '10px 24px',
                    backgroundColor: '#1a73e8',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Next
                </button>
              </div>
            </form>
          </>
        )}

        {step === 'email' && (
          <>
            <h1 style={{ fontSize: '24px', fontWeight: '400', margin: '0 0 8px', textAlign: 'center', fontFamily: "'Google Sans', arial, sans-serif" }}>
              Create your Account
            </h1>
            <p style={{ fontSize: '16px', color: '#5f6368', margin: '0 0 24px', textAlign: 'center' }}>
              {firstName} {lastName}
            </p>

            <form onSubmit={handleEmailSubmit}>
              <div style={{ marginBottom: '24px' }}>
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    fontSize: '16px',
                    border: '1px solid #dadce0',
                    borderRadius: '4px',
                    outline: 'none',
                    fontFamily: 'arial, sans-serif'
                  }}
                />
                <p style={{ fontSize: '12px', color: '#5f6368', margin: '8px 0 0' }}>
                  You can use letters, numbers & periods
                </p>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    fontSize: '16px',
                    border: '1px solid #dadce0',
                    borderRadius: '4px',
                    outline: 'none',
                    fontFamily: 'arial, sans-serif'
                  }}
                />
                <p style={{ fontSize: '12px', color: '#5f6368', margin: '8px 0 0' }}>
                  Use 8 or more characters with a mix of letters, numbers & symbols
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setStep('name')}
                  style={{
                    padding: '10px 24px',
                    backgroundColor: 'transparent',
                    color: '#1a73e8',
                    border: 'none',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 24px',
                    backgroundColor: '#1a73e8',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Next
                </button>
              </div>
            </form>
          </>
        )}

        {step === 'verify' && (
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '24px', fontWeight: '400', margin: '0 0 16px', fontFamily: "'Google Sans', arial, sans-serif" }}>
              Verify your email
            </h1>
            <p style={{ fontSize: '14px', color: '#5f6368', marginBottom: '24px' }}>
              We sent a verification code to <strong>{email}</strong>
            </p>
            <p style={{ fontSize: '14px', color: '#1a73e8', cursor: 'pointer' }}>
              Check your email and enter the code
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
