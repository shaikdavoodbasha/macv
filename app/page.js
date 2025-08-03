"use client";
import React, { useEffect, useState, useCallback } from "react";
import CoinTable from "../components/CoinTable";
import { FiSearch, FiStar, FiTrendingUp, FiRefreshCw } from "react-icons/fi";
import { useRouter } from "next/navigation";

const Home = () => {
  const router = useRouter();
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filteredCoins, setFilteredCoins] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);

  // Load watchlist from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedWatchlist = JSON.parse(
        localStorage.getItem("watchlist") || "[]"
      );
      setWatchlist(savedWatchlist);
    }
  }, []);

  // Fetch coins data
  useEffect(() => {
    const fetchCoins = async () => {
      try {
        const apiKey = process.env.NEXT_PUBLIC_COINGECKO_API_KEY;
        const headers = new Headers();
        if (apiKey) headers.append("x-cg-demo-api-key", apiKey);

        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&per_page=50&page=${currentPage}&sparkline=true&price_change_percentage=1h,24h,7d`,
          { headers }
        );

        if (!res.ok)
          throw new Error(`API request failed with status ${res.status}`);

        const data = await res.json();
        setCoins(data);
        setFilteredCoins(data);
      } catch (err) {
        setError(err.message || "Failed to load coins");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };
    fetchCoins();
  }, [currentPage, refreshing]);

  // Debounced search function
  const handleSearch = useCallback((searchTerm) => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      const term = searchTerm.toLowerCase();
      const results = coins.filter(
        (coin) =>
          coin.name.toLowerCase().includes(term) ||
          coin.symbol.toLowerCase().includes(term)
      );
      setFilteredCoins(results);
    }, 300); // 300ms debounce delay

    setSearchTimeout(timeout);
  }, [coins, searchTimeout]);

  // Update search term and trigger debounced search
  const updateSearch = (term) => {
    setSearch(term);
    handleSearch(term);
  };

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  const toggleWatchlist = (id) => {
    let updated = watchlist.includes(id)
      ? watchlist.filter((coinId) => coinId !== id)
      : [...watchlist, id];
    setWatchlist(updated);
    localStorage.setItem("watchlist", JSON.stringify(updated));
  };

  const refreshData = () => {
    setRefreshing(true);
  };

  if (loading && !refreshing)
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-white text-2xl">Loading market data...</div>
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-red-400 text-xl">{error}</div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      {/* Header */}
      <header className="pt-8 pb-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
                Crypto Pulse
              </h1>
              <p className="text-gray-400 mt-2">
                Live cryptocurrency market data
              </p>
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row space-x-2 sm:space-x-4">
              <button
                onClick={() => router.push("/watchlist")}
                className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 px-2 sm:px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <FiStar className="text-yellow-300" />
                <span className="text-nowrap">My Watchlist ({watchlist.length})</span>
              </button>
              <button
                onClick={refreshData}
                disabled={refreshing}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                  refreshing ? "bg-gray-700" : "bg-gray-800 hover:bg-gray-700"
                }`}
              >
                <FiRefreshCw
                  className={`${refreshing ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-800/50 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
              <h3 className="text-gray-400 text-sm">Total Market Cap</h3>
              <p className="text-2xl font-semibold">
                $
                {coins
                  .reduce((sum, coin) => sum + coin.market_cap, 0)
                  .toLocaleString()}
              </p>
            </div>
            <div className="bg-gray-800/50 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
              <h3 className="text-gray-400 text-sm">24h Volume</h3>
              <p className="text-2xl font-semibold">
                $
                {coins
                  .reduce((sum, coin) => sum + coin.total_volume, 0)
                  .toLocaleString()}
              </p>
            </div>
            <div className="bg-gray-800/50 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
              <h3 className="text-gray-400 text-sm">Active Coins</h3>
              <p className="text-2xl font-semibold">{coins.length}</p>
            </div>
            <div className="bg-gray-800/50 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
              <h3 className="text-gray-400 text-sm">Dominance</h3>
              <p className="text-2xl font-semibold">
                {coins.length > 0
                  ? (
                      (coins[0].market_cap /
                        coins.reduce((sum, coin) => sum + coin.market_cap, 0)) *
                      100
                    ).toFixed(1) + "%"
                  : "-"}
              </p>
            </div>
          </div>

          {/* Search and Pagination */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0">
            <div className="relative w-full md:w-1/3">
              <FiSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                className="w-full pl-10 pr-4 py-2 bg-gray-800/70 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Search coins..."
                value={search}
                onChange={(e) => updateSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg ${
                  currentPage === 1
                    ? "bg-gray-800 text-gray-600 cursor-not-allowed"
                    : "bg-gray-800 hover:bg-gray-700 cursor-pointer"
                }`}
              >
                Previous
              </button>
              <span className="px-4 py-2 bg-indigo-600 rounded-lg">
                Page {currentPage}
              </span>
              <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* The Table Content */}
      <main className="px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl overflow-hidden border border-gray-700">
            <CoinTable
              coins={filteredCoins}
              toggleWatchlist={toggleWatchlist}
              watchlist={watchlist}
              loading={refreshing}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-gray-800">
        <div className="max-w-7xl mx-auto text-center text-gray-400 text-sm">
          <p>Data provided by CoinGecko API • Updated every 5 minutes</p>
          <p className="mt-1">
            © {new Date().getFullYear()} Crypto Pulse Dashboard
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;