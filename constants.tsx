
import React from 'react';
import { Choice, Theme, ThemeAsset } from './types';

export const THEME_ASSETS: Record<Theme, ThemeAsset> = {
  [Theme.EMOJI]: {
    [Choice.ROCK]: '🪨',
    [Choice.PAPER]: '📜',
    [Choice.SCISSORS]: '✂️',
  },
  [Theme.CARTOON]: {
    [Choice.ROCK]: '✊',
    [Choice.PAPER]: '✋',
    [Choice.SCISSORS]: '✌️',
  },
  [Theme.CLASSIC]: {
    [Choice.ROCK]: '🗿',
    [Choice.PAPER]: '📄',
    [Choice.SCISSORS]: '✂️',
  },
};

export const WINNING_SCORE = 5;

export const GET_RESULT = (p: Choice, c: Choice): 'WIN' | 'LOSE' | 'DRAW' => {
  if (p === c) return 'DRAW';
  if (
    (p === Choice.ROCK && c === Choice.SCISSORS) ||
    (p === Choice.PAPER && c === Choice.ROCK) ||
    (p === Choice.SCISSORS && c === Choice.PAPER)
  ) {
    return 'WIN';
  }
  return 'LOSE';
};
