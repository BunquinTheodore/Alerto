import { Header } from "./Header";
import { UserSidebar } from "./UserSidebar";
import { UserDashboard } from "./UserDashboard";
import { UserSuspensionView } from "./UserSuspensionView";
import { UserReportsPage } from "./UserReportsPage";
import { AreaStatusPage } from "./AreaStatusPage";
import { SafetyHotlinesPage } from "./SafetyHotlinesPage";
import { SocketProvider } from "../contexts/SocketContext";
import { useState } from "react";

export function UserLayout() {
  const [activeSection, setActiveSection] = useState("area-status");

  const renderContent = () => {
    switch (activeSection) {
      case 'area-status':
        return <AreaStatusPage />;
      case 'reports':
        return <UserReportsPage />;
      case 'suspensions':
        return <UserSuspensionView />;
      case 'dashboard':
        return <UserDashboard />;
      case 'safety-hotlines':
        return <SafetyHotlinesPage />;
      default:
        return <AreaStatusPage />;
    }
  };

  return (
    <SocketProvider>
      <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 to-blue-50/30">
        <Header />
        <div className="flex-1 flex overflow-hidden">
          <UserSidebar
            activeSection={activeSection}
            onSectionChange={setActiveSection}
          />
          <main className="flex-1 overflow-auto">
            <div className="p-6 bg-gradient-to-br from-gray-50/80 to-blue-50/50 min-h-full">
              {renderContent()}
            </div>
          </main>
        </div>
      </div>
    </SocketProvider>
  );
}
