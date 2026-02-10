import { Box, Heading, Text } from '@primer/react';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  
  return (
    <Box className="dashboard" sx={{ p: 4 }}>
      <Box className="welcome-message">
        <Heading>Welcome, {user?.username}!</Heading>
        <Text>Dashboard coming soon...</Text>
      </Box>
    </Box>
  );
}
