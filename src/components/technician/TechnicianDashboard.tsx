import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Technician, Installation } from '../../lib/supabase';
import { LogOut, Target, DollarSign, CheckCircle, TrendingUp, Wind } from 'lucide-react';

type InstallationStats = {
  total: number;
  completed: number;
  rework: number;
  returns: number;
};

export const TechnicianDashboard: React.FC = () => {
  const { signOut, profile } = useAuth();
  const [technician, setTechnician] = useState<Technician | null>(null);
  const [installations, setInstallations] = useState<Installation[]>([]);
  const [stats, setStats] = useState<InstallationStats>({
    total: 0,
    completed: 0,
    rework: 0,
    returns: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.id) {
      loadTechnicianData();
    }
  }, [profile]);

  const loadTechnicianData = async () => {
    if (!profile?.id) return;

    try {
      const { data: techData, error: techError } = await supabase
        .from('technicians')
        .select('*')
        .eq('user_id', profile.id)
        .maybeSingle();

      if (techError) throw techError;

      if (techData) {
        setTechnician(techData);

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const firstDay = new Date(currentYear, currentMonth, 1).toISOString().split('T')[0];
        const lastDay = new Date(currentYear, currentMonth + 1, 0).toISOString().split('T')[0];

        const { data: instData, error: instError } = await supabase
          .from('installations')
          .select('*')
          .eq('technician_id', techData.id)
          .gte('installation_date', firstDay)
          .lte('installation_date', lastDay)
          .order('installation_date', { ascending: false });

        if (instError) throw instError;

        const installations = instData || [];
        setInstallations(installations);

        setStats({
          total: installations.length,
          completed: installations.filter((i) => i.status === 'Concluída').length,
          rework: installations.filter((i) => i.status === 'Retrabalho').length,
          returns: installations.filter((i) => i.status === 'Retorno').length,
        });
      }
    } catch (error) {
      console.error('Error loading technician data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Carregando...</div>;
  }

  if (!technician) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Perfil de técnico não encontrado</p>
          <button
            onClick={() => signOut()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Sair
          </button>
        </div>
      </div>
    );
  }

  const progress = technician.monthly_goal > 0 ? (stats.completed / technician.monthly_goal) * 100 : 0;
  const totalBonus = stats.completed * Number(technician.bonus_per_installation);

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
                <p className="text-xs text-gray-600">Meu Desempenho</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{profile?.full_name}</p>
                <p className="text-xs text-gray-500">Técnico</p>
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
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Olá, {technician.full_name}!</h2>
          <p className="text-gray-600">Acompanhe seu desempenho e suas metas</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Instalações Concluídas</h3>
            <p className="text-3xl font-bold text-gray-900">{stats.completed}</p>
            <p className="text-sm text-gray-500 mt-1">neste mês</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Meta Mensal</h3>
            <p className="text-3xl font-bold text-gray-900">{technician.monthly_goal}</p>
            <p className="text-sm text-gray-500 mt-1">instalações</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Progresso</h3>
            <p className="text-3xl font-bold text-gray-900">{progress.toFixed(0)}%</p>
            <p className="text-sm text-gray-500 mt-1">da meta</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Bônus Acumulado</h3>
            <p className="text-3xl font-bold text-gray-900">R$ {totalBonus.toFixed(2)}</p>
            <p className="text-sm text-gray-500 mt-1">neste mês</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Progresso da Meta</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">
                {stats.completed} de {technician.monthly_goal} instalações
              </span>
              <span className="font-medium text-gray-900">{progress.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
            {progress >= 100 ? (
              <p className="text-sm text-green-600 font-medium">Meta atingida!</p>
            ) : (
              <p className="text-sm text-gray-600">
                Faltam {technician.monthly_goal - stats.completed} instalações para atingir a meta
              </p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Minhas Instalações</h3>
            <p className="text-sm text-gray-600 mt-1">Histórico do mês atual</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente/Local</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bônus</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {installations.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                      Nenhuma instalação registrada neste mês
                    </td>
                  </tr>
                ) : (
                  installations.map((inst) => (
                    <tr key={inst.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(inst.installation_date).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{inst.client_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            inst.status === 'Concluída'
                              ? 'bg-green-100 text-green-800'
                              : inst.status === 'Retrabalho'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}
                        >
                          {inst.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {inst.status === 'Concluída'
                          ? `R$ ${Number(technician.bonus_per_installation).toFixed(2)}`
                          : '-'
                        }
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
