import { useState, useEffect } from 'react';
import { Box, Heading, Button, TextInput, Textarea, FormControl } from '@primer/react';
import axios from 'axios';

export default function SSHKeysPage() {
  const [keys, setKeys] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [keyData, setKeyData] = useState('');

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    const response = await axios.get('/api/user/keys');
    setKeys(response.data.keys);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    await axios.post('/api/user/keys', { title, key: keyData });
    setTitle('');
    setKeyData('');
    setShowForm(false);
    loadKeys();
  };

  return (
    <Box className="ssh-keys-list" sx={{ p: 4 }}>
      <Heading>SSH Keys</Heading>
      <Button className="add-ssh-key" onClick={() => setShowForm(!showForm)} sx={{ my: 2 }}>Add SSH key</Button>
      
      {showForm && (
        <Box className="ssh-key-form" as="form" onSubmit={handleAdd} sx={{ border: '1px solid', p: 3, mb: 3 }}>
          <FormControl sx={{ mb: 2 }}>
            <FormControl.Label>Title</FormControl.Label>
            <TextInput name="title" value={title} onChange={(e) => setTitle(e.target.value)} block />
          </FormControl>
          <FormControl sx={{ mb: 2 }}>
            <FormControl.Label>Key</FormControl.Label>
            <Textarea name="key" value={keyData} onChange={(e) => setKeyData(e.target.value)} rows={5} />
          </FormControl>
          <Button type="submit" variant="primary">Add key</Button>
        </Box>
      )}
      
      {keys.map(key => (
        <Box key={key.id} className="ssh-key-item" sx={{ border: '1px solid', p: 2, mb: 2 }}>
          <strong>{key.title}</strong> - {key.fingerprint}
        </Box>
      ))}
    </Box>
  );
}
