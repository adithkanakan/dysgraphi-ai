
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Card from './common/Card';
import type { ProgressData, AllGameStats, GameStats } from '../types';
import { useTheme } from '../context/ThemeContext';
import { usePerformanceTracker } from '../hooks/usePerformanceTracker';
import { BrainIcon } from './icons/BrainIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { TrophyIcon } from './icons/TrophyIcon';
import { ClockIcon } from './icons/ClockIcon';
import { LightbulbIcon } from './icons/LightbulbIcon';
import { GameControllerIcon } from './icons/GameControllerIcon';


const initialProgressData: ProgressData = {
  weeklyProgress: [],
  focusAreas: [],
  stats: [
    { label: 'Exercises Completed', value: '0', change: '', changeType: 'increase' },
    { label: 'Avg. Score', value: 'N/A', change: '', changeType: 'increase' },
    { label: 'Time Practiced', value: '0 hrs', change: '', changeType: 'increase' },
  ],
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const GameStatsCard: React.FC<{ title: string; stats: GameStats }> = ({ title, stats }) => {
    if (stats.gamesPlayed === 0) {
        return (
            <Card className="flex flex-col items-center justify-center text-center h-full">
                <h3 className="text-lg font-semibold mb-2 text-slate-700 dark:text-slate-300">{title}</h3>
                <GameControllerIcon className="w-10 h-10 my-4 text-slate-400 dark:text-slate-500" />
                <p className="text-slate-500 dark:text-slate-400">Play the game to see your stats here!</p>
            </Card>
        );
    }
    
    return (
        <Card>
            <h3 className="text-lg font-semibold mb-4 text-slate-700 dark:text-slate-300">{title}</h3>
            <div className="space-y-4">
                <div className="flex items-center space-x-3">
                    <TrophyIcon className="w-6 h-6 text-yellow-500" />
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Average Score</p>
                        <p className="font-bold text-slate-700 dark:text-slate-200">{stats.averageScore.toFixed(1)} pts</p>
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <ClockIcon className="w-6 h-6 text-blue-500" />
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Fastest Time</p>
                        <p className="font-bold text-slate-700 dark:text-slate-200">{stats.fastestTime ? `${stats.fastestTime.toFixed(2)}s` : 'N/A'}</p>
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <LightbulbIcon className="w-6 h-6 text-green-500" />
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Total Hints Used</p>
                        <p className="font-bold text-slate-700 dark:text-slate-200">{stats.hintsUsed}</p>
                    </div>
                </div>
            </div>
        </Card>
    );
};


const Dashboard: React.FC = () => {
  const { theme } = useTheme();
  const { getStats } = usePerformanceTracker();
  const [gameStats, setGameStats] = useState<AllGameStats | null>(null);

  useEffect(() => {
    setGameStats(getStats());
  }, []);

  const axisStrokeColor = theme === 'dark' ? '#94a3b8' : '#64748b';

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200">Your Progress Dashboard</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {initialProgressData.stats.map((stat, index) => (
          <Card key={index}>
            <p className="text-slate-500 dark:text-slate-400 font-medium">{stat.label}</p>
            <div className="flex items-baseline space-x-2 mt-1">
              <p className="text-3xl font-bold text-slate-800 dark:text-slate-200">{stat.value}</p>
              {stat.change && (
                <span className={`font-semibold ${stat.changeType === 'increase' ? 'text-green-500' : 'text-red-500'}`}>
                  {stat.change}
                </span>
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4 text-slate-700 dark:text-slate-300">Weekly Goal Progress (Exercises/Day)</h3>
          {initialProgressData.weeklyProgress.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={initialProgressData.weeklyProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                <XAxis dataKey="name" stroke={axisStrokeColor} />
                <YAxis stroke={axisStrokeColor} />
                <Tooltip
                    cursor={{ fill: 'rgba(100, 116, 139, 0.1)' }}
                    contentStyle={theme === 'dark' ? { backgroundColor: '#1e293b', border: '1px solid #334155', color: '#e2e8f0' } : {}}
                />
                <Legend wrapperStyle={{ color: axisStrokeColor }} />
                <Bar dataKey="progress" fill="#14b8a6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-center text-slate-500 dark:text-slate-400">
              <BrainIcon className="w-12 h-12 mb-4 text-slate-300 dark:text-slate-600" />
              <h4 className="text-lg font-semibold text-slate-700 dark:text-slate-300">Start your journey!</h4>
              <p>Complete exercises in the other modes to see your progress here.</p>
            </div>
          )}
        </Card>
        <Card>
          <h3 className="text-lg font-semibold mb-4 text-slate-700 dark:text-slate-300">Focus Areas</h3>
          {initialProgressData.focusAreas.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={initialProgressData.focusAreas}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                >
                  {initialProgressData.focusAreas.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={theme === 'dark' ? { backgroundColor: '#1e293b', border: '1px solid #334155' } : {}}/>
              </PieChart>
            </ResponsiveContainer>
          ) : (
             <div className="flex flex-col items-center justify-center h-[300px] text-center text-slate-500 dark:text-slate-400">
              <SparklesIcon className="w-12 h-12 mb-4 text-slate-300 dark:text-slate-600" />
              <h4 className="text-lg font-semibold text-slate-700 dark:text-slate-300">Discover your strengths</h4>
              <p>As you practice, we'll identify areas where you shine and where you can improve.</p>
            </div>
          )}
        </Card>
      </div>

      <div>
        <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4">Learning Games Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {gameStats && (
                <>
                    <GameStatsCard title="Word Unscrambler" stats={gameStats.wordUnscrambler} />
                    <GameStatsCard title="Sentence Builder" stats={gameStats.sentenceBuilder} />
                </>
            )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
