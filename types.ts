
export enum Choice {
  ROCK = 'ROCK',
  PAPER = 'PAPER',
  SCISSORS = 'SCISSORS'
}

export enum GameResult {
  WIN = 'WIN',
  LOSE = 'LOSE',
  DRAW = 'DRAW',
  NONE = 'NONE'
}

export enum Theme {
  EMOJI = 'EMOJI',
  CARTOON = 'CARTOON',
  CLASSIC = 'CLASSIC'
}

export interface GameState {
  playerChoice: Choice | null;
  computerChoice: Choice | null;
  result: GameResult;
  playerScore: number;
  computerScore: number;
  isAnimating: boolean;
  commentary: string;
}

export interface ThemeAsset {
  [Choice.ROCK]: string;
  [Choice.PAPER]: string;
  [Choice.SCISSORS]: string;
}
