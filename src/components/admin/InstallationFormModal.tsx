import React, { useState, useEffect } from 'react';
import { supabase, Installation, Technician } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { X } from 'lucide-react';

interface Props {
    installation: Installation | null;
    onClose: () => void;
}

export const InstallationFormModal: React.FC<Props> = ({ installation, onClose }) => {
    const { user } = useAuth();
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [formData, setFormData] = useState({
        technician_id: '',
        installation_date: new Date().toISOString().split('T')[0],
        client_name: '',
        status: 'Concluída' as 'Concluída' | 'Retrabalho' | 'Retorno',
        notes: '',
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadTechnicians();
        if (installation) {
            setFormData({
                technician_id: installation.technician_id,
                installation_date: installation.installation_date,
                client_name: installation.client_name,
                status: installation.status,
                notes: installation.notes || '',
            });
        }
    }, [installation]);

    const loadTechnicians = async () => {
        try {
            const { data, error } = await supabase
                .from('technicians')
                .select('*')
                .eq('is_active', true)
                .order('full_name');

            if (error) throw error;
            setTechnicians(data || []);
        } catch (error) {
            console.error('Error loading technicians:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (installation) {
                const { error } = await supabase
                    .from('installations')
                    .update(formData)
                    .eq('id', installation.id);
                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('installations')
                    .insert([{ ...formData, created_by: user?.id }]);
                if (error) throw error;
            }
            onClose();
        } catch (error) {
            console.error('Error saving installation:', error);
            alert('Erro ao salvar instalação');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">
                        {installation ? 'Editar Instalação' : 'Nova Instalação'}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Técnico
                        </label>
                        <select
                            value={formData.technician_id}
                            onChange={(e) => setFormData({ ...formData, technician_id: e.target.value })}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">Selecione um técnico</option>
                            {technicians.map((tech) => (
                                <option key={tech.id} value={tech.id}>
                                    {tech.full_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Data da Instalação
                        </label>
                        <input
                            type="date"
                            value={formData.installation_date}
                            onChange={(e) => setFormData({ ...formData, installation_date: e.target.value })}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Cliente/Local
                        </label>
                        <input
                            type="text"
                            value={formData.client_name}
                            onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                            required
                            placeholder="Nome do cliente ou local da instalação"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Status
                        </label>
                        <select
                            value={formData.status}
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="Concluída">Concluída</option>
                            <option value="Retrabalho">Retrabalho</option>
                            <option value="Retorno">Retorno</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Observações
                        </label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            rows={3}
                            placeholder="Observações adicionais (opcional)"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            {loading ? 'Salvando...' : 'Salvar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
