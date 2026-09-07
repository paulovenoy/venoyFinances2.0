import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import { DynamicIcon } from './DynamicIcon';
import { StorageService } from '../services/storage';
import {
  Layers,
  Zap,
  Download,
  Upload,
  RefreshCw,
  Plus,
  Trash2,
  ChevronRight,
  X,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    paymentMethods,
    categories,
    settings,
    updateSettings,
    addPaymentMethod,
    deletePaymentMethod,
    addCategory,
    deleteCategory,
    resetAllData,
    setIsShortcutsModalOpen,
    setIsWidgetSimulatorOpen,
  } = useFinance();

  const [activeTab, setActiveTab] = useState<'methods' | 'categories' | 'security' | 'backup'>('methods');

  const [isAddPmOpen, setIsAddPmOpen] = useState(false);
  const [pmName, setPmName] = useState('');
  const [pmType, setPmType] = useState<any>('pix');
  const [pmBalance, setPmBalance] = useState('0');

  const [isAddCatOpen, setIsAddCatOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [subcatsStr, setSubcatsStr] = useState('');

  const handleExportJSON = () => {
    const jsonStr = StorageService.exportBackupJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Venoy_Finance_Backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content) {
          const ok = StorageService.importBackupJSON(content);
          if (ok) {
            alert('Backup restaurado com sucesso!');
            window.location.reload();
          } else {
            alert('Falha ao restaurar backup. Arquivo inválido.');
          }
        }
      };
      reader.readAsText(file);
    }
  };

  const handleCreatePm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pmName) return;

    addPaymentMethod({
      name: pmName,
      type: pmType,
      color: '#32BCAD',
      icon: 'Zap',
      isArchived: false,
      order: paymentMethods.length + 1,
      accountBalance: ['bank_account', 'cash', 'wallet', 'meal_voucher'].includes(pmType)
        ? parseFloat(pmBalance) || 0
        : undefined,
    });

    setIsAddPmOpen(false);
    setPmName('');
  };

  const handleCreateCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName) return;

    const subs = subcatsStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    addCategory({
      name: catName,
      color: '#10B981',
      icon: 'ShoppingBag',
      type: 'expense',
      subcategories: subs,
    });

    setIsAddCatOpen(false);
    setCatName('');
    setSubcatsStr('');
  };

  return (
    <div className="space-y-6 pb-28 pt-2 px-4 max-w-5xl mx-auto">
      <div>
        <h2 className="text-xl font-extrabold text-zinc-100">Configurações & Cadastros</h2>
        <p className="text-xs text-zinc-400">Gerencie formas de pagamento, categorias, segurança e atalhos do iOS</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          onClick={() => setIsShortcutsModalOpen(true)}
          className="bg-zinc-900 border border-zinc-800 hover:border-emerald-500/40 rounded-3xl p-4 flex items-center justify-between cursor-pointer group transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Zap size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-100 group-hover:text-emerald-400 transition-colors">
                Atalhos iOS & Toque Atrás
              </h4>
              <p className="text-xs text-zinc-400">Instruções e integração nativa</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-zinc-500 group-hover:translate-x-1 transition-transform" />
        </div>

        <div
          onClick={() => setIsWidgetSimulatorOpen(true)}
          className="bg-zinc-900 border border-zinc-800 hover:border-purple-500/40 rounded-3xl p-4 flex items-center justify-between cursor-pointer group transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Layers size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-100 group-hover:text-purple-400 transition-colors">
                Widgets da Tela Inicial
              </h4>
              <p className="text-xs text-zinc-400">Simulador de Widgets iOS 18</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-zinc-500 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>

      <div className="flex gap-2 border-b border-zinc-800 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('methods')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'methods'
              ? 'bg-emerald-500 text-zinc-950 shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Formas de Pagamento & Contas
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'categories'
              ? 'bg-emerald-500 text-zinc-950 shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Categorias ({categories.length})
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'security'
              ? 'bg-emerald-500 text-zinc-950 shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Segurança & Face ID
        </button>
        <button
          onClick={() => setActiveTab('backup')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'backup'
              ? 'bg-emerald-500 text-zinc-950 shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Backup & Sincronização
        </button>
      </div>

      {activeTab === 'methods' && (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-zinc-100">Formas de Pagamento e Carteiras</h3>
              <p className="text-xs text-zinc-400">Cadastre Pix, Dinheiro, Cartões e Contas Bancárias</p>
            </div>

            <button
              onClick={() => setIsAddPmOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
            >
              <Plus size={16} />
              <span>Adicionar</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {paymentMethods.map((pm) => (
              <div
                key={pm.id}
                className="p-4 bg-zinc-950/80 border border-zinc-800 rounded-2xl flex items-center justify-between gap-3 shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm"
                    style={{ backgroundColor: pm.color }}
                  >
                    <DynamicIcon name={pm.icon} size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-100">{pm.name}</h4>
                    <p className="text-[11px] text-zinc-400 uppercase font-semibold">
                      {pm.type === 'credit'
                        ? `Cartão de Crédito (Final ${pm.creditCard?.lastFourDigits})`
                        : pm.type === 'bank_account'
                        ? 'Conta Bancária'
                        : pm.type === 'meal_voucher'
                        ? 'Vale Refeição'
                        : pm.type}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  {pm.accountBalance !== undefined && (
                    <span className="text-sm font-mono font-bold text-emerald-400 block">
                      {formatCurrency(pm.accountBalance)}
                    </span>
                  )}
                  <button
                    onClick={() => deletePaymentMethod(pm.id)}
                    className="text-zinc-600 hover:text-rose-400 transition-colors p-1"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-zinc-100">Categorias e Subcategorias</h3>
              <p className="text-xs text-zinc-400">Personalize ícones, cores e tópicos de despesas</p>
            </div>

            <button
              onClick={() => setIsAddCatOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
            >
              <Plus size={16} />
              <span>Nova Categoria</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {categories.map((cat) => (
              <div key={cat.id} className="p-4 bg-zinc-950/80 border border-zinc-800 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm"
                      style={{ backgroundColor: cat.color }}
                    >
                      <DynamicIcon name={cat.icon} size={18} />
                    </div>
                    <h4 className="text-sm font-bold text-zinc-100">{cat.name}</h4>
                  </div>

                  {cat.isCustom && (
                    <button
                      onClick={() => deleteCategory(cat.id)}
                      className="text-zinc-600 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                {cat.subcategories.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {cat.subcategories.map((sub) => (
                      <span
                        key={sub}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-900 text-zinc-400 border border-zinc-800"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-4">
          <h3 className="text-base font-extrabold text-zinc-100">Proteção por Código / Face ID</h3>

          <div className="p-4 bg-zinc-950/80 border border-zinc-800 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-zinc-100">Ativar Proteção no App</h4>
                <p className="text-xs text-zinc-400">Exigir senha ou biometria ao abrir o Venoy Finance</p>
              </div>

              <button
                onClick={() => updateSettings({ isPasscodeProtected: !settings.isPasscodeProtected })}
                className={`w-12 h-6 rounded-full transition-colors p-1 ${
                  settings.isPasscodeProtected ? 'bg-emerald-500' : 'bg-zinc-800'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    settings.isPasscodeProtected ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.isPasscodeProtected && (
              <div className="space-y-3 pt-3 border-t border-zinc-800">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-400">PIN de Acesso (4 dígitos)</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={settings.passcode}
                    onChange={(e) => updateSettings({ passcode: e.target.value.replace(/\D/g, '') })}
                    className="w-32 bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-center text-lg font-mono font-bold text-white focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'backup' && (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-4">
          <h3 className="text-base font-extrabold text-zinc-100">Backup e Sincronização</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-zinc-950/80 border border-zinc-800 rounded-2xl space-y-3">
              <h4 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <Download size={18} className="text-emerald-400" />
                Exportar Backup JSON
              </h4>
              <p className="text-xs text-zinc-400">
                Baixe um arquivo seguro contendo todos os seus lançamentos, cartões e orçamentos.
              </p>
              <button
                onClick={handleExportJSON}
                className="w-full py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs shadow-md shadow-emerald-500/20"
              >
                Baixar Arquivo de Backup
              </button>
            </div>

            <div className="p-4 bg-zinc-950/80 border border-zinc-800 rounded-2xl space-y-3">
              <h4 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <Upload size={18} className="text-sky-400" />
                Restaurar Backup JSON
              </h4>
              <p className="text-xs text-zinc-400">Selecione um arquivo de backup para restaurar seus dados.</p>
              <label className="block text-center w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs border border-zinc-700 cursor-pointer">
                Selecionar Arquivo
                <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 text-right">
            <button
              onClick={() => {
                if (confirm('Tem certeza de que deseja resetar todos os dados para a demonstração inicial?')) {
                  resetAllData();
                }
              }}
              className="text-xs text-rose-400 hover:underline flex items-center gap-1 ml-auto"
            >
              <RefreshCw size={13} />
              Resetar para Dados Iniciais de Demonstração
            </button>
          </div>
        </div>
      )}

      {isAddPmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-md space-y-4 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-100">Nova Forma de Pagamento</h3>
              <button onClick={() => setIsAddPmOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreatePm} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-400">Nome</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Mercado Pago, Vale Refeição"
                  value={pmName}
                  onChange={(e) => setPmName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-400">Tipo</label>
                  <select
                    value={pmType}
                    onChange={(e) => setPmType(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
                  >
                    <option value="pix">Pix</option>
                    <option value="cash">Dinheiro</option>
                    <option value="debit">Débito</option>
                    <option value="bank_account">Conta Bancária</option>
                    <option value="meal_voucher">Vale Alimentação</option>
                    <option value="wallet">Carteira Digital</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-400">Saldo Inicial (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={pmBalance}
                    onChange={(e) => setPmBalance(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 font-mono focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs shadow-lg shadow-emerald-500/20"
              >
                Salvar Forma de Pagamento
              </button>
            </form>
          </div>
        </div>
      )}

      {isAddCatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-md space-y-4 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-100">Criar Nova Categoria</h3>
              <button onClick={() => setIsAddCatOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCat} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-400">Nome da Categoria</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Pets, Investimentos, Hobbies"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-400">Subcategorias (separadas por vírgula)</label>
                <input
                  type="text"
                  placeholder="Ex: Ração, Veterinário, Brinquedos"
                  value={subcatsStr}
                  onChange={(e) => setSubcatsStr(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs shadow-lg shadow-emerald-500/20"
              >
                Salvar Categoria
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
