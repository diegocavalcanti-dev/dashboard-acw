import React, { useState, useEffect } from 'react';
import { supabase, Technician, Installation } from '../../lib/supabase';
import { Download, TrendingUp, Award, Activity } from 'lucide-react';

type TechnicianStats = {
    technician: Technician;
    installations: number;
    completed: number;
    bonus: number;
};

export const ReportsView: React.FC = () => {
    const [stats, setStats] = useState<TechnicianStats[]>([]);
    const [totalInstallations, setTotalInstallations] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadReports();
    }, []);

    const loadReports = async () => {
        try {
            const currentMonth = new Date().getMonth();
            const currentYear = new Date().getFullYear();
            const firstDay = new Date(currentYear, currentMonth, 1).toISOString().split('T')[0];
            const lastDay = new Date(currentYear, currentMonth + 1, 0).toISOString().split('T')[0];

            const { data: technicians, error: techError } = await supabase
                .from('technicians')
                .select('*')
                .eq('is_active', true);

            if (techError) throw techError;

            const { data: installations, error: instError } = await supabase
                .from('installations')
                .select('*')
                .gte('installation_date', firstDay)
                .lte('installation_date', lastDay);

            if (instError) throw instError;

            const techStats: TechnicianStats[] = (technicians || []).map((tech) => {
                const techInstallations = (installations || []).filter(
                    (inst) => inst.technician_id === tech.id
                );
                const completed = techInstallations.filter((inst) => inst.status === 'Concluída').length;
                const bonus = completed * Number(tech.bonus_per_installation);

                return {
                    technician: tech,
                    installations: techInstallations.length,
                    completed,
                    bonus,
                };
            });

            techStats.sort((a, b) => b.completed - a.completed);
            setStats(techStats);
            setTotalInstallations((installations || []).length);
        } catch (error) {
            console.error('Error loading reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const exportToCSV = () => {
        const headers = ['Técnico', 'Equipe', 'Instalações', 'Concluídas', 'Meta', 'Progresso (%)', 'Bônus (R$)'];
        const rows = stats.map((s) => [
            s.technician.full_name,
            s.technician.team,
            s.installations,
            s.completed,
            s.technician.monthly_goal,
            ((s.completed / s.technician.monthly_goal) * 100).toFixed(1),
            s.bonus.toFixed(2),
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map((row) => row.join(',')),
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `relatorio_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) {
        return <div className="text-center py-8">Carregando...</div>;
    }

    const totalBonus = stats.reduce((sum, s) => sum + s.bonus, 0);
    const avgProgress = stats.length > 0
        ? stats.reduce((sum, s) => sum + (s.completed / s.technician.monthly_goal), 0) / stats.length * 100
        : 0;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Relatórios</h2>
                    <p className="text-gray-600 mt-1">Análise de desempenho da equipe</p>
                </div>
                <button
                    onClick={exportToCSV}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                    <Download className="w-5 h-5" />
                    Exportar CSV
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Activity className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium mb-1">Total de Instalações</h3>
                    <p className="text-3xl font-bold text-gray-900">{totalInstallations}</p>
                    <p className="text-sm text-gray-500 mt-1">neste mês</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium mb-1">Progresso Médio</h3>
                    <p className="text-3xl font-bold text-gray-900">{avgProgress.toFixed(0)}%</p>
                    <p className="text-sm text-gray-500 mt-1">das metas</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                            <Award className="w-6 h-6 text-yellow-600" />
                        </div>
                    </div>
                    <h3 className="text-gray-600 text-sm font-medium mb-1">Bônus Total</h3>
                    <p className="text-3xl font-bold text-gray-900">R$ {totalBonus.toFixed(2)}</p>
                    <p className="text-sm text-gray-500 mt-1">acumulado</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Ranking de Desempenho</h3>
                    <p className="text-sm text-gray-600 mt-1">Técnicos ordenados por instalações concluídas</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Posição
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Técnico
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Equipe
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Instalações
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Concluídas
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Meta
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Progresso
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Bônus
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {stats.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                                        Nenhum dado disponível
                                    </td>
                                </tr>
                            ) : (
                                stats.map((stat, index) => {
                                    const progress = (stat.completed / stat.technician.monthly_goal) * 100;
                                    return (
                                        <tr key={stat.technician.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    {index === 0 && (
                                                        <span className="text-2xl mr-2">🥇</span>
                                                    )}
                                                    {index === 1 && (
                                                        <span className="text-2xl mr-2">🥈</span>
                                                    )}
                                                    {index === 2 && (
                                                        <span className="text-2xl mr-2">🥉</span>
                                                    )}
                                                    <span className="text-sm font-medium text-gray-900">{index + 1}º</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {stat.technician.full_name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{stat.technician.team || '-'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{stat.installations}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-green-600">{stat.completed}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{stat.technician.monthly_goal}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-24 bg-gray-200 rounded-full h-2">
                                                        <div
                                                            className="bg-blue-600 h-2 rounded-full"
                                                            style={{ width: `${Math.min(progress, 100)}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-sm text-gray-900">{progress.toFixed(0)}%</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    R$ {stat.bonus.toFixed(2)}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
