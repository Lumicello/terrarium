import { Box, Heading, Text } from '@primer/react';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';

export default function DashboardPage() {
  const { user } = useAuth();
  
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box className="dashboard" sx={{ flex: 1, p: 4 }}>
        <Box className="welcome-message">
          <Heading>Welcome, {user?.username}!</Heading>
          <Text>Dashboard coming soon...</Text>
        </Box>
      </Box>
      <Footer />
    </Box>
  );
}
