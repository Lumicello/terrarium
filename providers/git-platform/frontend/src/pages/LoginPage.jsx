import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Heading, TextInput, Button, FormControl, Flash, Link as PrimerLink } from '@primer/react';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', bg: 'canvas.subtle', p: 4 }}>
        <Box sx={{ width: '100%', maxWidth: '400px', bg: 'canvas.default', border: '1px solid', borderColor: 'border.default', borderRadius: 2, p: 4 }}>
          <Heading sx={{ mb: 3 }}>Sign in to your account</Heading>
          {error && <Flash variant="danger" sx={{ mb: 3 }}>{error}</Flash>}
          
          <form onSubmit={handleSubmit}>
            <FormControl required sx={{ mb: 3 }}>
              <FormControl.Label>Email</FormControl.Label>
              <TextInput name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} block />
            </FormControl>
            
            <FormControl required sx={{ mb: 3 }}>
              <FormControl.Label>Password</FormControl.Label>
              <TextInput name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} block />
            </FormControl>
            
            <Button type="submit" variant="primary" sx={{ width: '100%' }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
          
          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <PrimerLink href="/signup">Create an account</PrimerLink>
          </Box>
        </Box>
      </Box>
      <Footer />
    </Box>
  );
}
