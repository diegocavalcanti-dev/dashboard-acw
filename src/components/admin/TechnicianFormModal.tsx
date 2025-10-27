import React, { useState, useEffect } from 'react';
import { supabase, Technician } from '../../lib/supabase';
import { X } from 'lucide-react';

interface Props {
  technician: Technician | null;
  onClose: () => void;
}

export const TechnicianFormModal: React.FC<Props> = ({ technician, onClose }) => {
  const [formData, setFormData] = useState({
    full_name: '',
    team: '',
    monthly_goal: 0,
    bonus_per_installation: 0,
    is_active: true,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (technician) {
      setFormData({
        full_name: technician.full_name,
        team: technician.team,
        monthly_goal: technician.monthly_goal,
        bonus_per_installation: Number(technician.bonus_per_installation),
        is_active: technician.is_active,
      });
    }
  }, [technician]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (technician) {
        const { error } = await supabase
          .from('technicians')
          .update(formData)
          .eq('id', technician.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('technicians').insert([formData]);
        if (error) throw error;
      }
      onClose();
    } catch (error) {
      console.error('Error saving technician:', error);
      alert('Erro ao salvar técnico');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {technician ? 'Editar Técnico' : 'Novo Técnico'}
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
              Nome Completo
            </label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Equipe
            </label>
            <input
              type="text"
              value={formData.team}
              onChange={(e) => setFormData({ ...formData, team: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meta Mensal
            </label>
            <input
              type="number"
              value={formData.monthly_goal}
              onChange={(e) => setFormData({ ...formData, monthly_goal: Number(e.target.value) })}
              required
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bônus por Instalação (R$)
            </label>
            <input
              type="number"
              value={formData.bonus_per_installation}
              onChange={(e) => setFormData({ ...formData, bonus_per_installation: Number(e.target.value) })}
              required
              min="0"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
              Técnico ativo
            </label>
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
