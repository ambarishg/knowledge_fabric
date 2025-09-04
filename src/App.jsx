import { ChakraProvider } from '@chakra-ui/react';
import Header from './components/Header';
import Chat from './components/Chat';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import theme from './theme';

function App() {

  return (
    <ChakraProvider theme={theme}>
      <Router>
        <Header />
        <Routes>
          
          {/* Updated root route */}
          <Route path="/" element={<Navigate to="/chat" /> } />
          
          {/* Redirect to home for any unknown routes */}
          
          <Route path="/chat" element={<Chat />} />
          <Route path="*" element={<Navigate to="/chat" />} />
        </Routes>
      </Router>
    </ChakraProvider>
  );
}

export default App;
