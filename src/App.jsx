import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import OrderBook from './components/OrderBook';
import TradeFeed from './components/TradeFeed';

function Navigation() {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;
  
  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <h1 className="text-xl font-bold text-emerald-400">
              Crypto Exchange
            </h1>
            
            <div className="flex gap-4">
              <Link
                to="/"
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isActive('/') 
                    ? 'bg-emerald-500 text-white' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                📊 Order Book
              </Link>
              
              <Link
                to="/trades"
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isActive('/trades') 
                    ? 'bg-blue-500 text-white' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                💹 Trade Feed
              </Link>
            </div>
          </div>
          
          <div className="text-sm text-slate-500">
            BTC-USDT
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-950">
        <Navigation />
        
        <Routes>
          <Route path="/" element={<OrderBook />} />
          <Route path="/trades" element={<TradeFeed />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;