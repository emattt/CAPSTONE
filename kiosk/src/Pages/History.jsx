import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronLeft, ChevronRight, History as HistoryIcon, Calendar, TrendingUp, Zap, Battery } from 'lucide-react';
import { API_ENDPOINTS } from '../config';

export default function History({ isInDashboard = false, onNavigateToDashboard }) {
  const [beginDate, setBeginDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [historyData, setHistoryData] = useState([]);
  const [filteredData, setFilteredData] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(8);
  const [isLoading, setIsLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const tableContainerRef = useRef(null);

  // Auto-redirect to dashboard when screen becomes desktop size
  useEffect(() => {
    const handleResize = () => {
      if (!isInDashboard && window.innerWidth >= 1024 && onNavigateToDashboard) {
        onNavigateToDashboard();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isInDashboard, onNavigateToDashboard]);

  // Calculate items per page dynamically
  useEffect(() => {
    const calculateItemsPerPage = () => {
      if (tableContainerRef.current) {
        const containerHeight = tableContainerRef.current.clientHeight;
        const rowHeight = 56;
        const availableHeight = containerHeight;
        const calculatedItems = Math.floor(availableHeight / rowHeight);
        setItemsPerPage(Math.max(3, calculatedItems));
      }
    };

    calculateItemsPerPage();
    window.addEventListener('resize', calculateItemsPerPage);
    return () => window.removeEventListener('resize', calculateItemsPerPage);
  }, []);

  // Fetch history data from API
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const params = new URLSearchParams({
          page: currentPage,
          per_page: itemsPerPage
        });

        if (beginDate && endDate) {
          params.append('begin_date', beginDate);
          params.append('end_date', endDate);
        }

        const response = await fetch(`${API_ENDPOINTS.HISTORY}?${params}`);
        const result = await response.json();
        
        if (result.success) {
          setHistoryData(result.data);
          setTotalPages(result.pagination.total_pages);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching history:', error);
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [currentPage, itemsPerPage]);

  const displayData = filteredData || historyData;
  const currentData = displayData;

  const handleSearch = async () => {
    if (beginDate && endDate) {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          page: 1,
          per_page: itemsPerPage,
          begin_date: beginDate,
          end_date: endDate
        });

        const response = await fetch(`${API_ENDPOINTS.HISTORY}?${params}`);
        const result = await response.json();
        
        if (result.success) {
          setFilteredData(result.data);
          setTotalPages(result.pagination.total_pages);
          setCurrentPage(1);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error searching history:', error);
        setIsLoading(false);
      }

      if (tableContainerRef.current) {
        tableContainerRef.current.scrollTop = 0;
      }
    }
  };

  const handleReset = () => {
    setBeginDate('');
    setEndDate('');
    setFilteredData(null);
    setCurrentPage(1);
    
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollTop = 0;
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollTop = 0;
    }
  };

  // Calculate summary stats
  const totalSteps = displayData.reduce((sum, item) => sum + item.stepsCounted, 0);
  const totalEnergy = displayData.reduce((sum, item) => sum + item.energyHarvested, 0).toFixed(2);
  const totalDevices = displayData.reduce((sum, item) => sum + item.devicesCharged, 0);
  const avgAccuracy = displayData.length > 0 
    ? (displayData.reduce((sum, item) => sum + item.accuracy, 0) / displayData.length).toFixed(1)
    : '0.0';

  const borderClass = isInDashboard ? 'border-2 border-emerald-500 dark:border-emerald-600' : 'border border-gray-200 dark:border-gray-700';

  return (
    <div className={`h-full flex flex-col bg-white dark:bg-gray-800 rounded-xl ${borderClass} shadow-lg overflow-hidden ${!isInDashboard ? 'pb-19' : ''}`}>
      
      {/* CONSISTENT HEADER - only when in dashboard (desktop mode) */}
      {isInDashboard ? (
        <div className="shrink-0 p-2 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
          <div className="flex items-center justify-between mb-1.5 shrink-0">
            <div className="flex items-center gap-1.5">
              <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-1.5 rounded-lg shadow-md">
                <HistoryIcon className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-xs font-black text-gray-800 dark:text-white">HISTORY</h3>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-bold">Session Records</p>
              </div>
            </div>
          </div>
          
          {/* Filter Section - Compact */}
          <div className="space-y-1">
            <div className="grid grid-cols-1 gap-1">
              <div className="relative">
                <Calendar className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
                <input
                  type="date"
                  value={beginDate}
                  onChange={(e) => setBeginDate(e.target.value)}
                  placeholder="Begin Date"
                  className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg pl-7 pr-2 py-1 text-xs text-gray-800 dark:text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                />
              </div>
              <div className="relative">
                <Calendar className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  placeholder="End Date"
                  className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg pl-7 pr-2 py-1 text-xs text-gray-800 dark:text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-1">
              <button 
                onClick={handleSearch} 
                className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold py-1 px-2 rounded-lg transition-all flex items-center justify-center gap-1 text-xs shadow-md hover:shadow-lg"
              >
                <Search className="w-3 h-3" />
                Search
              </button>
              <button 
                onClick={handleReset} 
                className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-bold py-1 px-2 rounded-lg border border-gray-300 dark:border-gray-600 transition-all text-xs shadow-sm hover:shadow-md"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Summary Stats - Mini */}
          <div className="grid grid-cols-4 gap-0.5 mt-1.5">
            <div className="bg-white dark:bg-gray-700 rounded p-0.5 text-center border border-gray-200 dark:border-gray-600">
              <p className="text-[8px] text-gray-500 dark:text-gray-400 leading-tight">Steps</p>
              <p className="text-xs font-black text-blue-600 dark:text-blue-400 leading-tight">{(totalSteps / 1000).toFixed(1)}k</p>
            </div>
            <div className="bg-white dark:bg-gray-700 rounded p-0.5 text-center border border-gray-200 dark:border-gray-600">
              <p className="text-[8px] text-gray-500 dark:text-gray-400 leading-tight">Energy</p>
              <p className="text-xs font-black text-emerald-600 dark:text-emerald-400 leading-tight">{totalEnergy}</p>
            </div>
            <div className="bg-white dark:bg-gray-700 rounded p-0.5 text-center border border-gray-200 dark:border-gray-600">
              <p className="text-[8px] text-gray-500 dark:text-gray-400 leading-tight">Devices</p>
              <p className="text-xs font-black text-orange-600 dark:text-orange-400 leading-tight">{totalDevices}</p>
            </div>
            <div className="bg-white dark:bg-gray-700 rounded p-0.5 text-center border border-gray-200 dark:border-gray-600">
              <p className="text-[8px] text-gray-500 dark:text-gray-400 leading-tight">Accuracy</p>
              <p className="text-xs font-black text-purple-600 dark:text-purple-400 leading-tight">{avgAccuracy}%</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="shrink-0 p-3 md:p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
          <h3 className="text-sm md:text-base lg:text-lg font-bold text-gray-800 dark:text-white mb-2 md:mb-3">HISTORY</h3>
          
          {/* Filter Section */}
          <div className="space-y-1.5 md:space-y-2">
            <div className="grid grid-cols-1 gap-1.5 md:gap-2">
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={beginDate}
                  onChange={(e) => setBeginDate(e.target.value)}
                  placeholder="Begin Date"
                  className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg pl-10 pr-3 py-1.5 md:py-2 text-xs text-gray-800 dark:text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  placeholder="End Date"
                  className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg pl-10 pr-3 py-1.5 md:py-2 text-xs text-gray-800 dark:text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-1.5 md:gap-2">
              <button 
                onClick={handleSearch} 
                className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold py-1.5 md:py-2 px-2 md:px-3 rounded-lg transition-all flex items-center justify-center gap-1 text-xs shadow-md hover:shadow-lg"
              >
                <Search className="w-3 h-3" />
                Search
              </button>
              <button 
                onClick={handleReset} 
                className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-bold py-1.5 md:py-2 px-2 md:px-3 rounded-lg border border-gray-300 dark:border-gray-600 transition-all text-xs shadow-sm hover:shadow-md"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scrollable Content - Cards Design */}
      <div ref={tableContainerRef} className="flex-1 overflow-y-auto p-2">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
              <p className="text-sm text-gray-500">Loading history...</p>
            </div>
          </div>
        ) : currentData.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">No records found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {currentData.map((item) => (
              <div 
                key={item.id} 
                className="bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-700 dark:to-blue-900/20 rounded-lg p-2 border-l-4 border-blue-500 hover:shadow-md transition-all hover:scale-[1.01]"
              >
                {/* Date Header */}
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs font-black text-gray-800 dark:text-white">{item.date}</span>
                  </div>
                  <div className="bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {item.accuracy}%
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-4 gap-1.5">
                  <div className="bg-white dark:bg-gray-600 rounded-lg p-1.5 text-center border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-center gap-0.5 mb-0.5">
                      <TrendingUp className="w-2.5 h-2.5 text-blue-600 dark:text-blue-400" />
                      <p className="text-[9px] text-gray-600 dark:text-gray-300 font-semibold">Steps</p>
                    </div>
                    <p className="text-xs font-black text-blue-600 dark:text-blue-400">{item.stepsCounted}</p>
                  </div>

                  <div className="bg-white dark:bg-gray-600 rounded-lg p-1.5 text-center border border-purple-200 dark:border-purple-800">
                    <div className="flex items-center justify-center gap-0.5 mb-0.5">
                      <TrendingUp className="w-2.5 h-2.5 text-purple-600 dark:text-purple-400" />
                      <p className="text-[9px] text-gray-600 dark:text-gray-300 font-semibold">Pred</p>
                    </div>
                    <p className="text-xs font-black text-purple-600 dark:text-purple-400">{item.stepsPredicted}</p>
                  </div>

                  <div className="bg-white dark:bg-gray-600 rounded-lg p-1.5 text-center border border-emerald-200 dark:border-emerald-800">
                    <div className="flex items-center justify-center gap-0.5 mb-0.5">
                      <Zap className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                      <p className="text-[9px] text-gray-600 dark:text-gray-300 font-semibold">kWh</p>
                    </div>
                    <p className="text-xs font-black text-emerald-600 dark:text-emerald-400">{item.energyHarvested}</p>
                  </div>

                  <div className="bg-white dark:bg-gray-600 rounded-lg p-1.5 text-center border border-orange-200 dark:border-orange-800">
                    <div className="flex items-center justify-center gap-0.5 mb-0.5">
                      <Battery className="w-2.5 h-2.5 text-orange-600 dark:text-orange-400" />
                      <p className="text-[9px] text-gray-600 dark:text-gray-300 font-semibold">Dev</p>
                    </div>
                    <p className="text-xs font-black text-orange-600 dark:text-orange-400">{item.devicesCharged}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fixed Footer - Pagination */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-2 py-1.5 bg-gradient-to-r from-gray-100 to-blue-100 dark:from-gray-700 dark:to-blue-900/20 border-t-2 border-blue-500">
        <div className="text-xs text-gray-700 dark:text-gray-200 font-bold">
          Page {currentPage} of {totalPages}
        </div>
        
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="p-1 rounded-lg bg-white dark:bg-gray-800 border-2 border-blue-500 dark:border-blue-600 hover:bg-blue-50 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          </button>
          
          <div className="flex items-center gap-0.5">
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => handlePageChange(idx + 1)}
                className={`w-1.5 h-1.5 rounded-full transition-all ${
                  currentPage === idx + 1 
                    ? 'bg-blue-600 w-4' 
                    : 'bg-gray-300 dark:bg-gray-600 hover:bg-blue-400'
                }`}
              />
            ))}
          </div>
          
          <button
            onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="p-1 rounded-lg bg-white dark:bg-gray-800 border-2 border-blue-500 dark:border-blue-600 hover:bg-blue-50 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
          >
            <ChevronRight className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          </button>
        </div>
      </div>
    </div>
  );
}