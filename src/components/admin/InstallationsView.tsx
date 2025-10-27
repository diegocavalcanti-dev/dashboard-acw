import React, { useState, useEffect } from 'react';
import { supabase, Installation, Technician } from '../../lib/supabase';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { InstallationFormModal } from './InstallationFormModal';

type InstallationWithTechnician = Installation & {
    technician: { full_name: string } | null;
};

export const InstallationsView: React.FC = () => {
    const [installations, setInstallations] = useState<InstallationWithTechnician[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingInstallation, setEditingInstallation] = useState<Installation | null>(null);

    useEffect(() => {
        loadInstallations();
    }, []);

    const loadInstallations = async () => {
        try {
            const { data, error } = await supabase
                .from('installations')
                .select(`
          *,
          technician:technicians(full_name)
        `)
                .order('installation_date', { ascending: false });

            if (error) throw error;
            setInstallations(data || []);
        } catch (error) {
            console.error('Error loading installations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir esta instalação?')) return;

        try {
            const { error } = await supabase.from('installations').delete().eq('id', id);
            if (error) throw error;
            loadInstallations();
        } catch (error) {
            console.error('Error deleting installation:', error);
            alert('Erro ao excluir instalação');
        }
    };

    const handleEdit = (installation: InstallationWithTechnician) => {
        setEditingInstallation(installation);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingInstallation(null);
        loadInstallations();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Concluída':
                return 'bg-green-100 text-green-800';
            case 'Retrabalho':
                return 'bg-yellow-100 text-yellow-800';
            case 'Retorno':
                return 'bg-orange-100 text-orange-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) {
        return <div className="text-center py-8">Carregando...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Instalações</h2>
                    <p className="text-gray-600 mt-1">Registre e acompanhe as instalações realizadas</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    <Plus className="w-5 h-5" />
                    Nova Instalação
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Data
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Técnico
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Cliente/Local
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Observações
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Ações
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {installations.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                        Nenhuma instalação registrada
                                    </td>
                                </tr>
                            ) : (
                                installations.map((inst) => (
                                    <tr key={inst.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {new Date(inst.installation_date).toLocaleDateString('pt-BR')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {inst.technician?.full_name || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900">{inst.client_name}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(inst.status)}`}>
                                                {inst.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-600 max-w-xs truncate">
                                                {inst.notes || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleEdit(inst)}
                                                className="text-blue-600 hover:text-blue-900 mr-3"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(inst.id)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <InstallationFormModal
                    installation={editingInstallation}
                    onClose={handleCloseModal}
                />
            )}
        </div>
    );
};
