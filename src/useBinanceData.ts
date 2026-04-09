import { useState, useEffect, useRef } from 'react';

export type DepthLevel = {
  price: number;
  quantity: number;
  total?: number;
}

export type Trade = {
  id: number;
  price: number;
  quantity: number;
  side: 'buy' | 'sell';
  time: number;
}

export const useBinanceData = (symbol: string = 'btcusdt') => {
  const [bids, setBids] = useState<DepthLevel[]>([]);
  const [asks, setAsks] = useState<DepthLevel[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [price, setPrice] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const bidsRef = useRef<Map<number, number>>(new Map());
  const asksRef = useRef<Map<number, number>>(new Map());

  useEffect(() => {
    const ws = new WebSocket(`wss://fstream.binance.com/ws/${symbol}@depth@100ms`);
    const tradeWs = new WebSocket(`wss://fstream.binance.com/ws/${symbol}@aggTrade`);

    ws.onopen = () => setIsConnected(true);
    ws.onclose = () => setIsConnected(false);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      // Update Bids
      data.b.forEach(([p, q]: [string, string]) => {
        const price = parseFloat(p);
        const quantity = parseFloat(q);
        if (quantity === 0) bidsRef.current.delete(price);
        else bidsRef.current.set(price, quantity);
      });

      // Update Asks
      data.a.forEach(([p, q]: [string, string]) => {
        const price = parseFloat(p);
        const quantity = parseFloat(q);
        if (quantity === 0) asksRef.current.delete(price);
        else asksRef.current.set(price, quantity);
      });

      // Keep top 100 for each side
      const sortedBids = Array.from(bidsRef.current.entries())
        .sort((a, b) => b[0] - a[0])
        .slice(0, 100)
        .map(([price, quantity]) => ({ price, quantity }));

      const sortedAsks = Array.from(asksRef.current.entries())
        .sort((a, b) => a[0] - b[0])
        .slice(0, 100)
        .map(([price, quantity]) => ({ price, quantity }));

      setBids(sortedBids);
      setAsks(sortedAsks);
    };

    tradeWs.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const newTrade: Trade = {
        id: data.a,
        price: parseFloat(data.p),
        quantity: parseFloat(data.q),
        side: data.m ? 'sell' : 'buy',
        time: data.T,
      };
      
      setPrice(newTrade.price);
      setTrades((prev) => [newTrade, ...prev].slice(0, 50));
    };

    return () => {
      ws.close();
      tradeWs.close();
    };
  }, [symbol]);

  return { bids, asks, trades, price, isConnected };
};
