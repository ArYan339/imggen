
import React from 'react';
import type { PromptCategory } from '../types';

interface PromptSelectorProps {
  categories: PromptCategory[];
  onSelect: (prompt: string) => void;
}

export const PromptSelector: React.FC<PromptSelectorProps> = ({ categories, onSelect }) => {
  return (
    <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-sky-400">Or, Try a Sample Prompt</h2>
      <div className="space-y-2">
        {categories.map((category, index) => (
          <details key={index} className="bg-slate-700/50 rounded-lg group">
            <summary className="p-3 font-semibold cursor-pointer list-none flex justify-between items-center group-hover:bg-slate-700 rounded-t-lg">
              {category.category}
              <span className="transform transition-transform duration-200 group-open:rotate-90 text-sky-400">&#9656;</span>
            </summary>
            <div className="p-3 border-t border-slate-600">
              <ul className="space-y-2">
                {category.prompts.map((p, pIndex) => (
                  <li key={pIndex}>
                    <button
                      onClick={() => onSelect(p.prompt)}
                      className="w-full text-left p-2 rounded-md bg-slate-600 hover:bg-sky-600/50 transition duration-200"
                    >
                      <strong className="text-sky-300">{p.title}:</strong>
                      <span className="text-gray-300 ml-2">{`"${p.prompt.substring(0, 50)}..."`}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
};
