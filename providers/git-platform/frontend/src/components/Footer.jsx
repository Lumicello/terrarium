import { Box, Text, Link as PrimerLink } from '@primer/react';

export default function Footer() {
  return (
    <Box
      as="footer"
      sx={{
        borderTop: '1px solid',
        borderColor: 'border.default',
        py: 4,
        px: 3,
        mt: 'auto',
        textAlign: 'center',
        bg: 'canvas.subtle',
      }}
    >
      <Text sx={{ fontSize: 0, color: 'fg.muted' }}>
        🌿 Terrarium test environment · Replicates GitHub-style workflows ·{' '}
        <PrimerLink
          href="https://github.com/Lumicello/terrarium"
          sx={{ color: 'fg.muted', textDecoration: 'underline' }}
        >
          Not affiliated with GitHub, Inc.
        </PrimerLink>
      </Text>
    </Box>
  );
}
