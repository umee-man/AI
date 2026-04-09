import React from 'react';
import { Scene } from './Scene';
import { useBinanceData } from './useBinanceData';
import { Activity, Zap, TrendingUp, BarChart3 } from 'lucide-react';

function App() {
  const { bids, asks, trades, price, isConnected } = useBinanceData('btcusdt');

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <Scene bids={bids} asks={asks} trades={trades} price={price} />

      <div className="hud-container">
        <div className="top-bar">
          <div className="stats-card">
            <h1 className="title">
              <Zap size={24} color="#00ffaa" />
              COSMOS TERMINAL
            </h1>
            <div className={`status-badge ${isConnected ? 'online' : 'offline'}`}>
              <div className="pulse" style={{ backgroundColor: isConnected ? '#00ffaa' : '#ff3366' }}></div>
              {isConnected ? 'Binance Futures Live' : 'Connecting...'}
            </div>
            <div className="legend">
              <div className="legend-item">
                <div className="dot bid"></div>
                <span>Bids (Limit Buy)</span>
              </div>
              <div className="legend-item">
                <div className="dot ask"></div>
                <span>Asks (Limit Sell)</span>
              </div>
            </div>
          </div>

          <div className="stats-card" style={{ textAlign: 'right' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end', color: 'var(--text-secondary)' }}>
              <Activity size={16} />
              <span>MARKET LOAD: HIGH</span>
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 600, marginTop: '0.5rem' }}>
              BTC / USDT <span style={{ color: '#aaa', fontSize: '0.8rem' }}>PERP</span>
            </div>
          </div>
        </div>

        <div className="price-display">
          <div className="price-label">Mark Price</div>
          <div className="price-value" style={{ 
            color: trades[0]?.side === 'buy' ? 'var(--accent-green)' : 'var(--accent-red)' 
          }}>
            {price ? price.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '0.0'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '0.5rem' }}>
             <TrendingUp size={20} color={trades[0]?.side === 'buy' ? '#00ffaa' : '#ff3366'} />
             <span style={{ fontSize: '0.9rem', opacity: 0.6 }}>REALTIME STREAM</span>
          </div>
        </div>

        <div className="bottom-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div className="stats-card">
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>RECENT TRADES</div>
            <div style={{ maxHeight: '100px', overflow: 'hidden', fontSize: '0.8rem' }}>
              {trades.slice(0, 5).map(t => (
                <div key={t.id} style={{ display: 'flex', gap: '1rem', opacity: 0.8 }}>
                  <span style={{ color: t.side === 'buy' ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                    {t.side.toUpperCase()}
                  </span>
                  <span style={{ fontFamily: 'JetBrains Mono' }}>{t.price}</span>
                  <span style={{ color: 'rgba(255,255,255,0.4)' }}>{t.quantity.toFixed(3)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="stats-card" style={{ minWidth: '200px' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
               <BarChart3 size={16} color="#00ffaa" />
               <span style={{ fontSize: '0.8rem' }}>DEPTH INTENSITY</span>
             </div>
             <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ 
                  width: '70%', 
                  height: '100%', 
                  background: 'linear-gradient(90deg, var(--accent-green), var(--accent-red))' 
                }}></div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
