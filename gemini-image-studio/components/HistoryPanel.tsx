
import React from 'react';
import type { HistoryItem } from '../types';

interface HistoryPanelProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

const HistoryItemCard: React.FC<{ item: HistoryItem; onSelect: (item: HistoryItem) => void }> = ({ item, onSelect }) => {
  const timeAgo = (timestamp: number): string => {
    const seconds = Math.floor((new Date().getTime() - timestamp) / 1000);
    if (seconds < 60) return "just now";
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
  };

  return (
    <button
      onClick={() => onSelect(item)}
      className="w-full text-left p-3 rounded-lg bg-slate-700 hover:bg-sky-900/50 transition duration-200 flex gap-4 items-center"
    >
      <img
        src={item.generatedContent.images[0]}
        alt="History thumbnail"
        className="w-16 h-16 rounded-md object-cover flex-shrink-0 bg-slate-800"
      />
      <div className="overflow-hidden">
        <p className="text-sm font-semibold text-gray-200 truncate">{item.prompt}</p>
        <p className="text-xs text-gray-400 mt-1">{timeAgo(item.timestamp)}</p>
      </div>
    </button>
  );
};


export const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onSelect, onClear }) => {
  const handleClearClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Are you sure you want to clear your entire generation history? This action cannot be undone.')) {
      onClear();
    }
  };

  return (
    <div className="bg-slate-800 rounded-lg shadow-lg">
       <details className="group">
            <summary className="p-4 font-bold text-xl text-sky-400 cursor-pointer list-none flex justify-between items-center group-hover:bg-slate-700/50 rounded-t-lg">
              History
              <div className="flex items-center gap-4">
                {history.length > 0 && (
                    <button
                        onClick={handleClearClick}
                        className="text-xs font-semibold text-red-400 hover:text-red-300 bg-red-900/50 hover:bg-red-800/50 px-3 py-1 rounded-md transition-colors"
                        title="Clear all history"
                    >
                        Clear All
                    </button>
                )}
                <span className="transform transition-transform duration-200 group-open:rotate-90 text-sky-400">&#9656;</span>
              </div>
            </summary>
            <div className="p-4 border-t border-slate-600 max-h-96 overflow-y-auto">
              {history.length > 0 ? (
                <div className="space-y-3">
                  {history.map(item => (
                    <HistoryItemCard key={item.id} item={item} onSelect={onSelect} />
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">Your generation history will appear here.</p>
              )}
            </div>
       </details>
    </div>
  );
};
