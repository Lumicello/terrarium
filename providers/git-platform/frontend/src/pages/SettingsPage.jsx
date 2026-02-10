import { Box, Heading, NavList } from '@primer/react';
import { useNavigate } from 'react-router-dom';

export default function SettingsPage() {
  const navigate = useNavigate();
  
  return (
    <Box className="settings-sidebar" sx={{ display: 'flex', p: 4 }}>
      <Box sx={{ width: '200px', mr: 4 }}>
        <NavList>
          <NavList.Item href="/settings">Profile</NavList.Item>
          <NavList.Item href="/settings/keys">SSH Keys</NavList.Item>
        </NavList>
      </Box>
      <Box>
        <Heading>Settings</Heading>
      </Box>
    </Box>
  );
}
