'use client'
import React, { useEffect, useState } from 'react';
import CoinTable from '../../components/CoinTable';
import { FiStar, FiArrowLeft, FiRefreshCw } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const WatchlistPage = () => {
  const router = useRouter();
  const [watchlist, setWatchlist] = useState([]);
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('watchlist') || '[]');
    setWatchlist(saved);
  }, []);

  useEffect(() => {
    if (watchlist.length === 0) {
      setLoading(false);
      return;
    }

    const fetchWatchlist = async () => {
      try {
        setRefreshing(true);
        const apiKey = process.env.NEXT_PUBLIC_COINGECKO_API_KEY;
        const headers = new Headers();
        if (apiKey) headers.append('x-cg-demo-api-key', apiKey);

        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${watchlist.join(',')}&sparkline=true`,
          { headers }
        );
        const data = await res.json();
        setCoins(data);
      } catch (err) {
        toast.error('Failed to load watchlist data');
        console.error('Error loading watchlist coins:', err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };

    fetchWatchlist();
  }, [watchlist]);

  const handleRemoveFromWatchlist = (id, name) => {
    const updated = watchlist.filter((coinId) => coinId !== id);
    setWatchlist(updated);
    localStorage.setItem('watchlist', JSON.stringify(updated));
    
    toast.success(
      <div className="flex items-center gap-2">
        <FiStar className="text-yellow-400" />
        <span>{name} removed from watchlist</span>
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
  };

  const refreshData = () => {
    setRefreshing(true);
    const saved = JSON.parse(localStorage.getItem('watchlist') || '[]');
    setWatchlist(saved); // Triggers re-fetch
  };

  if (loading && !refreshing) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
      <div className="text-white text-2xl">Loading your watchlist...</div>
    </div>
  );

  if (watchlist.length === 0) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
      <div className="text-center p-8 max-w-md">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-800 rounded-full mb-4">
          <FiStar className="text-3xl text-yellow-400" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Watchlist Empty</h1>
        <p className="text-gray-400 mb-6">
          You haven't added any coins yet. Click the star icon on coins to add them here.
        </p>
        <button
          onClick={() => router.push('/')}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg mx-auto transition-colors"
        >
          <FiArrowLeft /> Browse Coins
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      {/* Header */}
      <header className="pt-8 pb-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-yellow-600">
                My Watchlist
              </h1>
              <p className="text-gray-400 mt-2">
                Tracking {watchlist.length} {watchlist.length === 1 ? 'coin' : 'coins'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => router.push('/')}
                className="flex items-center gap-2 cursor-pointer bg-gray-800 hover:bg-gray-700 px-2 sm:px-4 py-2 rounded-lg transition-colors"
              >
                <FiArrowLeft /> Dashboard
              </button>
              <button 
                onClick={refreshData}
                disabled={refreshing}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors cursor-pointer ${refreshing ? 'bg-gray-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
              >
                <FiRefreshCw className={`${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl overflow-hidden border border-gray-700 shadow-lg">
            <CoinTable 
              coins={coins} 
              toggleWatchlist={(id) => {
                const coin = coins.find(c => c.id === id);
                handleRemoveFromWatchlist(id, coin?.name);
              }} 
              watchlist={watchlist}
              loading={refreshing}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-gray-800">
        <div className="max-w-7xl mx-auto text-center text-gray-400 text-sm">
          <p>Your watchlist is saved in your browser • Updated: {new Date().toLocaleString()}</p>
        </div>
      </footer>
    </div>
  );
};

export default WatchlistPage;




