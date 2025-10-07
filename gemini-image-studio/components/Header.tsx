
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-slate-800/50 backdrop-blur-sm shadow-lg sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4 text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">
          Gemini Image Studio
        </h1>
        <p className="text-gray-400 mt-1">
          Create & Edit Images with the Power of AI
        </p>
      </div>
    </header>
  );
};
