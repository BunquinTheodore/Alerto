import { useState, useEffect } from "react";
import {
  FileText,
  MapPin,
  Clock,
  AlertCircle,
  Filter,
  Plus,
  Calendar,
  Search,
  MessageCircle,
  Eye
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { ReportSubmissionModal } from "./ReportSubmissionModal";
import { collection, getDocs, query, orderBy, limit as firestoreLimit } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";

export function UserReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();

  // Fetch all reports from database
  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const reportsQuery = query(
        collection(db, 'reports'),
        orderBy('createdAt', 'desc'),
        firestoreLimit(50)
      );
      const reportsSnapshot = await getDocs(reportsQuery);
      const reportsData = reportsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReports(reportsData);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter reports based on search and category
  const filteredReports = reports.filter(report => {
    const matchesSearch = 
      searchQuery === "" ||
      report.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.city?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === "all" || report.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const categories = [
    { value: "all", label: "All Reports", color: "bg-indigo-600", icon: "📋" },
    { value: "flooding", label: "Flooding", color: "bg-blue-600", icon: "🌊" },
    { value: "landslide", label: "Landslide", color: "bg-amber-600", icon: "⛰️" },
    { value: "fire", label: "Fire", color: "bg-red-600", icon: "🔥" },
    { value: "accident", label: "Accident", color: "bg-orange-600", icon: "⚠️" },
    { value: "infrastructure", label: "Infrastructure", color: "bg-purple-600", icon: "🏗️" },
    { value: "other", label: "Other", color: "bg-slate-600", icon: "📌" }
  ];

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: "Pending Review", color: "bg-amber-50 text-amber-700 border-amber-200", icon: "⏳" },
      reviewing: { label: "Under Review", color: "bg-indigo-50 text-indigo-700 border-indigo-200", icon: "🔍" },
      resolved: { label: "Resolved", color: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: "✅" },
      rejected: { label: "Rejected", color: "bg-red-50 text-red-700 border-red-200", icon: "❌" }
    };
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <Badge className={`${config.color} border-2 font-semibold px-3 py-1 text-xs flex items-center gap-1`}>
        <span>{config.icon}</span>
        {config.label}
      </Badge>
    );
  };

  const getCategoryColor = (category) => {
    const cat = categories.find(c => c.value === category);
    return cat ? cat.color : 'bg-gray-500';
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Recently';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getUserColor = (name) => {
    if (!name) return '#6B7280';
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'];
    const charCode = name.charCodeAt(0);
    return colors[charCode % colors.length];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 p-6 relative">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl"></div>
      </div>
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        {/* Header with Submit Button */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-5xl font-black !text-slate-900 flex items-center gap-4 drop-shadow-sm">
              <div className="p-4 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-2xl relative z-10 ring-4 ring-indigo-100 hover:ring-indigo-200 transition-all hover:scale-105">
                <FileText className="w-10 h-10 !text-white drop-shadow-lg" />
              </div>
              <span className="bg-gradient-to-r from-slate-900 to-indigo-900 bg-clip-text text-transparent">Community Reports</span>
            </h1>
            <p className="text-xl !text-slate-600 mt-3 font-medium drop-shadow-sm">Real-time incident reports from your community</p>
          </div>
          
          {/* Prominent Submit Report Button */}
          <Button
            onClick={() => setShowModal(true)}
            className="relative z-10 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 !text-white shadow-xl hover:shadow-2xl transition-all px-10 py-6 text-lg font-bold flex items-center gap-3 rounded-2xl ring-4 ring-emerald-100 hover:ring-emerald-200 hover:scale-105 border border-emerald-500/20"
          >
            <Plus className="w-6 h-6" />
            Submit New Report
          </Button>
        </div>

        {/* Search and Filter Section */}
        <Card className="shadow-2xl border border-slate-200/50 bg-white/90 backdrop-blur-md relative overflow-hidden">
          {/* Card decorative border */}
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-pink-500/5 pointer-events-none"></div>
          <CardContent className="p-8 relative z-10">
            <div className="space-y-6">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 w-6 h-6 !text-slate-400" />
                <Input
                  type="text"
                  placeholder="Search reports by title, description, or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-14 h-14 text-base border-2 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 !text-slate-900 rounded-xl bg-white shadow-md hover:shadow-lg transition-shadow"
                />
              </div>

              {/* Category Filter */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 !text-slate-700" />
                  <span className="text-base font-bold !text-slate-900">Filter by category:</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => setCategoryFilter(cat.value)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                        categoryFilter === cat.value
                          ? `${cat.color} !text-white shadow-xl scale-105 ring-4 ring-offset-2 ring-${cat.color.replace('bg-', '')}/30 border border-white/20`
                          : 'bg-slate-100 !text-slate-700 hover:bg-slate-200 hover:shadow-md border-2 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-lg">{cat.icon}</span>
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Results count */}
              <div className="flex items-center gap-2 pt-4 mt-2 border-t-2 border-slate-200 shadow-inner">
                <div className="text-base !text-slate-600">
                  Showing <span className="font-black !text-indigo-600 text-lg">{filteredReports.length}</span> {filteredReports.length === 1 ? 'report' : 'reports'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reports - VERTICAL SINGLE COLUMN */}
        {filteredReports.length === 0 ? (
          <Card className="shadow-2xl border border-slate-200/50 bg-white/90 backdrop-blur-md">
            <CardContent className="p-16 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-slate-200 to-slate-300 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg ring-8 ring-slate-100">
                <FileText className="w-12 h-12 !text-slate-500" />
              </div>
              <h3 className="text-3xl font-black !text-slate-900 mb-3">No reports found</h3>
              <p className="text-lg !text-slate-600 mb-8">
                {searchQuery || categoryFilter !== "all"
                  ? "Try adjusting your search or filter criteria"
                  : "Be the first to submit a report and help your community!"}
              </p>
              <Button
                onClick={() => setShowModal(true)}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 !text-white shadow-xl hover:shadow-2xl px-8 py-6 text-lg font-bold rounded-2xl ring-4 ring-indigo-100 hover:ring-indigo-200 transition-all hover:scale-105 border border-indigo-500/20"
              >
                <Plus className="w-5 h-5 mr-2" />
                Submit Your First Report
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6 max-w-6xl mx-auto">
            {filteredReports.map((report, index) => (
              <Card
                key={report.id}
                className="hover:shadow-2xl transition-all duration-300 border-2 border-slate-200/50 hover:border-indigo-300/50 bg-white/90 backdrop-blur-md hover:scale-[1.01] overflow-hidden relative group"
              >
                {/* Card hover effect border */}
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-indigo-500/5 group-hover:via-purple-500/5 group-hover:to-pink-500/5 transition-all pointer-events-none"></div>
                {/* Report Number Badge */}
                <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 !text-white px-8 py-4 font-black text-lg flex items-center justify-between shadow-lg relative z-10">
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 group-hover:translate-x-full transition-transform duration-1000"></div>
                  <span className="!text-white flex items-center gap-2 relative z-10">
                    <span className="bg-white/20 px-3 py-1 rounded-lg backdrop-blur-sm border border-white/30 shadow-inner">#{index + 1}</span>
                    <span>Report</span>
                  </span>
                  {getStatusBadge(report.status)}
                </div>

                <CardHeader className="pb-4 bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 px-8 py-6 border-b-2 border-slate-100 relative z-10">
                  {/* User Info and Date */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-16 h-16 ring-4 ring-white shadow-xl hover:ring-indigo-200 transition-all" style={{ backgroundColor: getUserColor(report.userName) }}>
                        <AvatarFallback className="!text-white font-black text-xl">
                          {getUserInitials(report.userName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-black !text-slate-900 text-xl">{report.userName || 'Anonymous'}</div>
                        <div className="text-sm !text-slate-600 flex items-center gap-2 font-medium">
                          <Clock className="w-4 h-4" />
                          {formatDate(report.createdAt)}
                        </div>
                      </div>
                    </div>
                    <Badge className={`${getCategoryColor(report.category)} !text-white text-base px-5 py-2 font-bold rounded-xl shadow-lg border border-white/20 hover:scale-105 transition-transform`}>
                      {report.category}
                    </Badge>
                  </div>

                  {/* Title */}
                  <CardTitle className="text-3xl font-black !text-slate-900 mb-2 leading-tight">
                    {report.title || report.category}
                  </CardTitle>
                </CardHeader>

                <CardContent className="pt-6 px-8 pb-6 relative z-10">
                  {/* Description */}
                  <p className="text-lg !text-slate-700 mb-6 leading-relaxed font-medium">
                    {report.description}
                  </p>

                  {/* Location */}
                  <div className="flex items-center gap-3 text-base !text-slate-800 mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl border-2 border-indigo-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md ring-2 ring-indigo-100">
                      <MapPin className="w-5 h-5 !text-white" />
                    </div>
                    <span className="font-bold">
                      {typeof report.location === 'string' 
                        ? report.location 
                        : `${report.location?.city || report.city || 'Unknown location'}`}
                    </span>
                  </div>

                  {/* Image Preview */}
                  {report.imageUrl && (
                    <div className="mb-6 rounded-xl overflow-hidden border-2 border-slate-200 shadow-lg hover:shadow-xl transition-shadow">
                      <img
                        src={report.imageUrl}
                        alt="Report"
                        className="w-full h-64 object-cover hover:scale-105 transition-transform"
                      />
                    </div>
                  )}

                  {/* Footer Stats */}
                  <div className="flex items-center gap-6 pt-6 border-t-2 border-slate-200 text-base !text-slate-700 shadow-inner">
                    <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-xl">
                      <Eye className="w-5 h-5 !text-indigo-600" />
                      <span className="font-bold !text-slate-900">{report.views || 0}</span>
                      <span className="text-sm !text-slate-600">views</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                      <MessageCircle className="w-5 h-5 !text-purple-600" />
                      <span className="font-bold !text-slate-900">{report.comments?.length || 0}</span>
                      <span className="text-sm !text-slate-600">comments</span>
                    </div>
                    {report.severity && (
                      <Badge
                        className={`ml-auto text-sm px-4 py-2 font-bold rounded-xl shadow-md hover:shadow-lg transition-shadow ${
                          report.severity === 'high'
                            ? 'bg-red-100 text-red-700 border-2 border-red-300 ring-2 ring-red-50'
                            : report.severity === 'medium'
                            ? 'bg-amber-100 text-amber-700 border-2 border-amber-300 ring-2 ring-amber-50'
                            : 'bg-emerald-100 text-emerald-700 border-2 border-emerald-300 ring-2 ring-emerald-50'
                        }`}
                      >
                        {report.severity.toUpperCase()} SEVERITY
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Floating Action Button for Mobile */}
        <button
          onClick={() => setShowModal(true)}
          className="fixed bottom-8 right-8 md:hidden bg-gradient-to-r from-emerald-600 to-teal-600 !text-white p-5 rounded-2xl shadow-2xl hover:shadow-3xl transition-all z-50 ring-4 ring-emerald-100 hover:scale-110 border border-emerald-500/20 hover:ring-emerald-200"
        >
          <Plus className="w-8 h-8 !text-white" />
        </button>
      </div>

      {/* Submit Report Modal */}
      <ReportSubmissionModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmitSuccess={() => {
          setShowModal(false);
          fetchReports(); // Refresh reports after submission
        }}
      />
    </div>
  );
}
