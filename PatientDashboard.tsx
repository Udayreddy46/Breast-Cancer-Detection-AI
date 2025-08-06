import React, { useState } from 'react';
import { Calendar, TrendingUp, FileText, Eye, GitCompare, Download } from 'lucide-react';
import { format, subDays, subMonths } from 'date-fns';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface ScanRecord {
  id: string;
  date: Date;
  malignancyProb: number;
  biradsClass: number;
  confidence: number;
  imageUrl: string;
  notes?: string;
}

const PatientDashboard: React.FC = () => {
  const [selectedScans, setSelectedScans] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'timeline' | 'comparison'>('timeline');

  // Demo scan data
  const scanHistory: ScanRecord[] = [
    {
      id: '1',
      date: new Date(),
      malignancyProb: 0.15,
      biradsClass: 2,
      confidence: 0.89,
      imageUrl: 'https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=400',
      notes: 'Routine screening - no significant changes'
    },
    {
      id: '2',
      date: subMonths(new Date(), 6),
      malignancyProb: 0.12,
      biradsClass: 2,
      confidence: 0.92,
      imageUrl: 'https://images.pexels.com/photos/4386398/pexels-photo-4386398.jpeg?auto=compress&cs=tinysrgb&w=400',
      notes: 'Follow-up scan - stable findings'
    },
    {
      id: '3',
      date: subMonths(new Date(), 12),
      malignancyProb: 0.08,
      biradsClass: 1,
      confidence: 0.94,
      imageUrl: 'https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=400',
      notes: 'Baseline mammogram'
    },
    {
      id: '4',
      date: subMonths(new Date(), 18),
      malignancyProb: 0.05,
      biradsClass: 1,
      confidence: 0.96,
      imageUrl: 'https://images.pexels.com/photos/4386398/pexels-photo-4386398.jpeg?auto=compress&cs=tinysrgb&w=400',
      notes: 'Initial screening'
    }
  ];

  const chartData = {
    labels: scanHistory.map(scan => format(scan.date, 'MMM yyyy')).reverse(),
    datasets: [
      {
        label: 'Malignancy Probability (%)',
        data: scanHistory.map(scan => scan.malignancyProb * 100).reverse(),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Confidence (%)',
        data: scanHistory.map(scan => scan.confidence * 100).reverse(),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 2,
        fill: false,
        tension: 0.4,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Scan History Trends'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: function(value: any) {
            return value + '%';
          }
        }
      }
    }
  };

  const handleScanSelection = (scanId: string) => {
    setSelectedScans(prev => 
      prev.includes(scanId) 
        ? prev.filter(id => id !== scanId)
        : [...prev, scanId].slice(-2) // Limit to 2 scans for comparison
    );
  };

  const getBiradsColor = (biradsClass: number): string => {
    const colors = {
      1: 'bg-green-100 text-green-800',
      2: 'bg-blue-100 text-blue-800',
      3: 'bg-yellow-100 text-yellow-800',
      4: 'bg-orange-100 text-orange-800',
      5: 'bg-red-100 text-red-800'
    };
    return colors[biradsClass as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getRiskLevel = (probability: number): { level: string; color: string } => {
    if (probability < 0.2) return { level: 'Low', color: 'text-green-600' };
    if (probability < 0.4) return { level: 'Moderate', color: 'text-yellow-600' };
    if (probability < 0.6) return { level: 'High', color: 'text-orange-600' };
    return { level: 'Very High', color: 'text-red-600' };
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Patient Dashboard</h1>
          <p className="text-gray-600">Track scan history and compare results over time</p>
        </div>

        {/* View Mode Toggle */}
        <div className="mb-6">
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('timeline')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'timeline'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <TrendingUp className="w-4 h-4 inline mr-2" />
              Timeline View
            </button>
            <button
              onClick={() => setViewMode('comparison')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'comparison'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <GitCompare className="w-4 h-4 inline mr-2" />
              Comparison View
            </button>
          </div>
        </div>

        {viewMode === 'timeline' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Timeline Chart */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Scan History Trends</h2>
              <div className="h-80">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>

            {/* Recent Scan Summary */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Latest Scan</h2>
              {scanHistory[0] && (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-1">
                      {(scanHistory[0].malignancyProb * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-600">Malignancy Risk</div>
                    <div className={`text-sm font-medium mt-1 ${getRiskLevel(scanHistory[0].malignancyProb).color}`}>
                      {getRiskLevel(scanHistory[0].malignancyProb).level} Risk
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">BI-RADS:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getBiradsColor(scanHistory[0].biradsClass)}`}>
                        Class {scanHistory[0].biradsClass}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Confidence:</span>
                      <span className="font-medium">{(scanHistory[0].confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-medium">{format(scanHistory[0].date, 'MMM dd, yyyy')}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Scan History List */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Scan History</h2>
            {viewMode === 'comparison' && (
              <div className="text-sm text-gray-600">
                Select up to 2 scans to compare
              </div>
            )}
          </div>

          <div className="space-y-4">
            {scanHistory.map((scan) => (
              <div 
                key={scan.id}
                className={`border rounded-lg p-4 transition-all ${
                  selectedScans.includes(scan.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {viewMode === 'comparison' && (
                      <input
                        type="checkbox"
                        checked={selectedScans.includes(scan.id)}
                        onChange={() => handleScanSelection(scan.id)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                    )}
                    
                    <div className="flex-shrink-0">
                      <img
                        src={scan.imageUrl}
                        alt="Scan thumbnail"
                        className="w-16 h-16 object-cover rounded-lg bg-gray-100"
                      />
                    </div>
                    
                    <div className="flex-grow">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="flex items-center text-gray-600">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span className="text-sm">{format(scan.date, 'PPP')}</span>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getBiradsColor(scan.biradsClass)}`}>
                          BI-RADS {scan.biradsClass}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Risk:</span>
                          <span className={`ml-1 font-medium ${getRiskLevel(scan.malignancyProb).color}`}>
                            {(scan.malignancyProb * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">Confidence:</span>
                          <span className="ml-1 font-medium">{(scan.confidence * 100).toFixed(1)}%</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Status:</span>
                          <span className="ml-1 font-medium text-green-600">Complete</span>
                        </div>
                      </div>
                      
                      {scan.notes && (
                        <p className="text-sm text-gray-600 mt-2">{scan.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-gray-600 hover:text-blue-600 transition-colors">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-600 hover:text-blue-600 transition-colors">
                      <FileText className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-600 hover:text-blue-600 transition-colors">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Comparison View */}
        {viewMode === 'comparison' && selectedScans.length === 2 && (
          <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Scan Comparison</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {selectedScans.map((scanId) => {
                const scan = scanHistory.find(s => s.id === scanId);
                if (!scan) return null;
                
                return (
                  <div key={scanId} className="space-y-4">
                    <div className="text-center">
                      <h3 className="font-semibold text-gray-900 mb-2">
                        {format(scan.date, 'MMM dd, yyyy')}
                      </h3>
                      <img
                        src={scan.imageUrl}
                        alt="Mammogram scan"
                        className="w-full h-64 object-cover rounded-lg bg-gray-100"
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Malignancy Risk:</span>
                        <span className="font-medium">{(scan.malignancyProb * 100).toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">BI-RADS Class:</span>
                        <span className="font-medium">{scan.biradsClass}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Confidence:</span>
                        <span className="font-medium">{(scan.confidence * 100).toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Comparison Summary */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Comparison Summary</h4>
              {(() => {
                const scan1 = scanHistory.find(s => s.id === selectedScans[0]);
                const scan2 = scanHistory.find(s => s.id === selectedScans[1]);
                if (!scan1 || !scan2) return null;
                
                const riskChange = scan1.malignancyProb - scan2.malignancyProb;
                const confidenceChange = scan1.confidence - scan2.confidence;
                
                return (
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Risk Change:</span>
                      <span className={`font-medium ${riskChange > 0 ? 'text-red-600' : riskChange < 0 ? 'text-green-600' : 'text-gray-600'}`}>
                        {riskChange > 0 ? '+' : ''}{(riskChange * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Confidence Change:</span>
                      <span className={`font-medium ${confidenceChange > 0 ? 'text-green-600' : confidenceChange < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                        {confidenceChange > 0 ? '+' : ''}{(confidenceChange * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;