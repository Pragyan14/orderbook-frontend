import React, { useState, useEffect } from 'react';

export default function OrderBook() {
  const [orderBook, setOrderBook] = useState({ bids: [], asks: [], best_bid: null, best_ask: null });
  const [connected, setConnected] = useState(false);
  const [side, setSide] = useState('buy');
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice] = useState('50000');
  const [orderType, setOrderType] = useState('limit');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws/book');
    
    ws.onopen = () => {
      setConnected(true);
      console.log('Connected to Order Book');
    };
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setOrderBook(data);
    };
    
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);
    
    return () => ws.close();
  }, []);

  const submitOrder = async () => {
    if (orderType === 'limit' && (!price || price === '0')) {
      alert('Price is required for limit orders');
      return;
    }

    setSubmitting(true);
    
    try {
      const payload = {
        side: side,
        quantity: parseFloat(quantity),
        order_type: orderType
      };
      
      if (orderType === 'limit') {
        payload.price = parseFloat(price);
      }

      const response = await fetch('http://localhost:8000/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const result = await response.json();
      
      if (result.status === 'error') {
        alert(`Error: ${result.message}`);
      } else {
        console.log('Order created:', result);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to submit order');
    } finally {
      setSubmitting(false);
    }
  };

  const spread = orderBook.best_bid && orderBook.best_ask 
    ? (parseFloat(orderBook.best_ask) - parseFloat(orderBook.best_bid)).toFixed(2)
    : '--';

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Order Book</h1>
            <p className="text-gray-600 mt-1">Live market depth • BTC-USDT</p>
          </div>
          <div className={`px-4 py-2 rounded-lg font-semibold text-sm shadow-sm ${
            connected 
              ? 'bg-green-100 text-green-700 border border-green-200' 
              : 'bg-red-100 text-red-700 border border-red-200'
          }`}>
            <span className="inline-block w-2 h-2 rounded-full mr-2 animate-pulse"
                  style={{ backgroundColor: connected ? '#16a34a' : '#dc2626' }}></span>
            {connected ? 'CONNECTED' : 'DISCONNECTED'}
          </div>
        </div>

        {/* BBO Display */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-linear-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-5 shadow-sm">
            <div className="text-sm font-medium text-green-700 mb-1">Best Bid</div>
            <div className="text-3xl font-bold text-green-600">
              {orderBook.best_bid ? `$${orderBook.best_bid}` : '--'}
            </div>
            <div className="text-xs text-green-600 mt-1">Highest buy price</div>
          </div>
          
          <div className="bg-linear-to-br from-amber-50 to-amber-100 border border-amber-200 rounded-lg p-5 shadow-sm">
            <div className="text-sm font-medium text-amber-700 mb-1">Spread</div>
            <div className="text-3xl font-bold text-amber-600">
              ${spread}
            </div>
            <div className="text-xs text-amber-600 mt-1">Bid-ask difference</div>
          </div>
          
          <div className="bg-linear-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-5 shadow-sm">
            <div className="text-sm font-medium text-red-700 mb-1">Best Ask</div>
            <div className="text-3xl font-bold text-red-600">
              {orderBook.best_ask ? `$${orderBook.best_ask}` : '--'}
            </div>
            <div className="text-xs text-red-600 mt-1">Lowest sell price</div>
          </div>
        </div>

        {/* Order Book Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Bids */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-linear-to-r from-green-50 to-emerald-50 border-b border-green-200 px-6 py-4">
              <h2 className="text-xl font-semibold text-gray-900">Buy Orders (Bids)</h2>
              <p className="text-sm text-gray-600 mt-1">Highest prices first</p>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-3 gap-4 text-xs font-semibold text-gray-500 uppercase mb-3 px-3">
                <div>Price</div>
                <div className="text-right">Quantity</div>
                <div className="text-right">Orders</div>
              </div>
              <div className="space-y-1 max-h-96 overflow-y-auto">
                {orderBook.bids && orderBook.bids.length > 0 ? (
                  orderBook.bids.map(([price, qty, numOrders], idx) => (
                    <div 
                      key={idx}
                      className="grid grid-cols-3 gap-4 bg-green-50 hover:bg-green-100 rounded-lg px-3 py-2.5 transition-colors border-l-3 border-l-green-500"
                    >
                      <div className="font-mono font-semibold text-green-700">${price}</div>
                      <div className="text-right font-mono text-gray-700">{parseFloat(qty).toFixed(4)}</div>
                      <div className="text-right font-mono text-gray-500 text-sm">{numOrders}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-400 py-12">
                    <div className="text-4xl mb-2">📊</div>
                    <div>No buy orders</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Asks */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-linear-to-r from-red-50 to-rose-50 border-b border-red-200 px-6 py-4">
              <h2 className="text-xl font-semibold text-gray-900">Sell Orders (Asks)</h2>
              <p className="text-sm text-gray-600 mt-1">Lowest prices first</p>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-3 gap-4 text-xs font-semibold text-gray-500 uppercase mb-3 px-3">
                <div>Price</div>
                <div className="text-right">Quantity</div>
                <div className="text-right">Orders</div>
              </div>
              <div className="space-y-1 max-h-96 overflow-y-auto">
                {orderBook.asks && orderBook.asks.length > 0 ? (
                  orderBook.asks.map(([price, qty, numOrders], idx) => (
                    <div 
                      key={idx}
                      className="grid grid-cols-3 gap-4 bg-red-50 hover:bg-red-100 rounded-lg px-3 py-2.5 transition-colors border-l-3 border-l-red-500"
                    >
                      <div className="font-mono font-semibold text-red-700">${price}</div>
                      <div className="text-right font-mono text-gray-700">{parseFloat(qty).toFixed(4)}</div>
                      <div className="text-right font-mono text-gray-500 text-sm">{numOrders}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-400 py-12">
                    <div className="text-4xl mb-2">📈</div>
                    <div>No sell orders</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}