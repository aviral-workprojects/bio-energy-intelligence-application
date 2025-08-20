import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { 
  LayoutDashboard, 
  Plus, 
  Calculator, 
  BarChart3, 
  Map, 
  FileText, 
  User,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import biaLogoPath from "@assets/bia_logo_1755698929016.png";
import type { User as UserType } from "@shared/schema";

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { id: 'waste-log', label: 'Log Waste', icon: Plus, path: '/waste-log' },
  { id: 'calculator', label: 'Feasibility Calculator', icon: Calculator, path: '/calculator' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { id: 'map', label: 'Map View', icon: Map, path: '/map' },
  { id: 'reports', label: 'Reports', icon: FileText, path: '/reports' },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  
  // Get user data from API
  const { data: userData } = useQuery<UserType>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  return (
    <div className="w-64 bg-forest-700 text-white flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-forest-600">
        <div className="flex items-center space-x-3">
          <img src={biaLogoPath} alt="BIA Logo" className="w-10 h-10" />
          <div>
            <h1 className="text-xl font-bold">BIA</h1>
            <p className="text-xs text-forest-200">Bio-energy Intelligence</p>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            
            return (
              <Link key={item.id} href={item.path}>
                <a className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-forest-600 text-white' 
                    : 'hover:bg-forest-600 text-forest-100'
                }`}>
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </a>
              </Link>
            );
          })}
        </div>
      </nav>
      
      {/* User Profile Section */}
      <div className="p-4 border-t border-forest-600">
        <div className="flex items-center space-x-3 p-3 mb-3">
          <div className="w-8 h-8 bg-sage-500 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {userData?.firstName ? `${userData.firstName} ${userData.lastName || ''}`.trim() : userData?.email || 'User'}
            </p>
            <p className="text-xs text-forest-200">Premium Account</p>
          </div>
        </div>
        <Button 
          onClick={handleLogout}
          variant="ghost" 
          size="sm" 
          className="w-full justify-start text-forest-200 hover:text-white hover:bg-forest-600"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
