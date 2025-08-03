'use client'
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FiArrowLeft, FiStar, FiExternalLink } from 'react-icons/fi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'react-hot-toast';

const CoinDetail = () => {
  const { id } = useParams();
  const router = useRouter();
  const [coin, setCoin] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7');
  const [chartData, setChartData] = useState([]);
  const [watchlist, setWatchlist] = useState([]);

  //  watchlist from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = JSON.parse(localStorage.getItem('watchlist') || '[]');
      setWatchlist(saved);
    }
  }, []);

  // Fetch coin data
  useEffect(() => {
    const fetchCoinData = async () => {
      try {
        setLoading(true);
        const apiKey = process.env.NEXT_PUBLIC_COINGECKO_API_KEY;
        const headers = new Headers();
        if (apiKey) headers.append('x-cg-demo-api-key', apiKey);

        // Fetch coin details
        const coinRes = await fetch(
          `https://api.coingecko.com/api/v3/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`,
          { headers }
        );
        const coinData = await coinRes.json();

        // Fetch chart data
        const chartRes = await fetch(
          `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=${timeRange}`,
          { headers }
        );
        const chartData = await chartRes.json();

        setCoin(coinData);
        setChartData(
          chartData.prices.map(([timestamp, price]) => ({
            date: new Date(timestamp).toLocaleDateString(),
            price: price
          }))
        );
      } catch (err) {
        setError('Failed to fetch coin details.');
        toast.error('Could not load coin data');
      } finally {
        setLoading(false);
      }
    };

    fetchCoinData();
  }, [id, timeRange]);

  const toggleWatchlist = () => {
    const isInWatchlist = watchlist.includes(id);
    let updated = [];
    
    if (isInWatchlist) {
      updated = watchlist.filter(coinId => coinId !== id);
      toast.success(
        <div className="flex items-center gap-2">
          <FiStar className="text-yellow-400" />
          <span>{coin.name} removed from watchlist</span>
        </div>,
        {
          position: 'bottom-right',
          style: {
            background: '#1F2937',
            color: '#F9FAFB',
            border: '1px solid #374151'
          }
        }
      );
    } else {
      updated = [...watchlist, id];
      toast.success(
        <div className="flex items-center gap-2">
          <FiStar className="text-yellow-400 fill-yellow-400" />
          <span>{coin.name} added to watchlist</span>
        </div>,
        {
          position: 'bottom-right',
          style: {
            background: '#1F2937',
            color: '#F9FAFB',
            border: '1px solid #374151'
          }
        }
      );
    }
    
    setWatchlist(updated);
    localStorage.setItem('watchlist', JSON.stringify(updated));
  };

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
      <div className="text-white text-2xl">Loading coin data...</div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
      <div className="text-red-400 text-xl">{error}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      {/* Header */}
      <header className="pt-8 pb-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-start">
            <div>
              <button 
                onClick={() => router.push('/')}
                className="flex items-center gap-2 text-gray-400 cursor-pointer hover:text-white transition-colors mb-6"
              >
                <FiArrowLeft /> Back to Dashboard
              </button>
              
              <div className="flex items-center gap-4">
                <img 
                  src={coin.image.large} 
                  alt={coin.name} 
                  className="w-12 h-12 rounded-full" 
                />
                <div>
                  <h1 className="text-xl sm:text-2xl text-nowrap lg:text-3xl font-bold">
                    {coin.name} <span className="text-gray-400">{coin.symbol.toUpperCase()}</span>
                  </h1>
                  <p className="text-gray-400">Rank: #{coin.market_cap_rank}</p>
                </div>
              </div>
            </div>
            
            <button
              onClick={toggleWatchlist}
              className="flex items-center gap-2 cursor-pointer bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors"
            >
              <FiStar className={watchlist.includes(id) ? "text-yellow-400 fill-yellow-400" : "text-gray-400"} />
              {watchlist.includes(id) ? 'In Watchlist' : 'Add to Watchlist'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          {/*  Chart */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 mb-8 border border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold">
                  ${coin.market_data.current_price.usd.toLocaleString()}
                </h2>
                <p className={`text-lg ${
                  coin.market_data.price_change_percentage_24h >= 0 
                    ? 'text-green-400' 
                    : 'text-red-400'
                }`}>
                  {coin.market_data.price_change_percentage_24h.toFixed(2)}% (24h)
                </p>
              </div>
              <div className="flex gap-2">
                {['1', '7', '30', '90'].map((days) => (
                  <button
                    key={days}
                    onClick={() => setTimeRange(days)}
                    className={`px-3 py-1 rounded-lg ${
                      timeRange === days 
                        ? 'bg-indigo-600 text-white' 
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {days === '1' ? '24h' : `${days}d`}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="date" 
                    tick={{ fill: '#9CA3AF' }}
                    tickFormatter={(value) => {
                      if (timeRange === '1') return new Date(value).toLocaleTimeString();
                      return value;
                    }}
                  />
                  <YAxis 
                    domain={['auto', 'auto']} 
                    tick={{ fill: '#9CA3AF' }}
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <Tooltip 
                    contentStyle={{
                      background: '#1F2937',
                      borderColor: '#374151',
                      borderRadius: '0.5rem'
                    }}
                    formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Price']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#8884d8" 
                    fillOpacity={1} 
                    fill="url(#colorPrice)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Stats  */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Market Data */}
            <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
              <h3 className="text-xl font-semibold mb-4">Market Data</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Market Cap</span>
                  <span>${coin.market_data.market_cap.usd.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">24h Trading Vol</span>
                  <span>${coin.market_data.total_volume.usd.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Circulating Supply</span>
                  <span>{coin.market_data.circulating_supply.toLocaleString()} {coin.symbol.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Supply</span>
                  <span>
                    {coin.market_data.total_supply 
                      ? `${coin.market_data.total_supply.toLocaleString()} ${coin.symbol.toUpperCase()}`
                      : '∞'}
                  </span>
                </div>
              </div>
            </div>

            {/* Price Changes */}
            <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
              <h3 className="text-xl font-semibold mb-4">Price Changes</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">1h</span>
                  <span className={
                    coin.market_data.price_change_percentage_1h_in_currency.usd >= 0 
                      ? 'text-green-400' 
                      : 'text-red-400'
                  }>
                    {coin.market_data.price_change_percentage_1h_in_currency.usd.toFixed(2)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">24h</span>
                  <span className={
                    coin.market_data.price_change_percentage_24h_in_currency.usd >= 0 
                      ? 'text-green-400' 
                      : 'text-red-400'
                  }>
                    {coin.market_data.price_change_percentage_24h_in_currency.usd.toFixed(2)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">7d</span>
                  <span className={
                    coin.market_data.price_change_percentage_7d_in_currency.usd >= 0 
                      ? 'text-green-400' 
                      : 'text-red-400'
                  }>
                    {coin.market_data.price_change_percentage_7d_in_currency.usd.toFixed(2)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">30d</span>
                  <span className={
                    coin.market_data.price_change_percentage_30d_in_currency.usd >= 0 
                      ? 'text-green-400' 
                      : 'text-red-400'
                  }>
                    {coin.market_data.price_change_percentage_30d_in_currency.usd.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Links */}
            <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
              <h3 className="text-xl font-semibold mb-4">Links</h3>
              <div className="space-y-3">
                {coin.links.homepage.filter(link => link).map((link, index) => (
                  <a 
                    key={index} 
                    href={link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <FiExternalLink /> Official Website
                  </a>
                ))}
                {coin.links.blockchain_site.filter(link => link).slice(0, 2).map((link, index) => (
                  <a 
                    key={index} 
                    href={link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <FiExternalLink /> Blockchain Explorer {index + 1}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-gray-800">
        <div className="max-w-7xl mx-auto text-center text-gray-400 text-sm">
          <p>Data provided by CoinGecko API • Last updated: {new Date(coin.last_updated).toLocaleString()}</p>
        </div>
      </footer>
    </div>
  );
};

export default CoinDetail;