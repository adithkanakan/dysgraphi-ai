
import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import LearningMode from './components/LearningMode';
import FreeWritingMode from './components/FreeWritingMode';
import HandwritingMode from './components/HandwritingMode';
import SpeechInputMode from './components/SpeechInputMode';
import TextToSpeechMode from './components/TextToSpeechMode';
import TypingMode from './components/TypingMode';
import LearningGamesMode from './components/LearningGamesMode';
import Settings from './components/Settings';

import { DashboardIcon } from './components/icons/DashboardIcon';
import { BrainIcon } from './components/icons/BrainIcon';
import { FeatherIcon } from './components/icons/FeatherIcon';
import { PencilIcon } from './components/icons/PencilIcon';
import { MicIcon } from './components/icons/MicIcon';
import { SpeakerIcon } from './components/icons/SpeakerIcon';
import { KeyboardIcon } from './components/icons/KeyboardIcon';
import { GameControllerIcon } from './components/icons/GameControllerIcon';
import { SettingsIcon } from './components/icons/SettingsIcon';
import { FreeWritingIcon } from './components/icons/FreeWritingIcon';

type Mode = 'dashboard' | 'learning' | 'free-writing' | 'handwriting' | 'speech' | 'text-to-speech' | 'typing' | 'games' | 'settings';

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<Mode>('dashboard');

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { id: 'learning', label: 'Learning Exercises', icon: <BrainIcon /> },
    { id: 'free-writing', label: 'Free Writing', icon: <FreeWritingIcon /> },
    { id: 'handwriting', label: 'Handwriting', icon: <PencilIcon /> },
    { id: 'speech', label: 'Speech to Text', icon: <MicIcon /> },
    { id: 'text-to-speech', label: 'Text to Speech', icon: <SpeakerIcon /> },
    { id: 'typing', label: 'Typing Assistant', icon: <KeyboardIcon /> },
    { id: 'games', label: 'Learning Games', icon: <GameControllerIcon /> },
  ];

  const settingsItem = { id: 'settings', label: 'Settings', icon: <SettingsIcon /> };

  const renderContent = () => {
    switch (activeMode) {
      case 'dashboard':
        return <Dashboard />;
      case 'learning':
        return <LearningMode />;
      case 'free-writing':
        return <FreeWritingMode />;
      case 'handwriting':
        return <HandwritingMode />;
      case 'speech':
        return <SpeechInputMode />;
      case 'text-to-speech':
        return <TextToSpeechMode />;
      case 'typing':
        return <TypingMode />;
      case 'games':
        return <LearningGamesMode />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900 font-sans text-slate-800 dark:text-slate-200">
      <nav className="w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 p-4 flex flex-col">
        <div className="flex items-center space-x-2 mb-8">
            <div className="p-2 bg-teal-500 rounded-lg">
                <FeatherIcon className="text-white h-6 w-6"/>
            </div>
            <h1 className="text-xl font-bold text-slate-700 dark:text-slate-200">Dysgraphi.AI</h1>
        </div>
        <ul className="flex-grow">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setActiveMode(item.id as Mode)}
                className={`w-full text-left flex items-center space-x-3 p-3 my-1 rounded-lg transition-all duration-200 ${
                  activeMode === item.id
                    ? 'bg-teal-500 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span className="w-6 h-6">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <ul>
            <li>
                <button
                    onClick={() => setActiveMode(settingsItem.id as Mode)}
                    className={`w-full text-left flex items-center space-x-3 p-3 my-1 rounded-lg transition-all duration-200 ${
                    activeMode === settingsItem.id
                        ? 'bg-teal-500 text-white shadow-md'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                >
                    <span className="w-6 h-6">{settingsItem.icon}</span>
                    <span className="font-medium">{settingsItem.label}</span>
                </button>
            </li>
        </ul>
      </nav>
      <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
