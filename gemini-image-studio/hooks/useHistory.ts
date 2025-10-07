
import { useState, useEffect, useCallback } from 'react';
import type { HistoryItem } from '../types';

const HISTORY_STORAGE_KEY = 'gemini-image-studio-history';

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to load history from localStorage", error);
      // If parsing fails, clear the corrupted data
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    try {
      // Avoid saving an empty array on initial render before history is loaded
      if (history.length > 0 || localStorage.getItem(HISTORY_STORAGE_KEY)) {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
      }
    } catch (error) {
      console.error("Failed to save history to localStorage", error);
    }
  }, [history]);

  const addHistoryItem = useCallback((item: HistoryItem) => {
    setHistory(prevHistory => {
      // Add to the beginning of the array so newest appears first
      const newHistory = [item, ...prevHistory];
      // Optional: Limit history size to prevent localStorage from getting too large
      // const MAX_HISTORY_SIZE = 50;
      // if (newHistory.length > MAX_HISTORY_SIZE) {
      //   newHistory.length = MAX_HISTORY_SIZE;
      // }
      return newHistory;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  }, []);

  return { history, addHistoryItem, clearHistory };
}
