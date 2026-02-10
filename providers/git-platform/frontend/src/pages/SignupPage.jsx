import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Heading,
  Text,
  TextInput,
  Button,
  FormControl,
  Flash,
  Link as PrimerLink
} from '@primer/react';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';

export default function SignupPage() {
  const [step, setStep] = useState('signup'); // 'signup' | 'verify'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [testCode, setTestCode] = useState(''); // Only for testing
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signup, verify } = useAuth();
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signup(email, password, username);
      
      // Store verification code for testing (in production this would be sent via email)
      setTestCode(result.verificationCode);
      window.lastVerificationCode = result.verificationCode;
      
      setStep('verify');
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await verify(email, verificationCode);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bg: 'canvas.subtle',
          p: 4
        }}
      >
      <Box
        sx={{
          width: '100%',
          maxWidth: '400px',
          bg: 'canvas.default',
          border: '1px solid',
          borderColor: 'border.default',
          borderRadius: 2,
          p: 4
        }}
      >
        {/* Logo/Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <svg
            height="32"
            aria-hidden="true"
            viewBox="0 0 16 16"
            version="1.1"
            width="32"
            style={{ margin: '0 auto' }}
          >
            <path
              fillRule="evenodd"
              d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
            ></path>
          </svg>
          <Heading sx={{ fontSize: 4, mt: 3, mb: 1 }}>
            {step === 'signup' ? 'Create your account' : 'Verify your account'}
          </Heading>
          <Text sx={{ color: 'fg.muted' }}>
            {step === 'signup' 
              ? 'Create your account to get started'
              : 'Enter the verification code sent to your email'}
          </Text>
        </Box>

        {/* Error Alert */}
        {error && (
          <Flash variant="danger" sx={{ mb: 3 }}>
            {error}
          </Flash>
        )}

        {/* Test Code Display (only for testing) */}
        {step === 'verify' && testCode && (
          <Flash variant="success" sx={{ mb: 3 }}>
            <strong>Test code:</strong> {testCode}
          </Flash>
        )}

        {/* Signup Form */}
        {step === 'signup' && (
          <form onSubmit={handleSignup}>
            <FormControl required sx={{ mb: 3 }}>
              <FormControl.Label>Email address</FormControl.Label>
              <TextInput
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                block
                disabled={loading}
              />
            </FormControl>

            <FormControl required sx={{ mb: 3 }}>
              <FormControl.Label>Username</FormControl.Label>
              <TextInput
                type="text"
                name="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="cooldev123"
                block
                disabled={loading}
              />
              <FormControl.Caption>
                Choose a unique username
              </FormControl.Caption>
            </FormControl>

            <FormControl required sx={{ mb: 3 }}>
              <FormControl.Label>Password</FormControl.Label>
              <TextInput
                type="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="**************"
                block
                disabled={loading}
              />
              <FormControl.Caption>
                At least 8 characters
              </FormControl.Caption>
            </FormControl>

            <Button
              type="submit"
              variant="primary"
              sx={{ width: '100%', mb: 3 }}
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </Button>

            <Box sx={{ textAlign: 'center' }}>
              <Text sx={{ fontSize: 1, color: 'fg.muted' }}>
                Already have an account?{' '}
                <PrimerLink href="/login">Sign in</PrimerLink>
              </Text>
            </Box>
          </form>
        )}

        {/* Verification Form */}
        {step === 'verify' && (
          <form onSubmit={handleVerify}>
            <Box className="verification-sent" sx={{ mb: 3 }}>
              <Text sx={{ fontSize: 1, color: 'fg.muted', mb: 3 }}>
                We've sent a 6-digit code to <strong>{email}</strong>
              </Text>
            </Box>

            <FormControl required sx={{ mb: 3 }}>
              <FormControl.Label>Verification code</FormControl.Label>
              <TextInput
                type="text"
                name="verification_code"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="000000"
                block
                disabled={loading}
                autoFocus
              />
            </FormControl>

            <Button
              className="verify"
              type="submit"
              variant="primary"
              sx={{ width: '100%', mb: 3 }}
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify account'}
            </Button>

            <Box sx={{ textAlign: 'center' }}>
              <Text sx={{ fontSize: 1, color: 'fg.muted' }}>
                Didn't receive a code?{' '}
                <PrimerLink href="#" onClick={() => setError('Resend not implemented yet')}>
                  Resend
                </PrimerLink>
              </Text>
            </Box>
          </form>
        )}
      </Box>
      </Box>
      <Footer />
    </Box>
  );
}
