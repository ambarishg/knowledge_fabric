import { ChakraProvider } from '@chakra-ui/react';
import Chat from './components/Chat';
import EAMChat from './components/EAMChat';
import MeasurementsChat from './components/MeasurementsChat';
import Layout from './components/Layout';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import theme from './theme';

function App() {
  return (
    <ChakraProvider theme={theme}>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/chat" />} />
          <Route
            path="/chat"
            element={
              <Layout>
                <Chat />
                
              </Layout>
            }
          />
          <Route
            path="/eam-chat"
            element={
              <Layout>
                <EAMChat />
              </Layout>
            }
          />
          <Route
            path="/sensor-chat"
            element={
              <Layout>
                <MeasurementsChat />
              </Layout>
            }
          />
          
          {/* Add more routes in the same pattern */}
          <Route path="*" element={<Navigate to="/chat" />} />
        </Routes>
      </Router>
    </ChakraProvider>
  );
}

export default App;
