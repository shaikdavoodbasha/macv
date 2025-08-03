import React from 'react';
import Link from 'next/link';
import { FiStar, FiAlertCircle } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const CoinTable = ({ coins, toggleWatchlist, watchlist, loading, error }) => {
  const handleWatchlistToggle = (coinId, coinName) => {
    const isAdding = !watchlist.includes(coinId);
    toggleWatchlist(coinId);
    
    toast.success(
      <div className="flex items-center gap-2">
        <FiStar className={isAdding ? "text-yellow-400 fill-yellow-400" : "text-gray-400"} />
        <span>{coinName} {isAdding ? 'added to' : 'removed from'} watchlist</span>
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

  // Skeleton load
  const SkeletonRow = () => (
    <tr className="border-b border-gray-800">
      {[...Array(7)].map((_, i) => (
        <td key={i} className="p-4">
          <div className="h-6 bg-gray-800 rounded animate-pulse"></div>
        </td>
      ))}
    </tr>
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-800/80 backdrop-blur-sm border-b border-gray-700">
            <th className="p-3 sm:p-4 text-left text-gray-400 font-medium hidden sm:table-cell">#</th>
            <th className="p-3 sm:p-4 text-left text-gray-400 font-medium">Coin</th>
            <th className="p-3 sm:p-4 text-right text-gray-400 font-medium">Price</th>
            <th className="p-3 sm:p-4 text-right text-gray-400 font-medium hidden md:table-cell">24h %</th>
            <th className="p-3 sm:p-4 text-right text-gray-400 font-medium hidden lg:table-cell">Market Cap</th>
            <th className="p-3 sm:p-4 text-right text-gray-400 font-medium hidden md:table-cell">Volume</th>
            <th className="p-3 sm:p-4 text-right text-gray-400 font-medium">Watch</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            [...Array(10)].map((_, i) => <SkeletonRow key={i} />)
          ) : error ? (
            <tr>
              <td colSpan="7" className="p-8 text-center">
                <div className="flex flex-col items-center justify-center gap-3 text-red-400">
                  <FiAlertCircle size={32} />
                  <span>Failed to load data</span>
                  <button 
                    onClick={() => window.location.reload()}
                    className="mt-2 px-4 py-2 bg-gray-800 rounded-md text-gray-200 hover:bg-gray-700 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              </td>
            </tr>
          ) : coins.length === 0 ? (
            <tr>
              <td colSpan="7" className="p-8 text-center">
                <div className="flex flex-col items-center justify-center gap-3 text-gray-400">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    width="32" 
                    height="32" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  <span>No coins found matching your criteria</span>
                </div>
              </td>
            </tr>
          ) : (
            coins.map((coin) => (
              <tr 
                key={coin.id} 
                className="border-b border-gray-800 hover:bg-gray-800/40 transition-colors"
              >
                <td className="p-3 sm:p-4 text-gray-300 hidden sm:table-cell">{coin.market_cap_rank || '-'}</td>
                <td className="p-3 sm:p-4">
                  <Link 
                    href={`/coin/${coin.id}`} 
                    className="flex items-center gap-2 sm:gap-3 hover:text-indigo-400 transition-colors"
                  >
                    <img 
                      src={coin.image} 
                      alt={coin.name} 
                      className="w-5 h-5 sm:w-6 sm:h-6 rounded-full" 
                      loading="lazy"
                    />
                    <div className="flex flex-col sm:block">
                      <span className="font-medium text-gray-100 text-sm sm:text-base">{coin.name}</span>
                      <span className="text-xs text-gray-400 sm:ml-2">{coin.symbol.toUpperCase()}</span>
                    </div>
                  </Link>
                </td>
                <td className="p-3 sm:p-4 text-right text-gray-100">
                  ${coin.current_price?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 }) || '-'}
                </td>
                <td className={`p-3 sm:p-4 text-right hidden md:table-cell ${
                  coin.price_change_percentage_24h >= 0 
                    ? 'text-green-400' 
                    : 'text-red-400'
                }`}>
                  {coin.price_change_percentage_24h?.toFixed(2) || '0.00'}%
                </td>
                <td className="p-3 sm:p-4 text-right text-gray-300 hidden lg:table-cell">
                  ${coin.market_cap?.toLocaleString() || '-'}
                </td>
                <td className="p-3 sm:p-4 text-right text-gray-300 hidden md:table-cell">
                  ${coin.total_volume?.toLocaleString() || '-'}
                </td>
                <td className="p-3 sm:p-4 text-right">
                  <button 
                    onClick={() => handleWatchlistToggle(coin.id, coin.name)}
                    className="text-lg sm:text-xl hover:scale-110 transition-transform"
                    aria-label={watchlist.includes(coin.id) ? 'Remove from watchlist' : 'Add to watchlist'}
                  >
                    <FiStar 
                      className={watchlist.includes(coin.id) 
                        ? "text-yellow-400 fill-yellow-400" 
                        : "text-gray-400 hover:text-yellow-400"
                      } 
                    />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default CoinTable;