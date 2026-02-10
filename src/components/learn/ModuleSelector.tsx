import React, { useEffect, useState } from 'react';
import { whyNationsFailModule } from '../../data/modules/why-nations-fail';
import { useStore } from '../../stores/useStore';
import { moduleLoader } from '../../services/moduleLoader';
import type { Module } from '../../data/modules/schema';
import { Book, Play, Loader2 } from 'lucide-react';

export const ModuleSelector: React.FC = () => {
    const { startModule } = useStore();
    const [modules, setModules] = useState<Module[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadModules = async () => {
            const fetched = await moduleLoader.getAllModules();
            if (fetched.length > 0) {
                setModules(fetched);
            } else {
                // Fallback to hardcoded if no dynamic modules found (for demo/dev)
                setModules([whyNationsFailModule]);
            }
            setLoading(false);
        };
        loadModules();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
                <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white p-8">
            <div className="max-w-6xl mx-auto">
                <header className="mb-12 text-center">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
                        Learn AI Platform
                    </h1>
                    <p className="text-gray-400 text-lg">Select a module to begin your learning journey.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {modules.map((module) => (
                        <div key={module.id} className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700 hover:border-blue-500 transition-all duration-300 shadow-lg hover:shadow-blue-500/20 group">
                            <div className="h-40 bg-gradient-to-br from-blue-900 to-gray-900 flex items-center justify-center">
                                <Book className="w-16 h-16 text-blue-400 group-hover:scale-110 transition-transform" />
                            </div>
                            <div className="p-6">
                                <h3 className="text-xl font-bold mb-2">{module.title}</h3>
                                <p className="text-gray-400 text-sm mb-6 line-clamp-3">{module.description}</p>

                                <button
                                    onClick={() => startModule(module)}
                                    className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 py-3 rounded-lg font-bold transition-all"
                                >
                                    <Play className="w-4 h-4 fill-current" />
                                    <span>Start Module</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
