import React, { useState, useEffect } from 'react';

export default function TradeFeed() {
    const [trades, setTrades] = useState([]);
    const [connected, setConnected] = useState(false);
    const [stats, setStats] = useState({
        totalTrades: 0,
        totalVolume: 0,
        lastPrice: null,
        buyCount: 0,
        sellCount: 0
    });

    useEffect(() => {
        const ws = new WebSocket('ws://localhost:8000/ws/trades');

        ws.onopen = () => {
            setConnected(true);
            console.log('Connected to Trade Feed');
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.trades && data.trades.length > 0) {
                const newTrades = data.trades;
                setTrades(prev => [...newTrades, ...prev].slice(0, 100));

                setStats(prev => {
                    const totalVolume = prev.totalVolume + newTrades.reduce((sum, t) => sum + (t.price * t.quantity), 0);
                    const buyCount = prev.buyCount + newTrades.filter(t => t.aggressor_side === 'buy').length;
                    const sellCount = prev.sellCount + newTrades.filter(t => t.aggressor_side === 'sell').length;

                    return {
                        totalTrades: prev.totalTrades + newTrades.length,
                        totalVolume: totalVolume,
                        lastPrice: newTrades[0].price,
                        buyCount,
                        sellCount
                    };
                });
            }
        };

        ws.onclose = () => setConnected(false);
        ws.onerror = () => setConnected(false);

        return () => ws.close();
    }, []);

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            fractionalSecondDigits: 3
        });
    };

    const formatNumber = (num) => {
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(num);
    };

    return (
        <div className="bg-gray-50 min-h-screen p-6">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Trade Execution Feed</h1>
                        <p className="text-gray-600 mt-1">Real-time market trades • BTC-USDT</p>
                    </div>
                    <div className={`px-4 py-2 rounded-lg font-semibold text-sm shadow-sm ${connected
                            ? 'bg-green-100 text-green-700 border border-green-200'
                            : 'bg-red-100 text-red-700 border border-red-200'
                        }`}>
                        <span className="inline-block w-2 h-2 rounded-full mr-2 animate-pulse"
                            style={{ backgroundColor: connected ? '#16a34a' : '#dc2626' }}></span>
                        {connected ? 'LIVE' : 'DISCONNECTED'}
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
                        <div className="text-sm font-medium text-gray-500 mb-1">Total Trades</div>
                        <div className="text-2xl font-bold text-gray-900">{stats.totalTrades.toLocaleString()}</div>
                    </div>

                    <div className="bg-green-50 rounded-lg p-5 shadow-sm border border-green-200">
                        <div className="text-sm font-medium text-green-700 mb-1">Buy Orders</div>
                        <div className="text-2xl font-bold text-green-600">{stats.buyCount}</div>
                    </div>

                    <div className="bg-red-50 rounded-lg p-5 shadow-sm border border-red-200">
                        <div className="text-sm font-medium text-red-700 mb-1">Sell Orders</div>
                        <div className="text-2xl font-bold text-red-600">{stats.sellCount}</div>
                    </div>
                </div>

                {/* Trade Table */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-linear-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900">Recent Executions</h2>
                        <p className="text-sm text-gray-600 mt-1">Live trade activity stream</p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr className="text-gray-700 text-sm font-semibold">
                                    <th className="px-6 py-3 text-left">Time</th>
                                    <th className="px-6 py-3 text-right">Price (USD)</th>
                                    <th className="px-6 py-3 text-right">Quantity (BTC)</th>
                                    <th className="px-6 py-3 text-right">Value (USD)</th>
                                    <th className="px-6 py-3 text-center">Side</th>
                                    <th className="px-6 py-3 text-center hidden md:table-cell">Maker ID</th>
                                    <th className="px-6 py-3 text-center hidden md:table-cell">Taker ID</th>
                                    <th className="px-6 py-3 text-left hidden lg:table-cell">Trade ID</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {trades.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="px-6 py-16 text-center">
                                            <div className="text-gray-400 text-lg">
                                                <div className="mb-2">⏳</div>
                                                <div>Waiting for trades...</div>
                                                <div className="text-sm mt-2">Execute orders to see trade activity</div>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    trades.map((trade, idx) => (
                                        <tr
                                            key={trade.trade_id}
                                            className={`hover:bg-gray-50 transition-colors ${idx === 0 ? 'bg-blue-50 animate-pulse' : 'bg-white'
                                                }`}
                                        >
                                            <td className="px-6 py-4 text-sm font-mono text-gray-600">
                                                {formatTime(trade.timestamp)}
                                            </td>
                                            <td className={`px-6 py-4 text-right font-semibold text-base ${trade.aggressor_side === 'buy' ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                ${formatNumber(trade.price)}
                                            </td>
                                            <td className="px-6 py-4 text-right text-gray-700 font-mono">
                                                {trade.quantity.toFixed(4)}
                                            </td>
                                            <td className="px-6 py-4 text-right text-gray-600 font-mono">
                                                ${formatNumber(trade.price * trade.quantity)}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${trade.aggressor_side === 'buy'
                                                        ? 'bg-green-100 text-green-700 border border-green-200'
                                                        : 'bg-red-100 text-red-700 border border-red-200'
                                                    }`}>
                                                    {trade.aggressor_side === 'buy' ? '↑ BUY' : '↓ SELL'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center text-gray-600 font-mono text-sm hidden md:table-cell">
                                                #{trade.maker_order_id}
                                            </td>
                                            <td className="px-6 py-4 text-center text-gray-600 font-mono text-sm hidden md:table-cell">
                                                #{trade.taker_order_id}
                                            </td>
                                            <td className="px-6 py-4 text-gray-500 font-mono text-xs hidden lg:table-cell">
                                                <span title={trade.trade_id}>
                                                    {trade.trade_id.substring(0, 8)}...
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {trades.length > 0 && (
                        <div className="bg-gray-50 px-6 py-3 text-center text-sm text-gray-600 border-t border-gray-200">
                            Displaying {trades.length} most recent trades
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}