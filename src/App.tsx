import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import CreateToken from './pages/CreateToken';
import CreateLiquidity from './pages/CreateLiquidity';
import Dashboard from './pages/Dashboard';
import { NetworkProvider } from './context/NetworkContext';
import { WalletProvider } from './context/WalletContext';
import './styles/global.css';

const App: React.FC = () => {
  return (
    <NetworkProvider>
      <WalletProvider>
        <Router>
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/create-token" element={<CreateToken />} />
                <Route path="/create-liquidity" element={<CreateLiquidity />} />
                <Route path="/dashboard" element={<Dashboard />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </WalletProvider>
    </NetworkProvider>
  );
};

export default App;