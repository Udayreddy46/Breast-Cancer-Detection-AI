import React, { useState } from 'react';
import { Download, FileText, Calendar, User } from 'lucide-react';
import { AnalysisResult } from '../tensorflow/mammogramAnalysis';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface PatientInfo {
  name: string;
  id: string;
  age: number;
  scanDate: Date;
}

interface ReportGeneratorProps {
  analysisResult: AnalysisResult;
  patientInfo: PatientInfo;
  imageUrl: string;
}

const ReportGenerator: React.FC<ReportGeneratorProps> = ({
  analysisResult,
  patientInfo,
  imageUrl
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [doctorNotes, setDoctorNotes] = useState('');

  const getBiradsDescription = (biradsClass: number): string => {
    const descriptions = {
      1: 'Negative - No significant abnormality detected',
      2: 'Benign - Non-cancerous finding identified',
      3: 'Probably Benign - Short-term follow-up recommended (6 months)',
      4: 'Suspicious - Tissue sampling (biopsy) recommended',
      5: 'Highly Suspicious - Immediate tissue sampling required'
    };
    return descriptions[biradsClass as keyof typeof descriptions] || 'Classification pending';
  };

  const getRecommendations = (biradsClass: number): string[] => {
    const recommendations = {
      1: ['Continue routine screening', 'Next mammogram in 1-2 years'],
      2: ['Continue routine screening', 'Next mammogram in 1 year'],
      3: ['Short-term follow-up in 6 months', 'Consider additional imaging if indicated'],
      4: ['Tissue sampling (biopsy) recommended', 'Coordinate with breast specialist'],
      5: ['Immediate tissue sampling required', 'Urgent referral to oncology']
    };
    return recommendations[biradsClass as keyof typeof recommendations] || ['Further evaluation needed'];
  };

  const generatePDFReport = async () => {
    setIsGenerating(true);
    
    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      // Header
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('MAMMOGRAM ANALYSIS REPORT', pageWidth / 2, 30, { align: 'center' });
      
      // Patient Information
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      let yPosition = 60;
      
      pdf.text('PATIENT INFORMATION', 20, yPosition);
      yPosition += 10;
      pdf.text(`Name: ${patientInfo.name}`, 20, yPosition);
      yPosition += 7;
      pdf.text(`Patient ID: ${patientInfo.id}`, 20, yPosition);
      yPosition += 7;
      pdf.text(`Age: ${patientInfo.age} years`, 20, yPosition);
      yPosition += 7;
      pdf.text(`Scan Date: ${format(patientInfo.scanDate, 'PPP')}`, 20, yPosition);
      yPosition += 20;
      
      // Analysis Results
      pdf.setFont('helvetica', 'bold');
      pdf.text('ANALYSIS RESULTS', 20, yPosition);
      yPosition += 10;
      
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Malignancy Probability: ${(analysisResult.malignancyProb * 100).toFixed(1)}%`, 20, yPosition);
      yPosition += 7;
      pdf.text(`BI-RADS Classification: ${analysisResult.biradsClass}`, 20, yPosition);
      yPosition += 7;
      pdf.text(`Confidence Level: ${(analysisResult.confidence * 100).toFixed(1)}%`, 20, yPosition);
      yPosition += 15;
      
      // Description
      pdf.setFont('helvetica', 'bold');
      pdf.text('CLASSIFICATION DESCRIPTION', 20, yPosition);
      yPosition += 10;
      
      pdf.setFont('helvetica', 'normal');
      const description = getBiradsDescription(analysisResult.biradsClass);
      const descriptionLines = pdf.splitTextToSize(description, pageWidth - 40);
      pdf.text(descriptionLines, 20, yPosition);
      yPosition += descriptionLines.length * 7 + 15;
      
      // Suspicious Regions
      if (analysisResult.regions.length > 0) {
        pdf.setFont('helvetica', 'bold');
        pdf.text('SUSPICIOUS REGIONS', 20, yPosition);
        yPosition += 10;
        
        pdf.setFont('helvetica', 'normal');
        analysisResult.regions.forEach((region, index) => {
          pdf.text(
            `${index + 1}. ${region.type.toUpperCase()} - Location: (${region.x}, ${region.y}) - Risk: ${(region.probability * 100).toFixed(1)}%`,
            20,
            yPosition
          );
          yPosition += 7;
        });
        yPosition += 15;
      }
      
      // Recommendations
      pdf.setFont('helvetica', 'bold');
      pdf.text('RECOMMENDATIONS', 20, yPosition);
      yPosition += 10;
      
      pdf.setFont('helvetica', 'normal');
      const recommendations = getRecommendations(analysisResult.biradsClass);
      recommendations.forEach((rec, index) => {
        pdf.text(`${index + 1}. ${rec}`, 20, yPosition);
        yPosition += 7;
      });
      
      // Doctor Notes
      if (doctorNotes.trim()) {
        yPosition += 15;
        pdf.setFont('helvetica', 'bold');
        pdf.text('ADDITIONAL NOTES', 20, yPosition);
        yPosition += 10;
        
        pdf.setFont('helvetica', 'normal');
        const notesLines = pdf.splitTextToSize(doctorNotes, pageWidth - 40);
        pdf.text(notesLines, 20, yPosition);
      }
      
      // Footer
      pdf.setFontSize(10);
      pdf.text('This report is generated by AI analysis for demonstration purposes only.', pageWidth / 2, pageHeight - 20, { align: 'center' });
      pdf.text('Not intended for actual medical diagnosis or treatment decisions.', pageWidth / 2, pageHeight - 10, { align: 'center' });
      
      // Save PDF
      pdf.save(`mammogram_report_${patientInfo.id}_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Medical Report</h2>
      
      <div className="space-y-6">
        {/* Patient Summary */}
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center mb-3">
            <User className="w-5 h-5 text-blue-600 mr-2" />
            <h3 className="font-semibold text-gray-900">Patient Summary</h3>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Name:</span>
              <span className="ml-2 font-medium">{patientInfo.name}</span>
            </div>
            <div>
              <span className="text-gray-600">ID:</span>
              <span className="ml-2 font-medium">{patientInfo.id}</span>
            </div>
            <div>
              <span className="text-gray-600">Age:</span>
              <span className="ml-2 font-medium">{patientInfo.age} years</span>
            </div>
            <div>
              <span className="text-gray-600">Scan Date:</span>
              <span className="ml-2 font-medium">{format(patientInfo.scanDate, 'PPP')}</span>
            </div>
          </div>
        </div>

        {/* Analysis Summary */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Analysis Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Malignancy Risk:</span>
              <span className="font-medium">{(analysisResult.malignancyProb * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">BI-RADS Class:</span>
              <span className="font-medium">{analysisResult.biradsClass}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Confidence:</span>
              <span className="font-medium">{(analysisResult.confidence * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Findings */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900">Findings</h3>
          <p className="text-sm text-gray-700">
            {getBiradsDescription(analysisResult.biradsClass)}
          </p>
          
          {analysisResult.regions.length > 0 && (
            <div className="mt-4">
              <h4 className="font-medium text-gray-900 mb-2">Suspicious Regions:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                {analysisResult.regions.map((region, index) => (
                  <li key={index} className="flex justify-between">
                    <span>{region.type.charAt(0).toUpperCase() + region.type.slice(1)} at ({region.x}, {region.y})</span>
                    <span className="font-medium">{(region.probability * 100).toFixed(1)}% risk</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Recommendations */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900">Recommendations</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            {getRecommendations(analysisResult.biradsClass).map((rec, index) => (
              <li key={index} className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Doctor Notes */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900">Additional Notes</h3>
          <textarea
            value={doctorNotes}
            onChange={(e) => setDoctorNotes(e.target.value)}
            placeholder="Add any additional observations or notes..."
            className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Generate Report Button */}
        <div className="flex justify-center pt-4">
          <button
            onClick={generatePDFReport}
            disabled={isGenerating}
            className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Download PDF Report
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportGenerator;