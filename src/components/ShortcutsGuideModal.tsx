import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import {
  X,
  Zap,
  Smartphone,
  CheckCircle2,
  Copy,
  Play,
} from 'lucide-react';

export const ShortcutsGuideModal: React.FC = () => {
  const { isShortcutsModalOpen, setIsShortcutsModalOpen, setIsQuickEntryOpen } = useFinance();
  const [copied, setCopied] = useState(false);
  const [simulatorStep, setSimulatorStep] = useState<number>(0);
  const [simAmount, setSimAmount] = useState('48.50');
  const [simDesc, setSimDesc] = useState('Almoço');

  if (!isShortcutsModalOpen) return null;

  const deepLinkUrl = window.location.origin + '/?action=add-expense';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(deepLinkUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-xl space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Zap size={20} className="animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-zinc-100">Atalhos do iOS & Toque Atrás</h3>
              <p className="text-xs text-zinc-400">Configure o toque duplo para abrir o Venoy em &lt; 1 segundo</p>
            </div>
          </div>
          <button
            onClick={() => setIsShortcutsModalOpen(false)}
            className="w-8 h-8 rounded-full bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>

        {/* Instruction Banner */}
        <div className="bg-gradient-to-r from-emerald-950/80 to-zinc-950 border border-emerald-500/40 rounded-2xl p-4 space-y-2">
          <span className="text-[10px] uppercase font-black tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            Passo a Passo de Configuração no iPhone
          </span>
          <p className="text-sm font-medium text-zinc-100 leading-relaxed">
            “Acesse <strong className="text-emerald-300">Ajustes &gt; Acessibilidade &gt; Toque &gt; Tocar Atrás</strong>. Escolha <strong className="text-emerald-300">Toque Duplo</strong> ou <strong className="text-emerald-300">Toque Triplo</strong> e selecione o atalho <strong className="text-emerald-300">Adicionar gasto no Venoy Finance</strong>.”
          </p>
        </div>

        {/* Deep Link URL Copy Card */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-2">
          <span className="text-xs font-bold text-zinc-300">URL Scheme / Web App Deep Link</span>
          <p className="text-xs text-zinc-400">
            Utilize este link no aplicativo Atalhos do iOS (Ação "Abrir URL"):
          </p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={deepLinkUrl}
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-mono text-emerald-400 focus:outline-none"
            />
            <button
              onClick={handleCopyLink}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center gap-1 transition-all shrink-0"
            >
              {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copiado!' : 'Copiar URL'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Shortcut Simulator inside iOS */}
        <div className="bg-gradient-to-b from-zinc-950 to-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-purple-400 flex items-center gap-1.5">
              <Smartphone size={15} />
              Simulador do Atalho Nativo do iOS
            </span>
            <span className="text-[10px] text-zinc-500 font-mono">Modo offline / Siri</span>
          </div>

          {simulatorStep === 0 && (
            <div className="space-y-3 py-2 text-center">
              <p className="text-xs text-zinc-300">
                Experimente o fluxo interativo do Atalhos do iOS com perguntas sequenciais.
              </p>
              <button
                onClick={() => setSimulatorStep(1)}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/20 inline-flex items-center gap-2"
              >
                <Play size={14} />
                Iniciar Simulação do Atalho
              </button>
            </div>
          )}

          {simulatorStep === 1 && (
            <div className="space-y-2 animate-slide-up">
              <span className="text-xs text-purple-300 font-bold">1. Quanto você gastou?</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={simAmount}
                  onChange={(e) => setSimAmount(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-purple-800 rounded-xl p-2.5 text-sm font-mono text-white focus:outline-none"
                />
                <button
                  onClick={() => setSimulatorStep(2)}
                  className="px-4 py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs"
                >
                  Próximo
                </button>
              </div>
            </div>
          )}

          {simulatorStep === 2 && (
            <div className="space-y-2 animate-slide-up">
              <span className="text-xs text-purple-300 font-bold">2. Qual a descrição do gasto?</span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={simDesc}
                  onChange={(e) => setSimDesc(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-purple-800 rounded-xl p-2.5 text-sm text-white focus:outline-none"
                />
                <button
                  onClick={() => setSimulatorStep(3)}
                  className="px-4 py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs"
                >
                  Próximo
                </button>
              </div>
            </div>
          )}

          {simulatorStep === 3 && (
            <div className="space-y-3 text-center animate-slide-up py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                <CheckCircle2 size={24} />
              </div>
              <h4 className="text-base font-extrabold text-white">Gasto registrado com sucesso!</h4>
              <p className="text-xs text-zinc-400 font-mono">
                R$ {simAmount} • {simDesc} • Salvo no Venoy Finance
              </p>
              <button
                onClick={() => setSimulatorStep(0)}
                className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 font-bold text-xs"
              >
                Concluir
              </button>
            </div>
          )}
        </div>

        {/* Test Quick Entry modal trigger */}
        <div className="pt-2">
          <button
            onClick={() => {
              setIsShortcutsModalOpen(false);
              setIsQuickEntryOpen(true);
            }}
            className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
          >
            <Zap size={18} />
            Testar Tela de Registro Rápido Agora
          </button>
        </div>
      </div>
    </div>
  );
};
