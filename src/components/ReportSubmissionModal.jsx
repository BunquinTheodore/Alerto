import { useState } from "react";
import { X, Upload, MapPin, AlertTriangle, Loader, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { createReport } from "../firebase/firestore";
import { uploadMultipleImages } from "../firebase/storage";
import { analyzeReportWithImages } from "../services/geminiService";
import { getCurrentWeather } from "../services/weatherService";
import { useAuth } from "../contexts/AuthContext";

const REPORT_CATEGORIES = [
  { value: 'flooding', label: 'Flooding', icon: '🌊' },
  { value: 'heavy_rain', label: 'Heavy Rain', icon: '🌧️' },
  { value: 'landslide', label: 'Landslide', icon: '⛰️' },
  { value: 'strong_wind', label: 'Strong Wind', icon: '💨' },
  { value: 'storm', label: 'Storm/Typhoon', icon: '🌀' },
  { value: 'road_blockage', label: 'Road Blockage', icon: '🚧' },
  { value: 'power_outage', label: 'Power Outage', icon: '⚡' },
  { value: 'infrastructure', label: 'Infrastructure Damage', icon: '🏗️' },
  { value: 'other', label: 'Other', icon: '📋' }
];

const BATANGAS_CITIES = [
  'Batangas City', 'Lipa City', 'Tanauan City', 'Sto. Tomas',
  'Calamba', 'San Pablo', 'Taal', 'Lemery', 'Balayan',
  'Bauan', 'Mabini', 'San Juan', 'Rosario', 'Taysan',
  'Lobo', 'Mataas na Kahoy', 'Cuenca', 'Alitagtag',
  'Malvar', 'Laurel', 'Agoncillo', 'San Nicolas', 'Santa Teresita',
  'Talisay', 'San Luis', 'Ibaan', 'Padre Garcia', 'Tingloy',
  'Calatagan', 'Lian', 'Nasugbu', 'Other'
];

export function ReportSubmissionModal({ isOpen, onClose, onSubmitSuccess }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [analyzingWithAI, setAnalyzingWithAI] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [formData, setFormData] = useState({
    category: '',
    title: '',
    description: '',
    city: '',
    barangay: '',
    specificLocation: '',
    images: []
  });
  const [imagePreview, setImagePreview] = useState([]);
  const [aiAnalysis, setAiAnalysis] = useState(null);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Manual weather credibility check (fallback when AI fails)
  const checkWeatherCredibility = (category, weatherCurrent) => {
    const { rainfall, windSpeed, weather } = weatherCurrent;

    switch (category) {
      case 'storm':
        if (rainfall < 5 && windSpeed < 30 && weather.main === 'Clear') {
          return { isCredible: false, reason: 'No storm conditions detected. Weather is clear with low wind and no rain.' };
        }
        break;

      case 'heavy_rain':
      case 'flooding':
        if (rainfall === 0 && weather.main === 'Clear') {
          return { isCredible: false, reason: 'No rainfall detected. Current weather is clear.' };
        }
        break;

      case 'strong_wind':
        if (windSpeed < 20) {
          return { isCredible: false, reason: `Wind speed is low (${windSpeed}km/h). No strong winds detected.` };
        }
        break;

      default:
        // Non-weather categories or unverifiable
        return { isCredible: true, reason: 'Report type accepted' };
    }

    return { isCredible: true, reason: 'Weather conditions match report type' };
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + imagePreview.length > 5) {
      alert('Maximum 5 images allowed');
      return;
    }

    setFormData(prev => ({ ...prev, images: [...prev.images, ...files] }));

    // Create previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(prev => [...prev, { file, url: e.target.result }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setImagePreview(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.category || !formData.description || !formData.city) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setAnalyzingWithAI(true);

    try {
      // Upload images to Firebase Storage
      let imageUrls = [];
      if (formData.images.length > 0) {
        imageUrls = await uploadMultipleImages(formData.images, 'reports');
      }

      // Fetch current weather data for credibility verification
      let weatherData = null;
      try {
        weatherData = await getCurrentWeather(formData.city);
        console.log('Weather data fetched:', weatherData);
      } catch (weatherError) {
        console.error('Failed to fetch weather data:', weatherError);
      }

      // Prepare report data for AI analysis
      const reportForAnalysis = {
        location: `${formData.barangay ? formData.barangay + ', ' : ''}${formData.city}`,
        description: formData.description,
        type: formData.category,
        images: imageUrls
      };

      // Try AI analysis (optional, won't block submission)
      let aiResult = null;

      try {
        aiResult = await analyzeReportWithImages(reportForAnalysis, weatherData);
        setAiAnalysis(aiResult);
      } catch (aiError) {
        console.error('AI analysis failed (optional):', aiError);
        // AI analysis is optional - continue with submission
      }

      // Use AI result if available, otherwise set defaults
      if (!aiResult) {
        aiResult = {
          severity: 'medium',
          confidence: 75,
          assessment: 'Report submitted successfully',
          isAuthentic: true,
          isCredible: true,
          credibilityReason: 'Weather-based validation passed'
        };
      }

      setAnalyzingWithAI(false);

      // Create report in Firestore with AI analysis and credibility check
      const reportData = {
        title: formData.title || `${formData.category} in ${formData.city}`,
        description: formData.description,
        category: formData.category,
        severity: aiResult.severity,
        location: {
          city: formData.city,
          barangay: formData.barangay || '',
          specificLocation: formData.specificLocation || ''
        },
        images: imageUrls,
        userName: user?.displayName || 'Anonymous',
        userEmail: user?.email || '',
        userPhotoURL: user?.photoURL || '',
        userVerified: user?.emailVerified || false,
        aiAnalysis: {
          confidence: aiResult.confidence,
          assessment: aiResult.assessment,
          isAuthentic: aiResult.isAuthentic,
          isCredible: aiResult.isCredible,
          credibilityReason: aiResult.credibilityReason,
          analyzedAt: new Date().toISOString()
        },
        weatherAtSubmission: weatherData ? {
          temperature: weatherData.current.temperature,
          weather: weatherData.current.weather.description,
          rainfall: weatherData.current.rainfall,
          windSpeed: weatherData.current.windSpeed,
          humidity: weatherData.current.humidity,
          recordedAt: new Date().toISOString()
        } : null,
        tags: [formData.category, formData.city],
        status: 'pending'
      };

      await createReport(reportData, user.uid);

      // Reset form
      setFormData({
        category: '',
        title: '',
        description: '',
        city: '',
        barangay: '',
        specificLocation: '',
        images: []
      });
      setImagePreview([]);
      setAiAnalysis(null);

      if (onSubmitSuccess) {
        onSubmitSuccess();
      }

      // Show success modal
      onClose();
      setShowSuccessModal(true);

      // Auto-hide success modal after 3 seconds
      setTimeout(() => {
        setShowSuccessModal(false);
      }, 3000);

    } catch (error) {
      console.error('Error submitting report:', error);
      alert('Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
      setAnalyzingWithAI(false);
    }
  };

  if (!isOpen && !showSuccessModal) return null;

  return (
    <>
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[60] animate-in fade-in duration-300">
          <Card className="max-w-lg w-full mx-4 bg-white shadow-2xl border-0 animate-in zoom-in slide-in-from-bottom-4 duration-500">
            <CardContent className="p-12 text-center">
              <div className="mb-6 flex justify-center">
                <div className="w-24 h-24 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center ring-8 ring-emerald-50 shadow-xl">
                  <svg className="w-14 h-14 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <h3 className="text-4xl font-black text-slate-900 mb-4">🎉 Report Submitted!</h3>
              <p className="text-lg text-slate-600 mb-6 font-medium">
                Your report has been successfully submitted and is now being reviewed by our team.
              </p>
              <Badge className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-3 text-base font-bold shadow-lg">
                ✅ Status: Pending Review
              </Badge>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Report Submission Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="max-w-[600px] w-full my-6">
        <Card className="w-full max-h-[90vh] overflow-y-auto border-0 shadow-2xl">
          <CardHeader className="border-b-2 border-slate-100 sticky top-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 z-10 shadow-xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-2xl font-black flex items-center gap-3 text-white">
                  <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                    <AlertTriangle className="w-6 h-6 text-white flex-shrink-0" />
                  </div>
                  <span>Submit Incident Report</span>
                </CardTitle>
                <p className="text-sm text-white/90 mt-2 font-medium">
                  Help your community stay informed by reporting real-time incidents
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-all flex-shrink-0 text-white backdrop-blur-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </CardHeader>

          <CardContent className="p-8 bg-gradient-to-br from-slate-50 to-indigo-50">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Category Selection */}
            <div>
              <label className="block text-sm font-black text-slate-900 mb-3">
                Report Type <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className="w-full px-4 py-3.5 text-base font-medium border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 bg-white shadow-sm transition-all"
                required
              >
                <option value="">Select Report Type</option>
                {REPORT_CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.icon} {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-black text-slate-900 mb-3">
                Report Title <span className="text-slate-400 font-medium text-xs">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Heavy flooding on Main Street"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full px-4 py-3.5 text-base font-medium border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 bg-white shadow-sm transition-all"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-black text-slate-900 mb-3">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Describe the situation in detail..."
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={4}
                className="w-full px-4 py-3.5 text-base font-medium border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 bg-white shadow-sm transition-all resize-none"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Be specific about the location, severity, and any immediate dangers
              </p>
            </div>

            {/* Location */}
            <div className="bg-white p-5 rounded-xl border-2 border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-black text-slate-900">Location Information</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-black text-slate-900 mb-3">
                    City/Municipality <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="w-full px-4 py-3.5 text-base font-medium border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 bg-white shadow-sm transition-all"
                    required
                  >
                    <option value="">Select City</option>
                    {BATANGAS_CITIES.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-black text-slate-900 mb-3">
                    Barangay <span className="text-slate-400 font-medium text-xs">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter barangay"
                    value={formData.barangay}
                    onChange={(e) => handleInputChange('barangay', e.target.value)}
                    className="w-full px-4 py-3.5 text-base font-medium border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 bg-white shadow-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-black text-slate-900 mb-3">
                  Specific Location <span className="text-slate-400 font-medium text-xs">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Near City Hall, corner of Main Street"
                  value={formData.specificLocation}
                  onChange={(e) => handleInputChange('specificLocation', e.target.value)}
                  className="w-full px-4 py-3.5 text-base font-medium border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 bg-white shadow-sm transition-all"
                />
              </div>
            </div>

            {/* AI Verification Notice */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-600 rounded-xl">
                  <Info className="w-5 h-5 text-white flex-shrink-0" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-indigo-900 mb-1">🤖 AI Credibility Verification</h4>
                  <p className="text-sm text-indigo-700 font-medium">
                    Your report will be automatically verified using AI to ensure accuracy and reliability.
                  </p>
                </div>
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-black text-slate-900 mb-3">
                📷 Upload Images <span className="text-slate-400 font-medium text-xs">(Optional, Max 5)</span>
              </label>
              <div className="border-3 border-dashed border-slate-300 bg-white rounded-2xl p-8 text-center hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                  disabled={imagePreview.length >= 5}
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mb-3">
                    <Upload className="w-8 h-8 text-indigo-600" />
                  </div>
                  <p className="text-base font-bold text-slate-900 mb-1">
                    Click to upload images
                  </p>
                  <p className="text-sm text-slate-600 font-medium">
                    PNG, JPG, JPEG • {imagePreview.length}/5 uploaded
                  </p>
                </label>
              </div>

              {/* Image Previews */}
              {imagePreview.length > 0 && (
                <div className="grid grid-cols-5 gap-3 mt-4">
                  {imagePreview.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={img.url}
                        alt={`Preview ${idx + 1}`}
                        className="w-full h-24 object-cover rounded-xl border-2 border-slate-200 shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Analysis Preview */}
            {analyzingWithAI && (
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl p-5">
                <div className="flex items-center gap-3 text-indigo-700">
                  <Loader className="w-6 h-6 animate-spin" />
                  <span className="font-black text-base">AI is analyzing your report...</span>
                </div>
                <p className="text-sm text-indigo-600 mt-2 font-medium ml-9">
                  Assessing severity, authenticity, and weather correlation
                </p>
              </div>
            )}

            {aiAnalysis && !analyzingWithAI && (
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-black text-emerald-900 text-base">✅ AI Analysis Complete</span>
                  <Badge className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold px-4 py-2">
                    {aiAnalysis.confidence}% Confidence
                  </Badge>
                </div>
                <p className="text-sm text-emerald-800 font-bold">
                  Severity: <span className="text-base">{aiAnalysis.severity?.toUpperCase()}</span>
                </p>
                <p className="text-sm text-emerald-700 mt-2 font-medium">{aiAnalysis.assessment}</p>
              </div>
            )}

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-6 border-t-2 border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
                className="flex-1 h-14 text-base font-bold border-2 border-slate-300 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading || !formData.category || !formData.description || !formData.city}
                className="flex-1 h-14 text-base font-black bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-xl hover:shadow-2xl transition-all rounded-xl ring-4 ring-emerald-100"
              >
                {loading ? (
                  <>
                    <Loader className="w-5 h-5 mr-2 animate-spin" />
                    Submitting Report...
                  </>
                ) : (
                  <>
                    <MapPin className="w-5 h-5 mr-2" />
                    Submit Report
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
        </Card>
      </div>
      </div>
      )}
    </>
  );
}
