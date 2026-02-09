import React, { useEffect } from 'react';
import { useStore } from '../../stores/useStore';
import { Home, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

export const CompletionScreen: React.FC = () => {
    const { resetModule, currentModule } = useStore();

    useEffect(() => {
        // Fire confetti on mount
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });
    }, []);

    return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
            <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl max-w-md w-full text-center border border-gray-700">
                <div className="mx-auto bg-yellow-900/30 w-24 h-24 rounded-full flex items-center justify-center mb-6">
                    <Trophy className="w-12 h-12 text-yellow-500" />
                </div>

                <h1 className="text-3xl font-bold text-white mb-2">Module Completed!</h1>
                <p className="text-gray-400 mb-8">
                    You have successfully finished <br />
                    <span className="text-blue-400 font-semibold">{currentModule?.title}</span>
                </p>

                <button
                    onClick={resetModule}
                    className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 py-3 rounded-lg font-bold text-white transition-all shadow-lg"
                >
                    <Home className="w-5 h-5" />
                    <span>Return Home</span>
                </button>
            </div>
        </div>
    );
};
