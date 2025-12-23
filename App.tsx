
import React, { useState, useEffect, useCallback } from 'react';
import { Choice, GameResult, Theme, GameState } from './types';
import { THEME_ASSETS, GET_RESULT, WINNING_SCORE } from './constants';
import { getAICommentary } from './services/geminiService';
import Button from './components/Button';

const App: React.FC = () => {
  const [state, setState] = useState<GameState>({
    playerChoice: null,
    computerChoice: null,
    result: GameResult.NONE,
    playerScore: 0,
    computerScore: 0,
    isAnimating: false,
    commentary: "Ready to lose, human?",
  });

  const [theme, setTheme] = useState<Theme>(Theme.EMOJI);
  const [gameOver, setGameOver] = useState<boolean>(false);

  const resetGame = () => {
    setState({
      playerChoice: null,
      computerChoice: null,
      result: GameResult.NONE,
      playerScore: 0,
      computerScore: 0,
      isAnimating: false,
      commentary: "A fresh start. I'll still win.",
    });
    setGameOver(false);
  };

  const handleChoice = async (playerChoice: Choice) => {
    if (state.isAnimating || gameOver) return;

    setState(prev => ({ ...prev, isAnimating: true, playerChoice, computerChoice: null, result: GameResult.NONE }));

    // Small delay for "Rock, Paper, Scissors..." anticipation
    await new Promise(resolve => setTimeout(resolve, 800));

    const choices = [Choice.ROCK, Choice.PAPER, Choice.SCISSORS];
    const computerChoice = choices[Math.floor(Math.random() * choices.length)];
    const roundResult = GET_RESULT(playerChoice, computerChoice);

    const newPlayerScore = roundResult === 'WIN' ? state.playerScore + 1 : state.playerScore;
    const newComputerScore = roundResult === 'LOSE' ? state.computerScore + 1 : state.computerScore;

    setState(prev => ({
      ...prev,
      computerChoice,
      result: roundResult as GameResult,
      playerScore: newPlayerScore,
      computerScore: newComputerScore,
      isAnimating: false,
    }));

    if (newPlayerScore >= WINNING_SCORE || newComputerScore >= WINNING_SCORE) {
      setGameOver(true);
      setState(prev => ({ 
        ...prev, 
        commentary: newPlayerScore >= WINNING_SCORE ? "You... you beat me? Unacceptable!" : "As predicted, the machine reigns supreme!" 
      }));
    } else {
      // Async fetch of AI commentary
      const commentary = await getAICommentary(roundResult as GameResult, playerChoice, computerChoice);
      setState(prev => ({ ...prev, commentary }));
    }
  };

  const nextRound = () => {
    setState(prev => ({
      ...prev,
      playerChoice: null,
      computerChoice: null,
      result: GameResult.NONE
    }));
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-between p-4 md:p-8 max-w-2xl mx-auto">
      {/* Header & Stats */}
      <div className="w-full space-y-4 text-center">
        <h1 className="text-4xl md:text-5xl font-display text-indigo-900 tracking-tight">
          Battle RPS
        </h1>
        
        <div className="flex justify-between items-center bg-white p-4 rounded-3xl shadow-xl shadow-indigo-100 border border-indigo-50">
          <div className="flex flex-col items-center flex-1">
            <span className="text-xs uppercase font-bold text-indigo-400">Human</span>
            <span className="text-4xl font-display text-indigo-600">{state.playerScore}</span>
          </div>
          <div className="h-10 w-px bg-indigo-100"></div>
          <div className="px-4 text-xs font-bold text-indigo-300">VS</div>
          <div className="h-10 w-px bg-indigo-100"></div>
          <div className="flex flex-col items-center flex-1">
            <span className="text-xs uppercase font-bold text-rose-400">CPU</span>
            <span className="text-4xl font-display text-rose-600">{state.computerScore}</span>
          </div>
        </div>

        <div className="flex gap-2 justify-center">
          {(Object.keys(Theme) as Array<keyof typeof Theme>).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(Theme[t])}
              className={`px-3 py-1 text-xs rounded-full border transition-all ${
                theme === Theme[t] 
                  ? 'bg-indigo-600 text-white border-indigo-600' 
                  : 'bg-white text-indigo-400 border-indigo-100 hover:border-indigo-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Arena */}
      <div className="relative w-full aspect-square md:aspect-video flex items-center justify-center py-8">
        <div className="grid grid-cols-2 gap-8 w-full h-full items-center">
          {/* Player Display */}
          <div className="flex flex-col items-center space-y-4">
            <div className={`text-8xl md:text-9xl transition-all duration-300 ${state.isAnimating ? 'animate-shake' : ''} ${state.result === GameResult.WIN ? 'scale-110 drop-shadow-2xl' : ''}`}>
              {state.playerChoice ? THEME_ASSETS[theme][state.playerChoice] : (state.isAnimating ? THEME_ASSETS[theme][Choice.ROCK] : '👤')}
            </div>
            <span className="text-sm font-bold text-indigo-400 uppercase tracking-widest">You</span>
          </div>

          {/* Computer Display */}
          <div className="flex flex-col items-center space-y-4">
            <div className={`text-8xl md:text-9xl transition-all duration-300 ${state.isAnimating ? 'animate-shake' : ''} ${state.result === GameResult.LOSE ? 'scale-110 drop-shadow-2xl' : ''}`}>
               {state.computerChoice ? THEME_ASSETS[theme][state.computerChoice] : (state.isAnimating ? THEME_ASSETS[theme][Choice.ROCK] : '🤖')}
            </div>
            <span className="text-sm font-bold text-rose-400 uppercase tracking-widest">Bot</span>
          </div>
        </div>

        {/* Floating Result Badge */}
        {state.result !== GameResult.NONE && !state.isAnimating && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-150 z-10 animate-bounce pointer-events-none">
            <div className={`px-4 py-2 rounded-xl text-white font-display text-2xl shadow-2xl ${
              state.result === GameResult.WIN ? 'bg-green-500' :
              state.result === GameResult.LOSE ? 'bg-rose-500' :
              'bg-amber-500'
            }`}>
              {state.result}
            </div>
          </div>
        )}
      </div>

      {/* AI Commentary Bubble */}
      <div className="w-full max-w-md bg-white p-4 rounded-2xl rounded-bl-none shadow-lg border-2 border-indigo-50 relative animate-in slide-in-from-bottom duration-500">
        <div className="absolute -left-2 bottom-0 w-4 h-4 bg-white border-l-2 border-b-2 border-indigo-50 transform rotate-45"></div>
        <p className="text-indigo-800 text-sm font-semibold italic text-center">
          "{state.commentary}"
        </p>
      </div>

      {/* Controls */}
      <div className="w-full py-6">
        {gameOver ? (
          <div className="flex flex-col items-center space-y-4">
            <div className="text-3xl font-display text-indigo-900 animate-pulse">
              {state.playerScore >= WINNING_SCORE ? '👑 HUMAN VICTORY' : '💀 AI DOMINATION'}
            </div>
            <Button onClick={resetGame} variant="primary" className="w-full text-xl py-4">
              Play Again
            </Button>
          </div>
        ) : (
          <div className="flex flex-col space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <ChoiceButton 
                choice={Choice.ROCK} 
                icon={THEME_ASSETS[theme][Choice.ROCK]} 
                onClick={() => handleChoice(Choice.ROCK)}
                disabled={state.isAnimating}
              />
              <ChoiceButton 
                choice={Choice.PAPER} 
                icon={THEME_ASSETS[theme][Choice.PAPER]} 
                onClick={() => handleChoice(Choice.PAPER)}
                disabled={state.isAnimating}
              />
              <ChoiceButton 
                choice={Choice.SCISSORS} 
                icon={THEME_ASSETS[theme][Choice.SCISSORS]} 
                onClick={() => handleChoice(Choice.SCISSORS)}
                disabled={state.isAnimating}
              />
            </div>
            <Button onClick={resetGame} variant="secondary" className="text-xs py-2 opacity-60 hover:opacity-100">
              Reset Session
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

interface ChoiceButtonProps {
  choice: Choice;
  icon: string;
  onClick: () => void;
  disabled: boolean;
}

const ChoiceButton: React.FC<ChoiceButtonProps> = ({ icon, onClick, disabled, choice }) => (
  <button
    disabled={disabled}
    onClick={onClick}
    className="bg-white border-2 border-indigo-100 p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg shadow-indigo-100 transition-all hover:border-indigo-400 hover:shadow-indigo-200 active:scale-95 disabled:opacity-50 group"
  >
    <span className="text-4xl md:text-5xl mb-2 group-hover:scale-110 transition-transform">
      {icon}
    </span>
    <span className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider">
      {choice}
    </span>
  </button>
);

export default App;
