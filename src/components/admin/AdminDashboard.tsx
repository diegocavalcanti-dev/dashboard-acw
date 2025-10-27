import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut, Users, ClipboardList, BarChart3, Wind } from 'lucide-react';
import { TechniciansView } from './TechniciansView';
import { InstallationsView } from './InstallationsView';
import { ReportsView } from './ReportsView';

type TabType = 'technicians' | 'installations' | 'reports';

export const AdminDashboard: React.FC = () => {
  const { signOut, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('technicians');

  const tabs = [
    { id: 'technicians' as TabType, label: 'Técnicos', icon: Users },
    { id: 'installations' as TabType, label: 'Instalações', icon: ClipboardList },
    { id: 'reports' as TabType, label: 'Relatórios', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Wind className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Gestor de Instalações</h1>
                <p className="text-xs text-gray-600">Painel do Administrador</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{profile?.full_name}</p>
                <p className="text-xs text-gray-500">Administrador</p>
              </div>
              <button
                onClick={() => signOut()}
                className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Sair"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition border-b-2 ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        <div>
          {activeTab === 'technicians' && <TechniciansView />}
          {activeTab === 'installations' && <InstallationsView />}
          {activeTab === 'reports' && <ReportsView />}
        </div>
      </div>
    </div>
  );
};
