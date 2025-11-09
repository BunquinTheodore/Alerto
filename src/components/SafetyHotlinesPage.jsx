import { useState } from "react";
import {
  Phone,
  MapPin,
  AlertTriangle,
  Heart,
  Waves,
  Wind,
  Flame,
  Building,
  Shield,
  Zap,
  Cloud
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function SafetyHotlinesPage() {
  const [activeTab, setActiveTab] = useState("emergency");

  // Tab configuration
  const tabs = [
    { id: "emergency", label: "Emergency Contacts", icon: Phone },
    { id: "evacuation", label: "Evacuation Centers", icon: MapPin },
    { id: "survival", label: "Survival Tips", icon: AlertTriangle },
    { id: "firstaid", label: "Basic First Aid", icon: Heart }
  ];

  // Emergency Contacts Data
  const emergencyContacts = [
    {
      category: "Emergency Services",
      contacts: [
        { name: "National Emergency Hotline", number: "911", available: "24/7", icon: Phone },
        { name: "NDRRMC Hotline", number: "911-1406", available: "24/7", icon: Shield },
        { name: "Philippine Red Cross", number: "143", available: "24/7", icon: Heart },
        { name: "Coast Guard", number: "(02) 8527-8481", available: "24/7", icon: Building }
      ]
    },
    {
      category: "Batangas Province LGU",
      contacts: [
        { name: "Provincial Disaster Risk Reduction Office", number: "(043) 723-5169", available: "Office hours", icon: Building },
        { name: "Batangas City DRRMO", number: "(043) 980-4000", available: "24/7", icon: Building },
        { name: "Lipa City DRRMO", number: "(043) 756-5252", available: "24/7", icon: Building },
        { name: "Tanauan City DRRMO", number: "(043) 778-5820", available: "24/7", icon: Building }
      ]
    },
    {
      category: "Rescue Services",
      contacts: [
        { name: "Bureau of Fire Protection - Batangas", number: "(043) 723-5169", available: "24/7", icon: Flame },
        { name: "Philippine National Police - Batangas", number: "(043) 723-8888", available: "24/7", icon: Shield },
        { name: "Medical Emergency (Ambulance)", number: "16911", available: "24/7", icon: Heart }
      ]
    },
    {
      category: "Weather & Monitoring",
      contacts: [
        { name: "PAGASA Weather Hotline", number: "(02) 8927-1335", available: "24/7", icon: Cloud },
        { name: "PHIVOLCS (Earthquake/Volcano)", number: "(02) 8426-1468", available: "24/7", icon: AlertTriangle }
      ]
    }
  ];

  // Evacuation Centers Data
  const evacuationCenters = [
    {
      city: "Batangas City",
      centers: [
        { 
          name: "Batangas City Sports Complex", 
          capacity: "500 families", 
          address: "P. Burgos St., Batangas City",
          facilities: "Restrooms, Medical Area, Water Supply"
        },
        { 
          name: "Batangas City Coliseum", 
          capacity: "300 families", 
          address: "Rizal Ave., Batangas City",
          facilities: "Restrooms, Kitchen Area, Water Supply"
        }
      ]
    },
    {
      city: "Lipa City",
      centers: [
        { 
          name: "Lipa City Covered Court", 
          capacity: "400 families", 
          address: "Ayala Highway, Lipa City",
          facilities: "Restrooms, Medical Area, Generator"
        },
        { 
          name: "San Sebastian Cathedral Parish", 
          capacity: "200 families", 
          address: "CM Recto Ave., Lipa City",
          facilities: "Restrooms, Water Supply"
        }
      ]
    },
    {
      city: "Tanauan City",
      centers: [
        { 
          name: "Tanauan City Gymnasium", 
          capacity: "350 families", 
          address: "J.P. Laurel Highway, Tanauan City",
          facilities: "Restrooms, Medical Area, Kitchen, Water Supply"
        }
      ]
    }
  ];

  // Survival Tips Data
  const survivalTips = {
    flood: {
      title: "Flood Safety",
      icon: Waves,
      color: "blue",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-500",
      tips: [
        "Move to higher ground immediately if flooding is imminent",
        "Avoid walking or driving through floodwater - 6 inches can knock you down",
        "Turn off utilities at the main switch if you must evacuate",
        "Do not touch electrical equipment if wet",
        "Stay away from downed power lines",
        "Have an emergency kit ready with food, water, and essentials for 3 days"
      ]
    },
    typhoon: {
      title: "Typhoon/Storm Safety",
      icon: Wind,
      color: "gray",
      bgColor: "bg-gray-50",
      borderColor: "border-gray-500",
      tips: [
        "Stay indoors and away from windows during the typhoon",
        "Secure loose objects outside that could become projectiles",
        "Stock up on food, water, medicine, and batteries before the storm",
        "Charge all electronic devices and power banks",
        "Monitor weather updates continuously",
        "Evacuate if advised by authorities - don't wait"
      ]
    },
    earthquake: {
      title: "Earthquake Safety",
      icon: AlertTriangle,
      color: "orange",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-500",
      tips: [
        "DROP, COVER, and HOLD ON - get under sturdy furniture",
        "Stay away from windows, mirrors, and heavy objects that could fall",
        "If outdoors, move to an open area away from buildings and power lines",
        "If driving, pull over safely and stay in the vehicle",
        "Expect aftershocks and be ready to drop, cover, and hold on again",
        "Do not use elevators - use stairs"
      ]
    },
    fire: {
      title: "Fire Safety",
      icon: Flame,
      color: "red",
      bgColor: "bg-red-50",
      borderColor: "border-red-500",
      tips: [
        "GET OUT, STAY OUT - never go back inside a burning building",
        "Crawl low under smoke to exit",
        "Feel doors before opening - if hot, use another exit",
        "Stop, drop, and roll if your clothes catch fire",
        "Call emergency services once you're safely outside",
        "Know how to use a fire extinguisher (P.A.S.S. method)"
      ]
    }
  };

  // Map colors to concrete Tailwind classes (dynamic class strings are not generated)
  const colorMapSolid = {
    blue: "bg-blue-500",
    gray: "bg-gray-500",
    orange: "bg-orange-500",
    red: "bg-red-500",
    green: "bg-green-500",
    yellow: "bg-yellow-500",
    purple: "bg-purple-500"
  };
  const colorMapSoft = {
    blue: "bg-blue-100",
    gray: "bg-gray-100",
    orange: "bg-orange-100",
    red: "bg-red-100",
    green: "bg-green-100",
    yellow: "bg-yellow-100",
    purple: "bg-purple-100"
  };
  const colorMapText600 = {
    blue: "text-blue-600",
    gray: "text-gray-600",
    orange: "text-orange-600",
    red: "text-red-600",
    green: "text-green-600",
    yellow: "text-yellow-600",
    purple: "text-purple-600"
  };
  const colorMapText700 = {
    blue: "text-blue-700",
    gray: "text-gray-700",
    orange: "text-orange-700",
    red: "text-red-700",
    green: "text-green-700",
    yellow: "text-yellow-700",
    purple: "text-purple-700"
  };
  const colorMapBg50 = {
    red: "bg-red-50",
    orange: "bg-orange-50",
    yellow: "bg-yellow-50",
    purple: "bg-purple-50",
  };
  const colorMapBorder200 = {
    red: "border-red-200",
    orange: "border-orange-200",
    yellow: "border-yellow-200",
    purple: "border-purple-200",
  };

  // First Aid Guide Data
  const firstAidGuide = [
    {
      emergency: "Heavy Bleeding",
      icon: "🩸",
      color: "red",
      steps: [
        "Call for emergency help immediately",
        "Apply direct pressure to the wound with clean cloth",
        "Maintain pressure until bleeding stops",
        "Add more cloth if blood soaks through",
        "Elevate the injured area above the heart if possible"
      ]
    },
    {
      emergency: "Burns",
      icon: "🔥",
      color: "orange",
      steps: [
        "Remove the person from heat source",
        "Cool the burn with cool (not ice-cold) running water for 10-20 minutes",
        "Remove jewelry and tight clothing before swelling",
        "Cover with sterile, non-stick bandage",
        "Do NOT apply ice, butter, or ointments"
      ]
    },
    {
      emergency: "Fractures",
      icon: "🦴",
      color: "yellow",
      steps: [
        "Do not try to straighten the bone",
        "Immobilize the injured area",
        "Apply ice packs to reduce swelling",
        "Treat for shock - keep person warm and calm",
        "Seek immediate medical attention"
      ]
    },
    {
      emergency: "Choking",
      icon: "😮",
      color: "purple",
      steps: [
        "Encourage coughing if person can breathe",
        "Perform Heimlich maneuver if cannot breathe/speak/cough",
        "Stand behind person, make fist above navel",
        "Grasp fist with other hand and thrust inward and upward",
        "Call emergency services if unsuccessful"
      ]
    }
  ];

  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case "emergency":
        return (
          <div className="space-y-6">
            {/* Quick Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <Card className="bg-gradient-to-br from-red-500 to-red-600 !text-white border-0 shadow-xl">
                <CardContent className="p-6 text-center !text-white">
                  <Phone className="w-12 h-12 mx-auto mb-3" />
                  <div className="text-3xl font-bold mb-1 !text-white">911</div>
                  <div className="text-sm opacity-90 !text-white">National Emergency</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 !text-white border-0 shadow-xl">
                <CardContent className="p-6 text-center !text-white">
                  <Heart className="w-12 h-12 mx-auto mb-3" />
                  <div className="text-3xl font-bold mb-1 !text-white">143</div>
                  <div className="text-sm opacity-90 !text-white">Red Cross Hotline</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-orange-500 to-orange-600 !text-white border-0 shadow-xl">
                <CardContent className="p-6 text-center !text-white">
                  <Flame className="w-12 h-12 mx-auto mb-3" />
                  <div className="text-3xl font-bold mb-1 !text-white">16911</div>
                  <div className="text-sm opacity-90 !text-white">Medical Emergency</div>
                </CardContent>
              </Card>
            </div>

            {/* Contact Categories */}
            {emergencyContacts.map((section, idx) => (
              <div key={idx}>
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Building className="w-5 h-5 text-blue-500" />
                  {section.category}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {section.contacts.map((contact, cidx) => (
                    <Card key={cidx} className="hover:shadow-lg transition-shadow border-2">
                      <CardContent className="p-5">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-gray-900 flex-1">{contact.name}</h4>
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                            {contact.available}
                          </span>
                        </div>
                        <a 
                          href={`tel:${contact.number}`} 
                          className="text-2xl font-bold text-blue-600 hover:text-blue-700 block"
                        >
                          {contact.number}
                        </a>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      case "evacuation":
        return (
          <div className="space-y-6">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
              <p className="text-blue-900">
                <strong>Important:</strong> Always bring essential documents, medications, and emergency supplies when evacuating.
              </p>
            </div>
            {evacuationCenters.map((area, idx) => (
              <div key={idx}>
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-green-500" />
                  {area.city}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {area.centers.map((center, cidx) => (
                    <Card key={cidx} className="border-2 hover:shadow-lg transition-shadow">
                      <CardContent className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-bold text-lg text-gray-900">{center.name}</h4>
                          <span className="text-xs bg-green-600 text-white px-3 py-1 rounded-full font-semibold whitespace-nowrap">
                            {center.capacity}
                          </span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-start gap-2 text-sm text-gray-700">
                            <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                            <span>{center.address}</span>
                          </div>
                          <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                            <strong>Facilities:</strong> {center.facilities}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      case "survival":
        return (
          <div className="space-y-6">
            {Object.keys(survivalTips).map((key) => {
              const tip = survivalTips[key];
              const Icon = tip.icon;
              return (
                <Card key={key} className={`border-l-4 ${tip.borderColor} shadow-lg`}>
                  <CardHeader className={tip.bgColor}>
                    <CardTitle className="flex items-center gap-3">
                      <div className={`p-2 ${colorMapSolid[tip.color]} rounded-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xl">{tip.title}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <ul className="space-y-3">
                      {tip.tips.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <div className={`w-6 h-6 rounded-full ${colorMapSoft[tip.color]} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                            <span className={`${colorMapText600[tip.color]} font-bold text-sm`}>{idx + 1}</span>
                          </div>
                          <span className="text-gray-700 leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        );

      case "firstaid":
        return (
          <div>
            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded mb-6">
              <p className="text-yellow-900">
                <strong>Disclaimer:</strong> These are basic first aid guidelines. Always call for professional medical help in emergencies. Consider taking a certified first aid training course.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {firstAidGuide.map((guide, idx) => (
                <Card key={idx} className="border-2 shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader className={`${colorMapBg50[guide.color]} border-b-2 ${colorMapBorder200[guide.color]}`}>
                    <CardTitle className="flex items-center gap-3">
                      <span className="text-3xl">{guide.icon}</span>
                      <span className="text-lg">{guide.emergency}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <ol className="space-y-3">
                      {guide.steps.map((step, sidx) => (
                        <li key={sidx} className="flex items-start gap-3">
                          <span className={`w-7 h-7 rounded-full ${colorMapSoft[guide.color]} ${colorMapText700[guide.color]} flex items-center justify-center font-bold flex-shrink-0`}>
                            {sidx + 1}
                          </span>
                          <span className="text-gray-700 leading-relaxed pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-3 flex items-center gap-3">
            <div className="p-3 bg-red-600 rounded-xl shadow-md">
              <Shield className="w-8 h-8 text-white" />
            </div>
            Safety & Emergency Guide
          </h1>
          <p className="text-lg text-gray-800 font-medium">Essential information to keep you and your family safe</p>
        </div>

        {/* Horizontal Tab Navigation */}
        <Card className="shadow-lg border-2">
          <div className="border-b">
            <div className="flex overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-4 font-bold text-base whitespace-nowrap transition-all border-b-4 ${
                      activeTab === tab.id
                        ? 'border-blue-600 text-blue-700 bg-blue-50'
                        : 'border-transparent text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {renderTabContent()}
          </div>
        </Card>
      </div>
    </div>
  );
}
