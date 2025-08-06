import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Eye, 
  Calendar, 
  Filter,
  Search,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, orderBy, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { format, subDays, subMonths } from 'date-fns';

interface ScanReport {
  id: string;
  patientId: string;
  patientName: string;
  scanDate: Date;
  reportDate: Date;
  malignancyProb: number;
  biradsClass: number;
  confidence: number;
  status: 'pending' | 'completed' | 'reviewed';
  findings: string;
  recommendations: string[];
  doctorNotes?: string;
  imageUrl: string;
}

const ReportsPage: React.FC = () => {
  const { userProfile } = useAuth();
  const [reports, setReports] = useState<ScanReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<ScanReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [selectedReport, setSelectedReport] = useState<ScanReport | null>(null);

  useEffect(() => {
    loadReports();
  }, [userProfile]);

  useEffect(() => {
    filterReports();
  }, [reports, searchTerm, statusFilter, dateFilter]);

  const loadReports = async () => {
    if (!userProfile) return;

    try {
      // For demo purposes, we'll create sample data
      const sampleReports: ScanReport[] = [
        {
          id: '1',
          patientId: 'P001',
          patientName: 'Sarah Johnson',
          scanDate: new Date(),
          reportDate: new Date(),
          malignancyProb: 0.15,
          biradsClass: 2,
          confidence: 0.89,
          status: 'completed',
          findings: 'Benign findings consistent with fibrocystic changes. No suspicious masses or calcifications identified.',
          recommendations: ['Continue routine screening', 'Next mammogram in 1 year'],
          doctorNotes: 'Patient has family history of breast cancer. Recommend continued annual screening.',
          imageUrl: 'https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=400'
        },
        {
          id: '2',
          patientId: 'P002',
          patientName: 'Maria Garcia',
          scanDate: subDays(new Date(), 3),
          reportDate: subDays(new Date(), 2),
          malignancyProb: 0.45,
          biradsClass: 4,
          confidence: 0.92,
          status: 'reviewed',
          findings: 'Suspicious mass identified in upper outer quadrant of left breast. Irregular margins noted.',
          recommendations: ['Tissue sampling (biopsy) recommended', 'Coordinate with breast specialist'],
          doctorNotes: 'Discussed findings with patient. Biopsy scheduled for next week.',
          imageUrl: 'https://images.pexels.com/photos/4386398/pexels-photo-4386398.jpeg?auto=compress&cs=tinysrgb&w=400'
        },
        {
          id: '3',
          patientId: 'P003',
          patientName: 'Jennifer Lee',
          scanDate: subDays(new Date(), 7),
          reportDate: subDays(new Date(), 6),
          malignancyProb: 0.08,
          biradsClass: 1,
          confidence: 0.94,
          status: 'completed',
          findings: 'Negative mammogram. No significant abnormalities detected.',
          recommendations: ['Continue routine screening', 'Next mammogram in 1-2 years'],
          imageUrl: 'https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=400'
        },
        {
          id: '4',
          patientId: 'P004',
          patientName: 'Amanda Wilson',
          scanDate: subDays(new Date(), 1),
          reportDate: new Date(),
          malignancyProb: 0.32,
          biradsClass: 3,
          confidence: 0.87,
          status: 'pending',
          findings: 'Probably benign finding. Small nodule identified, likely benign based on characteristics.',
          recommendations: ['Short-term follow-up in 6 months', 'Consider additional imaging if indicated'],
          imageUrl: 'https://images.pexels.com/photos/4386398/pexels-photo-4386398.jpeg?auto=compress&cs=tinysrgb&w=400'
        }
      ];

      setReports(sampleReports);
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterReports = () => {
    let filtered = [...reports];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(report =>
        report.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.findings.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(report => report.status === statusFilter);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      let cutoffDate: Date;

      switch (dateFilter) {
        case 'today':
          cutoffDate = subDays(now, 1);
          break;
        case 'week':
          cutoffDate = subDays(now, 7);
          break;
        case 'month':
          cutoffDate = subMonths(now, 1);
          break;
        default:
          cutoffDate = new Date(0);
      }

      filtered = filtered.filter(report => report.scanDate >= cutoffDate);
    }

    setFilteredReports(filtered);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'reviewed':
        return <Eye className="w-4 h-4 text-blue-600" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'reviewed':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getBiradsColor = (biradsClass: number) => {
    const colors = {
      1: 'bg-green-100 text-green-800',
      2: 'bg-blue-100 text-blue-800',
      3: 'bg-yellow-100 text-yellow-800',
      4: 'bg-orange-100 text-orange-800',
      5: 'bg-red-100 text-red-800'
    };
    return colors[biradsClass as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getRiskLevel = (probability: number) => {
    if (probability < 0.2) return { level: 'Low', color: 'text-green-600' };
    if (probability < 0.4) return { level: 'Moderate', color: 'text-yellow-600' };
    if (probability < 0.6) return { level: 'High', color: 'text-orange-600' };
    return { level: 'Very High', color: 'text-red-600' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports</h1>
          <p className="text-gray-600">Comprehensive medical reports and analytics</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Reports</p>
                <p className="text-2xl font-bold text-gray-900">{reports.length}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {reports.filter(r => r.status === 'pending').length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">High Risk Cases</p>
                <p className="text-2xl font-bold text-red-600">
                  {reports.filter(r => r.malignancyProb > 0.4).length}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Confidence</p>
                <p className="text-2xl font-bold text-green-600">
                  {(reports.reduce((acc, r) => acc + r.confidence, 0) / reports.length * 100).toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search reports..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-600" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="reviewed">Reviewed</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-600" />
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Reports List */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Reports</h2>

          <div className="space-y-4">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <img
                      src={report.imageUrl}
                      alt="Scan thumbnail"
                      className="w-16 h-16 object-cover rounded-lg bg-gray-100"
                    />

                    <div className="flex-grow">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{report.patientName}</h3>
                        <span className="text-sm text-gray-600">ID: {report.patientId}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                          {getStatusIcon(report.status)}
                          <span className="ml-1 capitalize">{report.status}</span>
                        </span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Scan Date:</span>
                          <span className="ml-1 font-medium">{format(report.scanDate, 'MMM dd, yyyy')}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Risk:</span>
                          <span className={`ml-1 font-medium ${getRiskLevel(report.malignancyProb).color}`}>
                            {(report.malignancyProb * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">BI-RADS:</span>
                          <span className={`ml-1 px-2 py-1 rounded-full text-xs font-medium ${getBiradsColor(report.biradsClass)}`}>
                            Class {report.biradsClass}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">Confidence:</span>
                          <span className="ml-1 font-medium">{(report.confidence * 100).toFixed(1)}%</span>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">{report.findings}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setSelectedReport(report)}
                      className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-600 hover:text-blue-600 transition-colors">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredReports.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No reports found matching your criteria</p>
            </div>
          )}
        </div>

        {/* Report Detail Modal */}
        {selectedReport && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Detailed Report</h2>
                  <button
                    onClick={() => setSelectedReport(null)}
                    className="p-2 text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <img
                      src={selectedReport.imageUrl}
                      alt="Mammogram scan"
                      className="w-full h-64 object-cover rounded-lg bg-gray-100 mb-4"
                    />

                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Patient Information</h3>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Name:</span>
                            <span className="font-medium">{selectedReport.patientName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Patient ID:</span>
                            <span className="font-medium">{selectedReport.patientId}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Scan Date:</span>
                            <span className="font-medium">{format(selectedReport.scanDate, 'PPP')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">Analysis Results</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Malignancy Risk:</span>
                          <span className={`font-medium ${getRiskLevel(selectedReport.malignancyProb).color}`}>
                            {(selectedReport.malignancyProb * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">BI-RADS Class:</span>
                          <span className="font-medium">{selectedReport.biradsClass}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Confidence:</span>
                          <span className="font-medium">{(selectedReport.confidence * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">Findings</h3>
                      <p className="text-gray-700 text-sm">{selectedReport.findings}</p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">Recommendations</h3>
                      <ul className="text-sm text-gray-700 space-y-1">
                        {selectedReport.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start">
                            <span className="text-blue-600 mr-2">•</span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {selectedReport.doctorNotes && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3">Doctor's Notes</h3>
                        <p className="text-gray-700 text-sm">{selectedReport.doctorNotes}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8 flex justify-end space-x-3">
                  <button className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    Print Report
                  </button>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    Download PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;