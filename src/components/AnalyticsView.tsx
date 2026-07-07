/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { 
  BarChart2, Users, Monitor, Smartphone, RefreshCw, 
  History, Eye, ExternalLink, Globe 
} from 'lucide-react';

interface PageStat {
  route: string;
  views: number;
}

interface LiveView {
  id: number;
  route: string;
  timestamp: string;
  referrer: string;
  isMobile: boolean;
}

interface AnalyticsSummary {
  totalPageviews: number;
  totalUniqueVisitors: number;
  pages: PageStat[];
  devices: {
    mobile: number;
    desktop: number;
  };
  latestViews: LiveView[];
}

export default function AnalyticsView() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    
    setError(null);
    try {
      const summary = await api.getAnalyticsSummary();
      setData(summary);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch analytics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="py-24 text-center space-y-4 animate-pulse">
        <div className="inline-block p-4 bg-brand-green-light rounded-full text-brand-gold">
          <RefreshCw size={28} className="animate-spin" />
        </div>
        <p className="font-mono text-xs text-stone-400">Loading Real-Time Visibility Analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16 text-center max-w-md mx-auto space-y-4">
        <div className="bg-red-50 p-4 rounded-lg border border-red-100 text-red-600 text-xs">
          <p className="font-semibold mb-1">Could Not Retrieve Visitor Log</p>
          <p className="font-light">{error}</p>
        </div>
        <button
          onClick={() => fetchAnalytics()}
          className="px-4 py-2 bg-brand-green-dark text-white text-[10px] uppercase tracking-widest font-bold rounded hover:bg-brand-green-medium transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const totalPageviews = data?.totalPageviews || 0;
  const totalUniqueVisitors = data?.totalUniqueVisitors || 0;
  const pages = data?.pages || [];
  const devices = data?.devices || { mobile: 0, desktop: 0 };
  const latestViews = data?.latestViews || [];

  const mobilePercentage = totalPageviews > 0 ? Math.round((devices.mobile / totalPageviews) * 100) : 0;
  const desktopPercentage = totalPageviews > 0 ? Math.round((devices.desktop / totalPageviews) * 100) : 0;

  return (
    <div className="space-y-8 animate-fade-in" id="analytics-console-tab">
      
      {/* Header and Refresh Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-50 pb-4 gap-4">
        <div>
          <span className="text-[9px] tracking-widest font-bold text-brand-gold uppercase block">Zenvaiya Monitor</span>
          <h2 className="font-serif text-xl text-brand-green-dark tracking-wide font-medium">Real-Time Visibility Analytics</h2>
        </div>
        <button
          onClick={() => fetchAnalytics(true)}
          disabled={refreshing}
          className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] uppercase tracking-widest font-bold transition-all rounded flex items-center justify-center gap-1.5 border border-stone-200 cursor-pointer"
        >
          <RefreshCw size={12} className={`${refreshing ? 'animate-spin text-brand-gold' : ''}`} />
          <span>{refreshing ? 'Refreshing Log...' : 'Refresh Statistics'}</span>
        </button>
      </div>

      {/* KPI Cards row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Views Card */}
        <div className="bg-stone-50 p-5 rounded-lg border border-stone-100 flex items-center gap-4 relative overflow-hidden group">
          <div className="p-3.5 bg-brand-green-light rounded-full text-brand-green-medium shrink-0">
            <Eye size={20} className="text-brand-gold" />
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-widest text-stone-400 font-bold">Total Pageviews</p>
            <h3 className="font-serif text-3xl text-brand-green-dark font-medium">{totalPageviews}</h3>
            <p className="text-[10px] text-stone-400 font-light mt-0.5">All page hit requests</p>
          </div>
          <div className="absolute top-0 right-0 h-16 w-16 bg-brand-gold/5 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500" />
        </div>

        {/* Unique Visitors Card */}
        <div className="bg-stone-50 p-5 rounded-lg border border-stone-100 flex items-center gap-4 relative overflow-hidden group">
          <div className="p-3.5 bg-brand-green-light rounded-full text-brand-green-medium shrink-0">
            <Users size={20} className="text-brand-gold" />
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-widest text-stone-400 font-bold">Unique Visitors</p>
            <h3 className="font-serif text-3xl text-brand-green-dark font-medium">{totalUniqueVisitors}</h3>
            <p className="text-[10px] text-stone-400 font-light mt-0.5">Distinct user browsers</p>
          </div>
          <div className="absolute top-0 right-0 h-16 w-16 bg-brand-gold/5 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500" />
        </div>

        {/* Device Breakdown Card */}
        <div className="bg-stone-50 p-5 rounded-lg border border-stone-100 flex flex-col justify-between gap-4 relative overflow-hidden">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-brand-green-light rounded-full text-brand-green-medium shrink-0">
              <Monitor size={16} className="text-brand-gold" />
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-widest text-stone-400 font-bold">Traffic Device Split</p>
              <div className="flex items-center gap-3 font-mono text-[10px] text-stone-600 font-semibold mt-0.5">
                <span className="flex items-center gap-1"><Monitor size={10} /> Desktop: {desktopPercentage}%</span>
                <span className="flex items-center gap-1"><Smartphone size={10} /> Mobile: {mobilePercentage}%</span>
              </div>
            </div>
          </div>
          <div className="w-full bg-stone-200 h-1.5 rounded-full overflow-hidden flex">
            <div className="bg-brand-green-dark h-full" style={{ width: `${desktopPercentage}%` }} title={`Desktop: ${desktopPercentage}%`} />
            <div className="bg-brand-gold h-full" style={{ width: `${mobilePercentage}%` }} title={`Mobile: ${mobilePercentage}%`} />
          </div>
        </div>

      </div>

      {/* Main Content Grid: Pages & Live Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Popular Pages list (6 cols) */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-stone-100 p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
            <BarChart2 size={16} className="text-brand-gold" />
            <h3 className="font-serif text-sm font-semibold text-brand-green-dark">Most Visited Pages</h3>
          </div>

          {pages.length === 0 ? (
            <div className="py-12 text-center text-xs text-stone-400 font-light font-mono">
              No pageview records available.
            </div>
          ) : (
            <div className="space-y-4">
              {pages.map((item, idx) => {
                const percentage = totalPageviews > 0 ? Math.round((item.views / totalPageviews) * 100) : 0;
                return (
                  <div key={idx} className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-stone-700 font-medium">
                      <span className="truncate max-w-[200px]" title={item.route}>{item.route}</span>
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-stone-500 shrink-0">
                        <span>{item.views} views</span>
                        <span className="text-stone-300">|</span>
                        <span>{percentage}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-brand-green-medium h-full rounded-full" 
                        style={{ width: `${percentage}%` }} 
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Live View Feed (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-stone-100 p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-2 justify-between">
            <div className="flex items-center gap-2">
              <History size={16} className="text-brand-gold animate-pulse" />
              <h3 className="font-serif text-sm font-semibold text-brand-green-dark">Live Visitor Stream</h3>
            </div>
            <span className="text-[9px] uppercase bg-brand-green-light text-brand-green-medium font-bold font-mono px-2 py-0.5 rounded border border-brand-green-medium/10">
              Live Feed
            </span>
          </div>

          {latestViews.length === 0 ? (
            <div className="py-16 text-center text-xs text-stone-400 font-light font-mono">
              Waiting for incoming client connections...
            </div>
          ) : (
            <div className="space-y-3.5 divide-y divide-stone-50 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
              {latestViews.map((item, idx) => (
                <div key={item.id || idx} className="pt-3.5 first:pt-0 flex items-start justify-between gap-4 text-xs">
                  <div className="space-y-1 overflow-hidden">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-stone-800 font-serif truncate max-w-[180px] md:max-w-[250px]" title={item.route}>
                        {item.route}
                      </span>
                      <span className="bg-stone-100 text-stone-500 text-[8px] font-mono px-1.5 py-0.5 rounded shrink-0 flex items-center gap-0.5">
                        {item.isMobile ? <Smartphone size={8} /> : <Monitor size={8} />}
                        <span>{item.isMobile ? 'Mobile' : 'Desktop'}</span>
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-400 truncate max-w-sm" title={item.referrer}>
                      <span className="font-mono text-[9px] uppercase tracking-wider text-stone-300 mr-1">Referrer:</span> 
                      {item.referrer}
                    </p>
                  </div>
                  
                  <div className="text-right shrink-0">
                    <p className="text-[9px] text-stone-400 font-mono">
                      {new Date(item.timestamp).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </p>
                    <p className="text-[8px] text-stone-300 font-mono">
                      {new Date(item.timestamp).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
