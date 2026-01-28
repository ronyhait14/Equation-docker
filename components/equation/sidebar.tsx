"use client";

import React from "react";

import {
  Plus,
  FileText,
  Star,
  File,
  Settings,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWatchlist } from "@/lib/watchlist-context";

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  hasDropdown?: boolean;
  badge?: number;
  onClick?: () => void;
}

function NavItem({ icon, label, active, hasDropdown, badge, onClick }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
        active
          ? "bg-gray-100 text-gray-900 font-medium"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      )}
    >
      {icon}
      <span className="flex-1 text-left">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="bg-blue-100 text-blue-600 text-xs font-medium px-2 py-0.5 rounded-full">
          {badge}
        </span>
      )}
      {hasDropdown && <ChevronDown className="w-4 h-4 text-gray-400" />}
    </button>
  );
}

interface SidebarProps {
  onOpenWatchlist?: () => void;
}

export function Sidebar({ onOpenWatchlist }: SidebarProps) {
  const { watchlist } = useWatchlist();
  
  return (
    <aside className="w-56 border-r border-gray-200/60 bg-white/40 p-4 flex flex-col">
      <nav className="space-y-1">
        <NavItem
          icon={<Plus className="w-4 h-4" />}
          label="New Chat"
          active
        />
        <NavItem
          icon={<FileText className="w-4 h-4" />}
          label="Reports"
          hasDropdown
        />
        <NavItem
          icon={<Star className="w-4 h-4" />}
          label="Watchlist"
          badge={watchlist.length}
          onClick={onOpenWatchlist}
        />
        <NavItem
          icon={<File className="w-4 h-4" />}
          label="Documents"
        />
        <NavItem
          icon={<Settings className="w-4 h-4" />}
          label="Settings"
        />
      </nav>
    </aside>
  );
}
