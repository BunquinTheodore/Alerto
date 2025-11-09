import {
  AlertTriangle,
  Calendar,
  CheckCircle,
  Clock,
  Cloud,
  CloudRain,
  Droplets,
  Eye,
  Info,
  MapPin,
  RefreshCw,
  Wind
} from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function AreaStatusPage() {
  const [userCity, setUserCity] = useState("Batangas City");
  const [loading, setLoading] = useState(false);

  // Static data for demonstration
  const [areaData] = useState({
    city: "Batangas City",
    status: "suspended", // suspended, monitoring, normal, no-alert
    suspensionDetails: {
      levels: "All Levels",
      since: "8:00 AM",
      date: "November 9, 2024",
      reason: "Severe flooding and heavy rainfall",
      announcement: "Classes suspended until further notice. Stay safe indoors."
    },
    weather: {
      current: {
        temperature: 28,
        condition: "Heavy Rain",
        windSpeed: 45,
        rainfall: 25,
        humidity: 92
      },
      forecast: "Heavy to intense rainfall expected in the next 24 hours. Possible flooding in low-lying areas.",
      warnings: [
        {
          type: "Flood Warning",
          severity: "High",
          message: "Flood waters rising in coastal and low-lying areas"
        }
      ]
    },
    recentReports: [
      {
        id: 1,
        title: "Road Flooded",
        location: "P. Burgos Street",
        time: "15 mins ago",
        severity: "high"
      },
      {
        id: 2,
        title: "Tree Fallen",
        location: "Rizal Avenue",
        time: "32 mins ago",
        severity: "medium"
      },
      {
        id: 3,
        title: "Power Outage",
        location: "Kumintang Ibaba",
        time: "1 hour ago",
        severity: "high"
      }
    ]
  });

  // Batangas cities
  const batangasCities = [
    "Agoncillo", "Alitagtag", "Balayan", "Balete", "Batangas City", "Bauan",
    "Calaca", "Calatagan", "Cuenca", "Ibaan", "Laurel", "Lemery",
    "Lian", "Lipa City", "Lobo", "Mabini", "Malvar", "Mataasnakahoy",
    "Nasugbu", "Padre Garcia", "Rosario", "San Jose", "San Juan",
    "San Luis", "San Nicolas", "San Pascual", "Santa Teresita", "Santo Tomas",
    "Taal", "Talisay", "Tanauan City", "Taysan", "Tingloy", "Tuy"
  ];

  // Get status styling based on alert level
  const getStatusConfig = (status) => {
    const configs = {
      suspended: {
        label: "CLASSES SUSPENDED",
        icon: "🔴",
        gradient: "from-red-500 via-red-600 to-red-700",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        textColor: "text-red-700",
        badgeColor: "bg-red-500",
        severity: "CRITICAL"
      },
      monitoring: {
        label: "MONITORING",
        icon: "🟡",
        gradient: "from-yellow-500 via-yellow-600 to-yellow-700",
        bgColor: "bg-yellow-50",
        borderColor: "border-yellow-200",
        textColor: "text-yellow-700",
        badgeColor: "bg-yellow-500",
        severity: "WARNING"
      },
      normal: {
        label: "CLASSES ONGOING",
        icon: "🟢",
        gradient: "from-green-500 via-green-600 to-green-700",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        textColor: "text-green-700",
        badgeColor: "bg-green-500",
        severity: "NORMAL"
      },
      "no-alert": {
        label: "NO ALERTS",
        icon: "⚪",
        gradient: "from-gray-400 via-gray-500 to-gray-600",
        bgColor: "bg-gray-50",
        borderColor: "border-gray-200",
        textColor: "text-gray-700",
        badgeColor: "bg-gray-500",
        severity: "CLEAR"
      }
    };
    return configs[status] || configs["no-alert"];
  };

  const statusConfig = getStatusConfig(areaData.status);

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <MapPin className="w-8 h-8 text-blue-600" />
              Area Status
            </h1>
            <p className="text-gray-700 mt-1 font-medium">Real-time alerts and conditions for your area</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={userCity}
              onChange={(e) => setUserCity(e.target.value)}
              className="px-4 py-2.5 border-2 border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-semibold shadow-sm"
              style={{ color: '#111827', backgroundColor: '#ffffff' }}
            >
              {batangasCities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <Button
              onClick={() => setLoading(true)}
              variant="outline"
              className="flex items-center gap-2 border-2 text-gray-900"
              style={{ color: '#111827' }}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Main Alert Card */}
        <Card className={`border-4 ${statusConfig.borderColor} shadow-2xl overflow-hidden`}>
          {/* Status Banner */}
          <div className={`bg-gradient-to-r ${statusConfig.gradient} p-8 !text-white relative overflow-hidden`}>
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0" style={{
                backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,.05) 10px, rgba(255,255,255,.05) 20px)'
              }}></div>
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="text-6xl">{statusConfig.icon}</div>
                  <div>
                    <div className="text-sm font-semibold opacity-90 mb-1 !text-white">{statusConfig.severity} ALERT</div>
                    <h2 className="text-4xl font-black tracking-tight !text-white">{statusConfig.label}</h2>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm opacity-75 !text-white">Last Updated</div>
                  <div className="text-lg font-semibold !text-white">Just now</div>
                </div>
              </div>

              {areaData.status === 'suspended' && (
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 space-y-3 !text-white">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm !text-white">
                    <div className="!text-white">
                      <div className="opacity-75 mb-1 !text-white">Location</div>
                      <div className="font-bold text-lg !text-white">{areaData.city}</div>
                    </div>
                    <div className="!text-white">
                      <div className="opacity-75 mb-1 !text-white">Effective Time</div>
                      <div className="font-bold text-lg !text-white">{areaData.suspensionDetails.since}</div>
                    </div>
                    <div className="!text-white">
                      <div className="opacity-75 mb-1 !text-white">Levels Affected</div>
                      <div className="font-bold text-lg !text-white">{areaData.suspensionDetails.levels}</div>
                    </div>
                  </div>
                  <div className="border-t border-white/30 pt-3 !text-white">
                    <div className="opacity-75 text-sm mb-1 !text-white">Reason</div>
                    <div className="font-semibold text-base !text-white">{areaData.suspensionDetails.reason}</div>
                  </div>
                  <div className="bg-white/20 rounded-lg p-4 flex items-start gap-3 !text-white">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 !text-white" />
                    <div className="!text-white">
                      <div className="font-semibold mb-1 !text-white">Safety Advisory</div>
                      <div className="text-sm opacity-90 !text-white">{areaData.suspensionDetails.announcement}</div>
                    </div>
                  </div>
                </div>
              )}

              {areaData.status === 'normal' && (
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 !text-white">
                  <div className="flex items-center gap-3 !text-white">
                    <CheckCircle className="w-6 h-6 !text-white" />
                    <div className="!text-white">
                      <div className="font-semibold text-lg !text-white">Classes are running as scheduled</div>
                      <div className="text-sm opacity-90 !text-white">No suspensions or alerts at this time. Stay updated for any changes.</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Weather and Reports Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Current Weather */}
          <Card className="shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 !text-white">
              <CardTitle className="flex items-center gap-2 !text-white">
                <Cloud className="w-5 h-5" />
                Current Weather
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {/* Main weather display */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-5xl font-bold text-gray-900">{areaData.weather.current.temperature}°C</div>
                    <div className="text-lg text-gray-600 mt-1">{areaData.weather.current.condition}</div>
                  </div>
                  <CloudRain className="w-20 h-20 text-blue-500" />
                </div>

                {/* Weather metrics */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                  <div className="text-center">
                    <div className="flex justify-center mb-2">
                      <Wind className="w-6 h-6 text-gray-500" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900">{areaData.weather.current.windSpeed}</div>
                    <div className="text-xs text-gray-600">km/h Wind</div>
                  </div>
                  <div className="text-center">
                    <div className="flex justify-center mb-2">
                      <Droplets className="w-6 h-6 text-blue-500" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900">{areaData.weather.current.rainfall}</div>
                    <div className="text-xs text-gray-600">mm Rainfall</div>
                  </div>
                  <div className="text-center">
                    <div className="flex justify-center mb-2">
                      <Droplets className="w-6 h-6 text-teal-500" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900">{areaData.weather.current.humidity}%</div>
                    <div className="text-xs text-gray-600">Humidity</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Weather Forecast */}
          <Card className="shadow-lg">
            <CardHeader className="bg-gradient-to-r from-indigo-500 to-indigo-600 !text-white">
              <CardTitle className="flex items-center gap-2 !text-white">
                <Calendar className="w-5 h-5" />
                24-Hour Forecast
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-gray-700 mb-4 leading-relaxed">
                {areaData.weather.forecast}
              </p>
              
              {/* Active Warnings */}
              {areaData.weather.warnings.length > 0 && (
                <div className="space-y-2">
                  <div className="font-semibold text-gray-900 mb-2">Active Warnings</div>
                  {areaData.weather.warnings.map((warning, idx) => (
                    <div key={idx} className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-red-900">{warning.type}</div>
                          <div className="text-sm text-red-700 mt-1">{warning.message}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Reports */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-600 !text-white">
            <CardTitle className="flex items-center gap-2 !text-white">
              <Eye className="w-5 h-5" />
              Recent Reports Near You
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {areaData.recentReports.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Info className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No recent reports in your area</p>
              </div>
            ) : (
              <div className="space-y-3">
                {areaData.recentReports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${
                        report.severity === 'high' ? 'bg-red-500' :
                        report.severity === 'medium' ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`}></div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{report.title}</h4>
                        <div className="flex items-center gap-3 text-sm text-gray-600 mt-1">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {report.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {report.time}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getSeverityColor(report.severity)}`}>
                      {report.severity.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
