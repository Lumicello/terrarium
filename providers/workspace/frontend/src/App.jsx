import LoginPage from './pages/LoginPage';
import Footer from './components/Footer';

function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <LoginPage />
      <Footer />
    </div>
  );
}

export default App;
