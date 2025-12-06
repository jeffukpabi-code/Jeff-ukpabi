import React, { useState, useEffect } from 'react';
import { ClassLevel, ACADEMIC_RANKS, UserState, View } from './types';
import StudyView from './StudyView';
import CodingView from './CodingView';
import ToolsView from './ToolsView';
import { Book, Code, Wrench, User, Star, Heart, Zap, Bell, Clock } from 'lucide-react';

// Reusable Duo-style Button
export const DuoButton = ({ onClick, variant = 'primary', className = '', children, disabled = false }: any) => {
  const base = "font-extrabold uppercase tracking-wide py-3 px-6 rounded-2xl border-b-4 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center";
  
  const variants: any = {
    primary: "bg-brand-green text-white border-brand-green_dark hover:bg-green-500",
    secondary: "bg-brand-blue text-white border-brand-blue_dark hover:bg-blue-400",
    danger: "bg-brand-red text-white border-brand-red_dark hover:bg-red-500",
    outline: "bg-white text-gray-500 border-gray-200 hover:bg-gray-50",
    disabled: "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed active:border-b-4 active:translate-y-0"
  };

  return (
    <button 
      onClick={!disabled ? onClick : undefined} 
      className={`${base} ${variants[disabled ? 'disabled' : variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export default function App() {
  const [view, setView] = useState<View>('learn');
  
  const [userState, setUserState] = useState<UserState>(() => {
    const saved = localStorage.getItem('praiseElUser_v2');
    const parsed = saved ? JSON.parse(saved) : {};
    return {
      xp: 0,
      streak: 1,
      rankIndex: 0,
      hearts: 5,
      completedTopics: [],
      reminderTime: '',
      ...parsed
    };
  });

  useEffect(() => {
    localStorage.setItem('praiseElUser_v2', JSON.stringify(userState));
  }, [userState]);

  // Notification Timer Logic
  useEffect(() => {
    const checkReminder = () => {
      if (!userState.reminderTime) return;
      
      const now = new Date();
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const currentTime = `${currentHours}:${currentMinutes}`;
      
      // Trigger only if seconds are 00 (approx) to avoid spamming in that minute
      if (currentTime === userState.reminderTime && now.getSeconds() === 0) {
        if (Notification.permission === "granted") {
          new Notification("Praise El Study App", {
            body: "It's time for your daily class! Keep your streak alive! 🦉",
            icon: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png" // Generic study icon
          });
        }
      }
    };

    const interval = setInterval(checkReminder, 1000);
    return () => clearInterval(interval);
  }, [userState.reminderTime]);

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      alert("This browser does not support desktop notifications");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      new Notification("Notifications Enabled", { body: "We will remind you to study!" });
    }
  };

  const updateXP = (amount: number) => {
    setUserState(prev => ({
      ...prev,
      xp: Math.max(0, prev.xp + amount)
    }));
  };

  const loseHeart = () => {
    setUserState(prev => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1)
    }));
  };

  const NavItem = ({ v, icon: Icon, label }: { v: View, icon: any, label: string }) => (
    <button
      onClick={() => setView(v)}
      className={`flex md:flex-row flex-col items-center md:space-x-4 md:p-3 p-2 rounded-xl transition-all ${
        view === v 
          ? 'bg-blue-50 text-brand-blue border-2 border-brand-blue_dark' 
          : 'text-gray-400 hover:bg-gray-100 border-2 border-transparent'
      }`}
    >
      <Icon size={28} strokeWidth={2.5} />
      <span className="text-xs md:text-sm font-bold uppercase tracking-wider md:block hidden">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans">
      {/* Sidebar (Desktop) / Bottom Bar (Mobile) */}
      <nav className="order-2 md:order-1 w-full md:w-64 bg-white border-t md:border-t-0 md:border-r-2 border-gray-200 md:p-4 px-2 py-3 flex md:flex-col justify-around md:justify-start md:space-y-4 z-50 fixed bottom-0 md:relative h-20 md:h-screen">
        <div className="hidden md:block mb-6 px-4">
          <h1 className="text-2xl font-extrabold text-brand-green tracking-tighter">Praise El</h1>
        </div>
        
        <NavItem v="learn" icon={Book} label="Learn" />
        <NavItem v="coding" icon={Code} label="Code" />
        <NavItem v="tools" icon={Wrench} label="Tools" />
        <NavItem v="profile" icon={User} label="Profile" />
      </nav>

      {/* Main Content */}
      <main className="order-1 md:order-2 flex-1 flex flex-col h-[calc(100vh-80px)] md:h-screen overflow-hidden bg-white">
        {/* Top Bar */}
        {view !== 'profile' && (
          <header className="h-16 border-b-2 border-gray-100 flex items-center justify-between px-6 max-w-4xl mx-auto w-full bg-white/90 backdrop-blur z-40 sticky top-0">
            <div className="flex items-center space-x-2" title="Class Level">
              <span className="w-8 h-6 rounded-md bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">NG</span>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-brand-yellow font-bold">
                <Zap fill="currentColor" size={20} />
                <span>{userState.streak}</span>
              </div>
              <div className="flex items-center space-x-2 text-brand-blue font-bold">
                <Star fill="currentColor" size={20} />
                <span>{userState.xp}</span>
              </div>
              <div className="flex items-center space-x-2 text-brand-red font-bold">
                <Heart fill="currentColor" size={20} />
                <span>{userState.hearts}</span>
              </div>
            </div>
          </header>
        )}

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto h-full">
            {view === 'learn' && <StudyView userState={userState} updateXP={updateXP} loseHeart={loseHeart} />}
            {view === 'coding' && <CodingView />}
            {view === 'tools' && <ToolsView />}
            {view === 'profile' && (
              <div className="p-8 pb-32">
                <div className="flex items-center space-x-6 mb-10">
                  <div className={`w-24 h-24 rounded-full ${ACADEMIC_RANKS[userState.rankIndex].bg} flex items-center justify-center text-4xl font-bold ${ACADEMIC_RANKS[userState.rankIndex].color} border-4 border-white shadow-lg`}>
                    {ACADEMIC_RANKS[userState.rankIndex].name[0]}
                  </div>
                  <div>
                    <h2 className="text-3xl font-extrabold text-gray-800">Student</h2>
                    <p className={`font-bold ${ACADEMIC_RANKS[userState.rankIndex].color}`}>
                      {ACADEMIC_RANKS[userState.rankIndex].name} League
                    </p>
                  </div>
                </div>

                <h3 className="text-xl font-bold mb-4 text-gray-700">Statistics</h3>
                <div className="grid grid-cols-2 gap-4 mb-10">
                  <div className="border-2 border-gray-200 rounded-2xl p-4 flex items-center space-x-3">
                    <Zap className="text-brand-yellow" />
                    <div>
                      <div className="font-bold text-lg">{userState.streak}</div>
                      <div className="text-gray-400 text-xs uppercase font-bold">Day Streak</div>
                    </div>
                  </div>
                  <div className="border-2 border-gray-200 rounded-2xl p-4 flex items-center space-x-3">
                    <Star className="text-brand-blue" />
                    <div>
                      <div className="font-bold text-lg">{userState.xp}</div>
                      <div className="text-gray-400 text-xs uppercase font-bold">Total XP</div>
                    </div>
                  </div>
                </div>

                <h3 className="text-xl font-bold mb-4 text-gray-700">Settings</h3>
                <div className="border-2 border-gray-200 rounded-2xl p-6">
                   <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                           <Bell className="text-brand-blue" size={24} />
                           <span className="font-extrabold text-lg text-gray-700">Daily Class Reminder</span>
                        </div>
                        <p className="text-gray-400 font-bold text-sm">Don't lose your streak! Set a time to study.</p>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                         <div className="relative">
                            <Clock className="absolute left-3 top-3 text-gray-400" size={18} />
                            <input 
                              type="time" 
                              value={userState.reminderTime || ''}
                              onChange={(e) => {
                                setUserState(prev => ({...prev, reminderTime: e.target.value}));
                                requestNotificationPermission();
                              }}
                              className="pl-10 pr-4 py-3 bg-gray-100 rounded-xl font-bold text-gray-700 outline-none border-b-4 border-gray-200 focus:border-brand-blue appearance-none"
                            />
                         </div>
                      </div>
                   </div>
                   {userState.reminderTime && (
                     <div className="mt-4 pt-4 border-t-2 border-gray-100 text-center">
                       <span className="text-brand-green font-bold text-sm">✓ Reminder active for {userState.reminderTime} daily</span>
                     </div>
                   )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}