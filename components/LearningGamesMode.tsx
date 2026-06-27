
import React, { useState } from 'react';
import Card from './common/Card';
import WordUnscrambler from './games/WordUnscrambler';
import SentenceBuilder from './games/SentenceBuilder';
import { PencilIcon } from './icons/PencilIcon';
import { FeatherIcon } from './icons/FeatherIcon';

type Game = 'none' | 'unscrambler' | 'builder';

const LearningGamesMode: React.FC = () => {
    const [activeGame, setActiveGame] = useState<Game>('none');

    const renderContent = () => {
        switch (activeGame) {
            case 'unscrambler':
                return <WordUnscrambler onBack={() => setActiveGame('none')} />;
            case 'builder':
                return <SentenceBuilder onBack={() => setActiveGame('none')} />;
            default:
                return (
                    <>
                        <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-2">Learning Games</h2>
                        <p className="text-slate-600 dark:text-slate-400 mb-6">Choose a game to practice your skills in a fun and interactive way.</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <GameCard
                                title="Word Unscrambler"
                                description="Unscramble the letters to form a word. A great way to improve your spelling!"
                                icon={<PencilIcon className="w-8 h-8 text-teal-500" />}
                                onClick={() => setActiveGame('unscrambler')}
                            />
                            <GameCard
                                title="Sentence Builder"
                                description="Arrange the jumbled words into a correct sentence to practice grammar and structure."
                                icon={<FeatherIcon className="w-8 h-8 text-indigo-500" />}
                                onClick={() => setActiveGame('builder')}
                            />
                        </div>
                    </>
                );
        }
    };

    return <div className="max-w-4xl mx-auto space-y-6">{renderContent()}</div>;
};

interface GameCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    onClick: () => void;
}

const GameCard: React.FC<GameCardProps> = ({ title, description, icon, onClick }) => (
    <button onClick={onClick} className="text-left w-full">
        <Card className="hover:border-teal-500 hover:shadow-lg transition-all duration-200 h-full">
            <div className="flex items-start space-x-4">
                <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                    {icon}
                </div>
                <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{title}</h3>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">{description}</p>
                </div>
            </div>
        </Card>
    </button>
);

export default LearningGamesMode;
