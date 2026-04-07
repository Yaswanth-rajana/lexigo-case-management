import React from 'react';

interface FilterBarProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  selectedStage: string;
  setSelectedStage: (value: string) => void;
  dateFilter: string;
  setDateFilter: (value: string) => void;
  clearFilters: () => void;
  onNewCase: () => void;
}

const FilterBar: React.FC<FilterBarProps> = ({
  searchTerm,
  setSearchTerm,
  selectedStage,
  setSelectedStage,
  dateFilter,
  setDateFilter,
  clearFilters,
  onNewCase,
}) => {
  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8">
      {/* New Case Button */}
      <button
        onClick={onNewCase}
        className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl text-white font-black uppercase tracking-[0.2em] text-[10px] shadow-lg shadow-blue-600/25 active:scale-95 transition-all whitespace-nowrap border border-blue-500/50 flex items-center justify-center gap-2"
      >
        <span>+ NEW CASE</span>
      </button>

      {/* Search Input */}
      <div className="flex-1">
        <input
          type="text"
          placeholder="Search across case directory..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-800 border border-gray-700 rounded-xl px-5 py-3 text-sm text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-600"
        />
      </div>
      
      {/* Filters */}
      <div className="flex gap-3">
        <select
          value={selectedStage}
          onChange={(e) => setSelectedStage(e.target.value)}
          className="bg-slate-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer hover:border-gray-600"
        >
          <option value="All">All Stages</option>
          <option value="Filing">Filing</option>
          <option value="Evidence">Evidence</option>
          <option value="Arguments">Arguments</option>
          <option value="Order Reserved">Order Reserved</option>
        </select>
        
        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="bg-slate-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer hover:border-gray-600"
        >
          <option value="All Dates">Full Calendar</option>
          <option value="Next 7 Days">📅 Next 7 Days</option>
        </select>
        
        <button
          onClick={clearFilters}
          className="bg-gray-700 hover:bg-gray-600 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-gray-200 transition-all shadow-sm active:scale-95 border border-gray-600/50"
          aria-label="Reset all filters"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export default FilterBar;
