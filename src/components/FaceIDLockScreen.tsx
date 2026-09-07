import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Lock, Scan, Delete } from 'lucide-react';

export const FaceIDLockScreen: React.FC = () => {
  const { isLocked, setIsLocked, settings } = useFinance();
  const [pin, setPin] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState(false);

  if (!isLocked || !settings.isPasscodeProtected) return null;

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const nextPin = pin + num;
      setPin(nextPin);
      if (nextPin.length === 4) {
        if (nextPin === settings.passcode) {
          setIsLocked(false);
          setPin('');
          setError(false);
        } else {
          setError(true);
          setTimeout(() => {
            setPin('');
            setError(false);
          }, 800);
        }
      }
    }
  };

  const handleFaceID = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setIsLocked(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col items-center justify-between p-6 text-zinc-100 animate-slide-up">
      <div className="mt-12 text-center space-y-3">
        <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-2xl">
          <Lock size={32} />
        </div>
        <h2 className="text-2xl font-black tracking-tight">Venoy Finance</h2>
        <p className="text-xs text-zinc-400">Insira o código de acesso ou use o Face ID</p>

        <div className="flex items-center justify-center gap-3 pt-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`w-4 h-4 rounded-full border-2 transition-all ${
                error
                  ? 'border-rose-500 bg-rose-500/40 animate-bounce'
                  : pin.length > idx
                  ? 'bg-emerald-400 border-emerald-400 scale-110 shadow-lg shadow-emerald-400/50'
                  : 'border-zinc-700 bg-zinc-900'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="my-auto text-center space-y-2">
        <button
          onClick={handleFaceID}
          className={`p-5 rounded-3xl bg-zinc-900 border border-zinc-800 text-emerald-400 transition-all ${
            isScanning ? 'scale-110 border-emerald-500 shadow-2xl shadow-emerald-500/30' : 'hover:scale-105'
          }`}
        >
          <Scan size={44} className={isScanning ? 'animate-pulse' : ''} />
        </button>
        <p className="text-[11px] text-zinc-400">
          {isScanning ? 'Verificando Face ID...' : 'Toque para usar Face ID'}
        </p>
      </div>

      <div className="w-full max-w-xs space-y-4 mb-8">
        <div className="grid grid-cols-3 gap-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyPress(num)}
              className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800/80 text-xl font-bold text-zinc-100 hover:bg-zinc-800 active:scale-95 transition-all mx-auto flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleKeyPress('0')}
            className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800/80 text-xl font-bold text-zinc-100 hover:bg-zinc-800 active:scale-95 transition-all mx-auto flex items-center justify-center"
          >
            0
          </button>
          <button
            onClick={() => setPin((prev) => prev.slice(0, -1))}
            className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-800 active:scale-95 transition-all mx-auto flex items-center justify-center"
          >
            <Delete size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
