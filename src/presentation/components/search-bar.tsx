"use client";

import { Search } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative mb-8">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
      <input
        type="text"
        placeholder="Search markets (e.g. Bitcoin, Elections, Oscars)..."
        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-lg placeholder:text-slate-400 dark:placeholder:text-slate-500"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
