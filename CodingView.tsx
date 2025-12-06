import React, { useState } from 'react';
import { checkCode } from './ai';
import { DuoButton } from './App';
import { Play, RotateCcw } from 'lucide-react';

export default function CodingView() {
  const [language, setLanguage] = useState<'Python' | 'C++'>('Python');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const defaultCode = {
    Python: "def greet(name):\n    print(f'Hello, {name}!')\n\ngreet('Nigeria')",
    "C++": "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Hello, Nigeria!\";\n    return 0;\n}"
  };

  const handleRun = async () => {
    if (!code) return;
    setLoading(true);
    setOutput("Analyzing code...");
    try {
      const result = await checkCode(language, code);
      setOutput(result || "No feedback.");
    } catch (e) {
      setOutput("Error connecting to AI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-700">Coding Dojo</h2>
          <p className="text-gray-400 font-bold">Practice Python & C++</p>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={() => { setLanguage('Python'); setCode(defaultCode['Python']); setOutput(''); }}
            className={`px-4 py-2 rounded-xl font-bold border-b-4 transition active:border-b-0 active:translate-y-1 ${language === 'Python' ? 'bg-brand-yellow text-white border-brand-yellow_dark' : 'bg-white border-gray-200 text-gray-500'}`}
          >
            PYTHON
          </button>
          <button 
            onClick={() => { setLanguage('C++'); setCode(defaultCode['C++']); setOutput(''); }}
            className={`px-4 py-2 rounded-xl font-bold border-b-4 transition active:border-b-0 active:translate-y-1 ${language === 'C++' ? 'bg-brand-blue text-white border-brand-blue_dark' : 'bg-white border-gray-200 text-gray-500'}`}
          >
            C++
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Editor */}
        <div className="flex flex-col bg-gray-800 rounded-2xl overflow-hidden border-2 border-gray-700 shadow-3d">
          <div className="bg-gray-900 px-4 py-3 flex items-center justify-between border-b border-gray-700">
            <span className="text-gray-400 text-xs font-bold font-mono">main.{language === 'Python' ? 'py' : 'cpp'}</span>
            <button onClick={() => setCode(defaultCode[language])}>
              <RotateCcw size={16} className="text-gray-500 hover:text-white" />
            </button>
          </div>
          <textarea
            value={code || defaultCode[language]}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 bg-gray-800 text-green-400 font-mono p-4 outline-none resize-none text-sm leading-relaxed"
            spellCheck={false}
          />
        </div>

        {/* Output */}
        <div className="flex flex-col bg-white rounded-2xl overflow-hidden border-2 border-gray-200 shadow-3d">
          <div className="bg-gray-50 px-4 py-3 border-b-2 border-gray-100 flex items-center justify-between">
            <span className="text-gray-400 text-xs font-extrabold uppercase">Feedback</span>
            <DuoButton variant="primary" onClick={handleRun} disabled={loading} className="py-1 px-4 text-xs h-8">
              RUN CODE
            </DuoButton>
          </div>
          <div className="flex-1 p-4 overflow-y-auto bg-white font-mono text-sm text-gray-700 whitespace-pre-wrap">
            {output ? output : <span className="text-gray-300 italic font-bold">Waiting for input...</span>}
          </div>
        </div>
      </div>
    </div>
  );
}