import React, { useState } from 'react';
import { ClassLevel, LessonCard, UserState } from './types';
import { generateLessonPlan, generateAudioExplanation } from './ai';
import { DuoButton } from './App';
import { Play, Check, X, Volume2, ArrowLeft, Star } from 'lucide-react';

interface StudyViewProps {
  userState: UserState;
  updateXP: (n: number) => void;
  loseHeart: () => void;
}

export default function StudyView({ userState, updateXP, loseHeart }: StudyViewProps) {
  const [inLesson, setInLesson] = useState(false);
  const [topicInput, setTopicInput] = useState('');
  const [subjectInput, setSubjectInput] = useState('');
  const [level, setLevel] = useState(ClassLevel.JSS1);
  const [loading, setLoading] = useState(false);
  const [lessonCards, setLessonCards] = useState<LessonCard[]>([]);

  // Lesson State
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [lessonComplete, setLessonComplete] = useState(false);

  // --- DASHBOARD / PATH ---
  if (!inLesson) {
    return (
      <div className="p-6 md:p-8 min-h-full flex flex-col items-center">
        {/* Unit Header */}
        <div className="w-full max-w-2xl bg-brand-green text-white p-6 rounded-2xl mb-8 flex justify-between items-center shadow-3d">
          <div>
            <h2 className="text-xl font-extrabold uppercase opacity-80 mb-1">Current Goal</h2>
            <p className="text-2xl font-bold">Mastering the Curriculum</p>
          </div>
          <BookIcon />
        </div>

        {/* The "Path" - Simple simulation */}
        <div className="flex flex-col items-center space-y-4 w-full max-w-md">
          {userState.completedTopics.map((t, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-brand-yellow border-b-4 border-brand-yellow_dark flex items-center justify-center mb-2 shadow-lg">
                <Star fill="white" className="text-white w-10 h-10" />
              </div>
              <span className="font-bold text-gray-400 text-sm mb-4">{t}</span>
            </div>
          ))}

          {/* Current Node (Add New) */}
          <div className="w-24 h-24 rounded-full bg-brand-green border-b-8 border-brand-green_dark flex items-center justify-center cursor-pointer relative animate-bounce">
             <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center">
               <Star fill="white" className="text-white w-10 h-10" />
             </div>
             <div className="absolute -top-12 bg-white text-gray-700 px-3 py-1 rounded-lg font-bold border-2 border-gray-200 text-sm shadow-sm whitespace-nowrap">
                START HERE
             </div>
          </div>
        </div>

        {/* Start Form Modal/Area */}
        <div className="w-full max-w-md mt-12 bg-white border-2 border-gray-200 rounded-2xl p-6">
          <h3 className="font-extrabold text-lg text-gray-700 mb-4 text-center">Where do you want to start?</h3>
          <div className="space-y-3">
             <select 
               value={level} onChange={(e) => setLevel(e.target.value as ClassLevel)}
               className="w-full p-3 bg-gray-100 rounded-xl font-bold text-gray-600 outline-none border-b-4 border-gray-200 focus:border-brand-blue"
             >
               {Object.values(ClassLevel).map(l => <option key={l} value={l}>{l}</option>)}
             </select>
             <input 
               placeholder="Subject (e.g. Math)" 
               value={subjectInput} onChange={e => setSubjectInput(e.target.value)}
               className="w-full p-3 bg-gray-100 rounded-xl font-bold text-gray-600 outline-none border-b-4 border-gray-200 focus:border-brand-blue"
             />
             <input 
               placeholder="Topic (e.g. Fractions)" 
               value={topicInput} onChange={e => setTopicInput(e.target.value)}
               className="w-full p-3 bg-gray-100 rounded-xl font-bold text-gray-600 outline-none border-b-4 border-gray-200 focus:border-brand-blue"
             />
             <DuoButton 
               variant="primary" 
               className="w-full mt-4" 
               onClick={async () => {
                 if(!subjectInput || !topicInput) return;
                 setLoading(true);
                 try {
                   const cards = await generateLessonPlan(subjectInput, topicInput, level);
                   setLessonCards(cards);
                   setInLesson(true);
                   setCurrentCardIndex(0);
                   setLessonComplete(false);
                 } catch(e) { alert("Error generating lesson"); }
                 setLoading(false);
               }}
             >
               {loading ? "Generating..." : "Start Lesson"}
             </DuoButton>
          </div>
        </div>
      </div>
    );
  }

  // --- COMPLETED SCREEN ---
  if (lessonComplete) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-300">
        <div className="w-32 h-32 rounded-full bg-brand-yellow flex items-center justify-center mb-6 shadow-3d">
          <Star fill="white" className="w-16 h-16 text-white" />
        </div>
        <h2 className="text-3xl font-extrabold text-brand-yellow mb-2">Lesson Complete!</h2>
        <p className="text-gray-400 font-bold text-lg mb-8">+20 XP Earned</p>
        
        <div className="flex space-x-4 w-full max-w-xs">
          <DuoButton className="w-full" onClick={() => {
            setInLesson(false);
            updateXP(20);
            setSubjectInput('');
            setTopicInput('');
          }}>
            Continue
          </DuoButton>
        </div>
      </div>
    );
  }

  // --- LESSON PLAYER ---
  const card = lessonCards[currentCardIndex];
  const progress = ((currentCardIndex) / lessonCards.length) * 100;

  const handleCheck = () => {
    if (card.type === 'quiz') {
      if (selectedOption === card.correctAnswer) {
        setStatus('correct');
        const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3'); // Fallback placeholder sound
        // In a real app we'd bundle sounds.
      } else {
        setStatus('wrong');
        loseHeart();
      }
    } else {
      // Theory card, just proceed
      handleNext();
    }
  };

  const handleNext = () => {
    if (currentCardIndex < lessonCards.length - 1) {
      setCurrentCardIndex(c => c + 1);
      setStatus('idle');
      setSelectedOption(null);
    } else {
      setLessonComplete(true);
    }
  };

  const playTTS = async (text: string) => {
    try {
        const b64 = await generateAudioExplanation(text);
        if(!b64) return;
        const audioSrc = "data:audio/mp3;base64," + b64;
        new Audio(audioSrc).play();
    } catch(e) {}
  };

  return (
    <div className="h-full flex flex-col relative">
      {/* Progress Bar */}
      <div className="h-16 px-6 flex items-center space-x-4">
        <button onClick={() => setInLesson(false)} className="text-gray-400 hover:text-gray-600">
          <X size={24} strokeWidth={3} />
        </button>
        <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-brand-green transition-all duration-500 rounded-full" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-2xl mx-auto w-full mb-32">
        <h2 className="text-2xl font-extrabold text-gray-700 mb-8 text-center w-full">
          {card.type === 'theory' ? "Read carefully" : "Select the correct answer"}
        </h2>

        {card.type === 'theory' && (
          <div className="w-full space-y-6">
             <div className="flex items-start space-x-4">
                <button onClick={() => playTTS(card.content)} className="p-3 bg-brand-blue rounded-xl text-white shadow-3d active:translate-y-1 active:shadow-none transition-all">
                  <Volume2 size={24} />
                </button>
                <div className="border-2 border-gray-200 p-6 rounded-2xl relative bg-white bubble-tail text-lg font-medium text-gray-600 leading-relaxed">
                  {card.title && <h3 className="font-bold text-gray-800 mb-2">{card.title}</h3>}
                  {card.content}
                </div>
             </div>
             {/* Mascot */}
             <div className="w-24 h-24 bg-brand-green rounded-full ml-4 border-b-4 border-brand-green_dark flex items-center justify-center">
                <span className="text-4xl">🦉</span>
             </div>
          </div>
        )}

        {card.type === 'quiz' && (
          <div className="w-full">
             <div className="text-xl font-bold text-gray-700 mb-8 flex items-start space-x-3">
               <span className="bg-gray-100 p-2 rounded-lg"><Volume2 className="text-brand-blue cursor-pointer" onClick={() => playTTS(card.content)} /></span>
               <span>{card.content}</span>
             </div>
             <div className="space-y-3">
               {card.options?.map((opt, idx) => (
                 <div 
                   key={idx}
                   onClick={() => status === 'idle' && setSelectedOption(idx)}
                   className={`p-4 rounded-2xl border-2 border-b-4 cursor-pointer font-bold transition-colors ${
                     selectedOption === idx 
                       ? 'bg-blue-100 border-brand-blue text-brand-blue' 
                       : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'
                   }`}
                 >
                   <div className="flex items-center space-x-3">
                     <div className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center text-sm ${selectedOption === idx ? 'border-brand-blue' : 'border-gray-200'}`}>
                       {String.fromCharCode(65 + idx)}
                     </div>
                     <span>{opt}</span>
                   </div>
                 </div>
               ))}
             </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className={`fixed bottom-0 left-0 right-0 p-6 md:pl-72 border-t-2 bg-white z-50 ${
        status === 'correct' ? 'bg-green-100 border-brand-green' : 
        status === 'wrong' ? 'bg-red-100 border-brand-red' : 'border-gray-200'
      }`}>
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          
          {status === 'idle' && (
            <div className="w-full flex justify-end">
              <DuoButton 
                className="w-full md:w-40" 
                variant={card.type === 'quiz' && selectedOption === null ? 'disabled' : 'primary'}
                disabled={card.type === 'quiz' && selectedOption === null}
                onClick={handleCheck}
              >
                CHECK
              </DuoButton>
            </div>
          )}

          {status === 'correct' && (
             <div className="w-full flex items-center justify-between">
               <div className="flex items-center space-x-4 text-brand-green_dark">
                 <div className="bg-white p-2 rounded-full"><Check size={32} /></div>
                 <div>
                   <h3 className="font-extrabold text-xl">Excellent!</h3>
                 </div>
               </div>
               <DuoButton variant="primary" className="bg-brand-green" onClick={handleNext}>CONTINUE</DuoButton>
             </div>
          )}

          {status === 'wrong' && (
             <div className="w-full flex items-center justify-between animate-shake">
               <div className="flex items-center space-x-4 text-brand-red_dark">
                 <div className="bg-white p-2 rounded-full"><X size={32} /></div>
                 <div>
                   <h3 className="font-extrabold text-xl">Correct Answer:</h3>
                   <p className="font-bold">{card.options?.[card.correctAnswer || 0]}</p>
                 </div>
               </div>
               <DuoButton variant="danger" onClick={handleNext}>CONTINUE</DuoButton>
             </div>
          )}

        </div>
      </div>
    </div>
  );
}

const BookIcon = () => (
  <svg viewBox="0 0 24 24" width="60" height="60" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-50 text-white">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);