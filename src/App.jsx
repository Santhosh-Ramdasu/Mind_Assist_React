import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Home, 
  Heart, 
  Phone, 
  Menu, 
  X, 
  Send, 
  User, 
  Settings, 
  LogOut,
  Activity,
  BookOpen,
  Smile,
  Frown,
  Meh,
  Sun,
  CloudRain
} from 'lucide-react';

/**
 * MIND ASSIST APP
 * * Based on Batch Number 17 Project Requirements.
 * Features:
 * 1. Anonymous Login
 * 2. Mood Tracking (Visual)
 * 3. AI Chatbot (Gemini Integration ready)
 * 4. Wellness Hub & Breathing Exercises
 * 5. Emergency SOS (Crisis Connect)
 */

export default function MindAssistApp() {
  // --- STATE MANAGEMENT ---
  const [currentView, setCurrentView] = useState('login'); // login, home, chat, wellness, sos, settings
  const [user, setUser] = useState(null);
  const [moodLogs, setMoodLogs] = useState([]);
  const [chatHistory, setChatHistory] = useState([
    { role: 'ai', text: "Hello! I'm MindAssist, your virtual supportive companion. I'm here to listen without judgment. How are you feeling today?" }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState(''); // For Gemini API
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Auto-scroll to bottom of chat
  const chatEndRef = useRef(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // --- MOCK DATA FROM PPT ---
  const wellnessResources = [
    {
      title: "Breathing Exercises",
      icon: <Activity className="w-6 h-6 text-blue-500" />,
      content: "Try the 4-7-8 technique: Inhale for 4 seconds, hold for 7 seconds, exhale for 8 seconds. Repeat 4 times to reduce anxiety instantly."
    },
    {
      title: "Mindfulness Guides",
      icon: <Sun className="w-6 h-6 text-orange-500" />,
      content: "Focus on the present moment. Notice 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste."
    },
    {
      title: "Sleep Improvement",
      icon: <CloudRain className="w-6 h-6 text-indigo-500" />,
      content: "Avoid screens 1 hour before bed. Keep your room cool and dark. Try a 'body scan' meditation to relax your muscles."
    },
    {
      title: "Positive Affirmations",
      icon: <Heart className="w-6 h-6 text-pink-500" />,
      content: "Repeat after me: 'I am capable. I am doing my best. It is okay to take a break. My worth is not defined by my grades.'"
    }
  ];

  // --- ACTIONS ---

  const handleLogin = (e) => {
    e.preventDefault();
    setUser({ name: 'Student', email: 'student@iare.ac.in' }); // Mock login
    setCurrentView('home');
  };

  const handleGuestLogin = () => {
    setUser({ name: 'Anonymous User', isGuest: true }); // Anonymity feature
    setCurrentView('home');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('login');
    setChatHistory([{ role: 'ai', text: "Hello! I'm MindAssist, your virtual supportive companion. I'm here to listen without judgment. How are you feeling today?" }]);
  };

  const logMood = (mood, label) => {
    const newLog = { mood, label, time: new Date().toLocaleTimeString(), date: new Date().toLocaleDateString() };
    setMoodLogs([newLog, ...moodLogs]);
    // Optional: Auto-navigate to chat if mood is bad
    if (['Stressed', 'Sad', 'Anxious'].includes(label)) {
        setTimeout(() => {
            if(window.confirm("I noticed you aren't feeling great. Would you like to chat about it?")) {
                setCurrentView('chat');
            }
        }, 500);
    }
  };

  // --- AI CHAT LOGIC ---
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = { role: 'user', text: inputText };
    setChatHistory(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      let aiResponseText = "";

      if (apiKey) {
        // REAL AI MODE: If user provided a key, call Gemini
        // Note: This is a direct fetch for demo purposes. 
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `You are MindAssist, a compassionate, empathetic, and non-judgmental AI student counselor. 
            The user is a student who might be stressed, anxious, or just needs to talk. 
            Your goal is to provide emotional support, active listening, and gentle coping strategies. 
            Keep responses concise (2-3 sentences max) and conversational. 
            Never give medical diagnoses. If the user seems suicidal, urge them to seek professional help immediately.
            
            User says: ${inputText}` }] }]
          })
        });
        const data = await response.json();
        aiResponseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm having trouble connecting right now, but I'm here for you.";
      } else {
        // SIMULATION MODE: Standard responses for the presentation if no API key
        await new Promise(r => setTimeout(r, 1500)); // Fake delay
        const lowerInput = inputText.toLowerCase();
        
        if (lowerInput.includes('stress') || lowerInput.includes('exam') || lowerInput.includes('study')) {
          aiResponseText = "I hear that you're under a lot of pressure. Exams can be incredibly stressful. Have you tried taking short breaks using the Pomodoro technique?";
        } else if (lowerInput.includes('sad') || lowerInput.includes('lonely') || lowerInput.includes('depressed')) {
          aiResponseText = "I'm sorry you're feeling this way. It takes courage to open up. Remember, you don't have to face these feelings alone. I'm here listening.";
        } else if (lowerInput.includes('suicide') || lowerInput.includes('kill') || lowerInput.includes('die')) {
          aiResponseText = "I'm very concerned about what you're saying. Please, your life matters. Please go to the 'Emergency' tab immediately and call the Crisis Line. You are not alone.";
        } else {
          aiResponseText = "Thank you for sharing that with me. How does that make you feel? I'm here to support you through whatever is on your mind.";
        }
      }

      setChatHistory(prev => [...prev, { role: 'ai', text: aiResponseText }]);

    } catch (error) {
      setChatHistory(prev => [...prev, { role: 'ai', text: "I'm having a little trouble connecting to my brain, but I'm still here with you. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  // --- VIEWS ---

  const LoginView = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-blue-50 px-6">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
            <Activity className="text-white w-10 h-10" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-center text-blue-900 mb-2">MindAssist</h1>
        <p className="text-center text-gray-500 mb-8">Your companion for mental wellness.</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all" placeholder="student@iare.ac.in" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all" placeholder="••••••••" />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
            Log In
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500 mb-3">Or continue anonymously</p>
          <button onClick={handleGuestLogin} className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-colors">
            Continue as Guest
          </button>
        </div>
      </div>
      <p className="mt-8 text-xs text-gray-400">IARE - Batch 17 Project</p>
    </div>
  );

  const HomeView = () => (
    <div className="space-y-6 pb-20">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-3xl text-white shadow-lg">
        <h2 className="text-2xl font-bold mb-1">Welcome Back,</h2>
        <p className="text-blue-100 mb-4">{user?.name}</p>
        <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
          <p className="text-sm font-medium">Daily Quote:</p>
          <p className="italic text-xs mt-1">"You don't have to control your thoughts. You just have to stop letting them control you."</p>
        </div>
      </div>

      {/* Mood Tracker */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">How are you feeling today?</h3>
        <div className="flex justify-between items-center px-2">
          {[
            { icon: Smile, color: 'text-green-500', label: 'Great', bg: 'bg-green-50' },
            { icon: Meh, color: 'text-yellow-500', label: 'Okay', bg: 'bg-yellow-50' },
            { icon: Frown, color: 'text-orange-500', label: 'Stressed', bg: 'bg-orange-50' },
            { icon: CloudRain, color: 'text-blue-500', label: 'Sad', bg: 'bg-blue-50' },
            { icon: Activity, color: 'text-red-500', label: 'Anxious', bg: 'bg-red-50' },
          ].map((m, idx) => (
            <button 
              key={idx} 
              onClick={() => logMood(m.icon, m.label)}
              className="flex flex-col items-center gap-2 group"
            >
              <div className={`w-12 h-12 ${m.bg} rounded-full flex items-center justify-center transition-transform transform group-hover:scale-110 shadow-sm`}>
                <m.icon className={`w-6 h-6 ${m.color}`} />
              </div>
              <span className="text-xs font-medium text-gray-500">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity / Logs */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">Mood Trends</h3>
        {moodLogs.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No moods logged yet today.</p>
        ) : (
          <div className="space-y-3">
            {moodLogs.slice(0, 3).map((log, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <span className="text-sm font-medium text-gray-700">{log.label}</span>
                </div>
                <span className="text-xs text-gray-400">{log.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Action */}
      <button onClick={() => setCurrentView('chat')} className="w-full bg-blue-50 p-4 rounded-2xl flex items-center justify-between group cursor-pointer hover:bg-blue-100 transition-colors">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-blue-900">Talk to MindAssist</h4>
            <p className="text-xs text-blue-600">I'm here to listen, 24/7.</p>
          </div>
        </div>
        <Activity className="w-5 h-5 text-blue-300 group-hover:text-blue-600" />
      </button>
    </div>
  );

  const ChatView = () => (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="bg-white p-4 border-b border-gray-100 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center relative">
            <Activity className="w-6 h-6 text-blue-600" />
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
          <div>
            <h3 className="font-bold text-gray-800">MindAssist AI</h3>
            <p className="text-xs text-green-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
              Online • Support Agent
            </p>
          </div>
        </div>
        <button onClick={() => setCurrentView('settings')} className="text-gray-400 hover:text-gray-600">
          <Settings className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {chatHistory.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
            }`}>
              <p className="text-sm leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 flex gap-2 items-center">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-75"></div>
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-150"></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef}></div>
      </div>

      <div className="bg-white p-4 border-t border-gray-100">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message here..."
            className="flex-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
          <button 
            type="submit" 
            disabled={!inputText.trim() || isLoading}
            className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );

  const WellnessView = () => (
    <div className="pb-20 space-y-6">
      <div className="bg-indigo-600 p-8 rounded-3xl text-white shadow-lg">
        <h2 className="text-2xl font-bold mb-2">Wellness Hub</h2>
        <p className="text-indigo-100">Curated resources for your peace of mind.</p>
      </div>

      <div className="space-y-4">
        {wellnessResources.map((item, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gray-50 rounded-xl">
                {item.icon}
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.content}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="bg-green-50 border border-green-100 p-6 rounded-2xl text-center">
        <h3 className="font-bold text-green-800 mb-2">Need to talk to a human?</h3>
        <p className="text-sm text-green-700 mb-4">Our campus counselors are available Mon-Fri, 9AM - 4PM.</p>
        <button className="bg-white text-green-700 px-6 py-2 rounded-full text-sm font-bold shadow-sm hover:shadow border border-green-200">
          Book Appointment
        </button>
      </div>
    </div>
  );

  const SOSView = () => (
    <div className="pb-20 space-y-6">
      <div className="bg-red-500 p-8 rounded-3xl text-white shadow-lg text-center">
        <Activity className="w-16 h-16 mx-auto mb-4 text-red-100 animate-pulse" />
        <h2 className="text-3xl font-bold mb-2">Emergency Help</h2>
        <p className="text-red-100">You are not alone. Help is available 24/7.</p>
      </div>

      <div className="space-y-4">
        <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-red-500">
          <h3 className="font-bold text-lg text-gray-800 mb-1">Suicide Prevention Lifeline</h3>
          <p className="text-gray-500 text-sm mb-4">Available 24/7 for anyone in crisis.</p>
          <a href="#" className="flex items-center justify-center gap-2 w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition-colors">
            <Phone className="w-5 h-5" />
            Call 988
          </a>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-blue-500">
          <h3 className="font-bold text-lg text-gray-800 mb-1">National Mental Health Helpline</h3>
          <p className="text-gray-500 text-sm mb-4">Confidential support and referrals.</p>
          <a href="#" className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-colors">
            <Phone className="w-5 h-5" />
            Call 1-800-662-HELP
          </a>
        </div>
        
        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
          <h4 className="font-bold text-gray-800 mb-3">Emergency Instructions</h4>
          <ul className="text-sm text-gray-600 space-y-2 list-disc pl-4">
            <li>Stay calm and take deep breaths.</li>
            <li>Reach out to a trusted friend or family member.</li>
            <li>If you are in immediate danger, call 911 immediately.</li>
          </ul>
        </div>
      </div>
    </div>
  );

  const SettingsView = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
      
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">AI Configuration</h3>
        <p className="text-sm text-gray-500 mb-3">To enable the real AI chatbot for your presentation, paste a Gemini API Key here. Otherwise, the app uses 'Simulation Mode'.</p>
        <input 
          type="password" 
          value={apiKey} 
          onChange={(e) => setApiKey(e.target.value)} 
          placeholder="Paste API Key here..."
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 text-sm mb-2"
        />
        <div className="flex gap-2">
            <span className={`text-xs px-2 py-1 rounded ${apiKey ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                Status: {apiKey ? 'AI Active' : 'Simulation Mode'}
            </span>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">Account</h3>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="font-bold text-gray-800">{user?.name}</p>
            <p className="text-sm text-gray-500">{user?.email || 'Anonymous User'}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 text-red-600 bg-red-50 py-3 rounded-xl hover:bg-red-100 transition-colors font-medium">
          <LogOut className="w-5 h-5" />
          Log Out
        </button>
      </div>
    </div>
  );

  // --- MAIN RENDER ---

  if (currentView === 'login') return <LoginView />;

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Activity className="text-blue-600 w-6 h-6" />
                <h1 className="text-xl font-bold text-blue-900 tracking-tight">MindAssist</h1>
            </div>
            {currentView !== 'chat' && (
                <button onClick={() => setCurrentView('settings')} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <Settings className="w-6 h-6 text-gray-500" />
                </button>
            )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-md mx-auto p-4 min-h-[calc(100vh-140px)]">
        {currentView === 'home' && <HomeView />}
        {currentView === 'chat' && <ChatView />}
        {currentView === 'wellness' && <WellnessView />}
        {currentView === 'sos' && <SOSView />}
        {currentView === 'settings' && <SettingsView />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
        <div className="max-w-md mx-auto flex justify-around items-center h-16 px-2">
          {[
            { id: 'home', icon: Home, label: 'Home' },
            { id: 'chat', icon: MessageSquare, label: 'Chat' },
            { id: 'wellness', icon: BookOpen, label: 'Wellness' },
            { id: 'sos', icon: Activity, label: 'Emergency', alert: true },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCurrentView(tab.id)}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                currentView === tab.id 
                  ? (tab.alert ? 'text-red-600' : 'text-blue-600') 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <tab.icon className={`w-6 h-6 ${currentView === tab.id ? 'fill-current opacity-20 stroke-[2.5px]' : ''}`} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}