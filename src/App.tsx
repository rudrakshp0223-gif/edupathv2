import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FormSteps } from './components/FormSteps';
import { Results } from './components/Results';
import { analyzeStudentData } from './lib/gemini';
import { FormData, RecommendData } from './types';
import { ArrowRight, Sparkles } from 'lucide-react';

type AppState = 'landing' | 'form' | 'loading' | 'results';

export default function App() {
  const [appState, setAppState] = useState<AppState>('landing');
  const [resultsData, setResultsData] = useState<RecommendData | null>(null);

  const handleStart = () => setAppState('form');

  const handleFormComplete = async (formData: FormData, fileContent?: string, fileMimeType?: string) => {
    setAppState('loading');
    try {
      const data = await analyzeStudentData(formData, fileContent, fileMimeType);
      setResultsData(data);
      setAppState('results');
    } catch (error) {
      console.error("Analysis failed:", error);
      alert(`Analysis failed: ${error instanceof Error ? error.message : "Network error"}\n\nNote: If deploying to Vercel, check that your branch is NOT protected by "Vercel Authentication" or try deploying to "main". Also ensure your file upload is under 4MB.`);
      setAppState('form');
    }
  };

  const handleReset = () => {
    setResultsData(null);
    setAppState('landing');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] selection:bg-black selection:text-white font-sans flex flex-col">
      <AnimatePresence mode="wait">
        {appState === 'landing' && (
          <motion.div 
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="min-h-screen flex flex-col items-center justify-center p-6 text-center max-w-4xl mx-auto w-full"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="mb-8 p-4 bg-white rounded-2xl shadow-sm border border-[#D2D2D7]/30 inline-block"
            >
              <Sparkles className="w-8 h-8 text-[#1D1D1F]" />
            </motion.div>
            <h1 className="text-6xl sm:text-8xl font-bold tracking-tighter text-[#1D1D1F] mb-6 leading-none">
              EduPath
            </h1>
            <p className="text-xl sm:text-2xl text-[#86868B] mb-12 max-w-2xl font-light">
              An effortless AI career recommendation engine. Answer 4 questions, upload your marksheet, and discover your path.
            </p>
            <button 
              onClick={handleStart}
              className="group flex items-center gap-3 bg-[#1D1D1F] text-white px-8 py-5 rounded-full text-xl font-medium transition-all hover:bg-black hover:scale-105 active:scale-95"
            >
              Find Your Path
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        )}

        {appState === 'form' && (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 w-full">
            <FormSteps onComplete={handleFormComplete} />
          </motion.div>
        )}

        {appState === 'loading' && (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col items-center justify-center p-6 text-center w-full"
          >
            <div className="w-16 h-16 border-4 border-[#D2D2D7]/50 border-t-[#1D1D1F] rounded-full animate-spin mb-8" />
            <h2 className="text-3xl font-bold tracking-tight mb-4 text-[#1D1D1F]">Analyzing Your Profile</h2>
            <p className="text-[#86868B] text-lg max-w-md">
              Our AI is synthesizing your answers and marksheet data against thousands of career trajectories...
            </p>
          </motion.div>
        )}

        {appState === 'results' && resultsData && (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 w-full flex flex-col">
            <Results data={resultsData} onReset={handleReset} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
