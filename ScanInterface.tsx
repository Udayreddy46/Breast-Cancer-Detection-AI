import React, { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileImage, AlertCircle, CheckCircle, Eye, Download, ZoomIn } from 'lucide-react';
import { mammogramAnalyzer, AnalysisResult } from '../tensorflow/mammogramAnalysis';
import ProbabilityGauge from './ProbabilityGauge';
import HeatmapOverlay from './HeatmapOverlay';
import ReportGenerator from './ReportGenerator';

const ScanInterface: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [error, setError] = useState<string>('');
  const [progress, setProgress] = useState(0);
  const imageRef = useRef<HTMLImageElement>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file && file.type.startsWith('image/')) {
      setUploadedImage(file);
      setImageUrl(URL.createObjectURL(file));
      setAnalysisResult(null);
      setError('');
    } else {
      setError('Please upload a valid image file (DICOM, PNG, or JPEG)');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.dcm', '.dicom']
    },
    maxFiles: 1
  });

  const handleAnalyze = async () => {
    if (!imageRef.current || !uploadedImage) return;

    setIsAnalyzing(true);
    setProgress(0);
    setError('');

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 300);

      const result = await mammogramAnalyzer.analyzeMammogram(imageRef.current);
      
      clearInterval(progressInterval);
      setProgress(100);
      setAnalysisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  const getBiradsDescription = (biradsClass: number): string => {
    const descriptions = {
      1: 'Negative - No significant abnormality',
      2: 'Benign - Non-cancerous finding',
      3: 'Probably Benign - Short-term follow-up suggested',
      4: 'Suspicious - Biopsy recommended',
      5: 'Highly Suspicious - Immediate biopsy required'
    };
    return descriptions[biradsClass as keyof typeof descriptions] || 'Unknown';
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Mammogram Analysis</h1>
          <p className="text-gray-600">Upload a mammogram image for AI-powered breast cancer detection</p>
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-yellow-600 mr-2" />
              <p className="text-sm text-yellow-800">
                <strong>Medical Disclaimer:</strong> This is a demonstration system for educational purposes only. 
                Not intended for actual medical diagnosis or treatment decisions.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Mammogram</h2>
              
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                }`}
              >
                <input {...getInputProps()} />
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg text-gray-600 mb-2">
                  {isDragActive ? 'Drop the image here' : 'Drag & drop or click to upload'}
                </p>
                <p className="text-sm text-gray-500">
                  Supports DICOM, PNG, JPEG formats
                </p>
              </div>

              {uploadedImage && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <FileImage className="w-5 h-5 text-blue-600 mr-2" />
                      <span className="text-sm font-medium text-gray-900">
                        {uploadedImage.name}
                      </span>
                    </div>
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center">
                    <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Image Preview */}
            {imageUrl && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Image Preview</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setShowHeatmap(!showHeatmap)}
                      className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        showHeatmap
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                      disabled={!analysisResult}
                    >
                      <Eye className="w-4 h-4 inline mr-1" />
                      Heatmap
                    </button>
                  </div>
                </div>
                
                <div className="relative">
                  <img
                    ref={imageRef}
                    src={imageUrl}
                    alt="Mammogram"
                    className="w-full h-96 object-contain bg-black rounded-lg"
                  />
                  
                  {analysisResult && showHeatmap && (
                    <HeatmapOverlay
                      heatmap={analysisResult.heatmap}
                      regions={analysisResult.regions}
                      imageWidth={imageRef.current?.width || 0}
                      imageHeight={imageRef.current?.height || 0}
                    />
                  )}
                </div>

                <div className="mt-4 flex justify-center">
                  <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isAnalyzing ? 'Analyzing...' : 'Analyze Mammogram'}
                  </button>
                </div>

                {isAnalyzing && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                      <span>Analysis Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {analysisResult && (
              <>
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Analysis Results</h2>
                  
                  <div className="space-y-6">
                    {/* Probability Gauge */}
                    <div className="text-center">
                      <ProbabilityGauge probability={analysisResult.malignancyProb} />
                      <div className="mt-4">
                        <p className="text-2xl font-bold text-gray-900">
                          {(analysisResult.malignancyProb * 100).toFixed(1)}%
                        </p>
                        <p className="text-sm text-gray-600">Malignancy Probability</p>
                        <div className="mt-2">
                          <span className={`text-sm font-medium ${getRiskLevel(analysisResult.malignancyProb).color}`}>
                            {getRiskLevel(analysisResult.malignancyProb).level} Risk
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* BI-RADS Classification */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">BI-RADS Classification</h4>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-blue-600">
                          BI-RADS {analysisResult.biradsClass}
                        </span>
                        <span className="text-sm text-gray-600">
                          {(analysisResult.confidence * 100).toFixed(1)}% confidence
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mt-2">
                        {getBiradsDescription(analysisResult.biradsClass)}
                      </p>
                    </div>

                    {/* Suspicious Regions */}
                    {analysisResult.regions.length > 0 && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-3">Suspicious Regions</h4>
                        <div className="space-y-2">
                          {analysisResult.regions.map((region, index) => (
                            <div key={index} className="flex items-center justify-between bg-white rounded p-3">
                              <div>
                                <span className="text-sm font-medium text-gray-900 capitalize">
                                  {region.type}
                                </span>
                                <p className="text-xs text-gray-600">
                                  Location: ({region.x}, {region.y})
                                </p>
                              </div>
                              <span className="text-sm font-bold text-orange-600">
                                {(region.probability * 100).toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Report Generation */}
                <ReportGenerator
                  analysisResult={analysisResult}
                  patientInfo={{
                    name: 'Demo Patient',
                    id: 'P001',
                    age: 45,
                    scanDate: new Date()
                  }}
                  imageUrl={imageUrl}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanInterface;