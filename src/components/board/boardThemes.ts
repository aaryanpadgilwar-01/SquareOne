import { BoardTheme, BoardThemeId } from '../../types/chess';

export const BOARD_THEMES: Record<BoardThemeId, BoardTheme> = {
  'tournament-green': {
    id: 'tournament-green',
    name: 'Tournament Green',
    lightSquare: '#EEEED2',
    darkSquare: '#769656',
    highlightLastMove: 'rgba(246, 246, 105, 0.55)',
    highlightSelected: 'rgba(246, 246, 105, 0.72)',
    coordLight: '#769656',
    coordDark: '#EEEED2',
  },
  'classic-wood': {
    id: 'classic-wood',
    name: 'Classic Wood',
    lightSquare: '#F0D9B5',
    darkSquare: '#B58863',
    highlightLastMove: 'rgba(205, 210, 106, 0.58)',
    highlightSelected: 'rgba(205, 210, 106, 0.78)',
    coordLight: '#B58863',
    coordDark: '#F0D9B5',
  },
  'slate-blue': {
    id: 'slate-blue',
    name: 'Slate Blue',
    lightSquare: '#DEE3E6',
    darkSquare: '#8CA2AD',
    highlightLastMove: 'rgba(130, 198, 255, 0.50)',
    highlightSelected: 'rgba(56, 189, 248, 0.65)',
    coordLight: '#6B8291',
    coordDark: '#E8EDF0',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    lightSquare: '#CBD5E1',
    darkSquare: '#475569',
    highlightLastMove: 'rgba(167, 139, 250, 0.45)',
    highlightSelected: 'rgba(139, 92, 246, 0.62)',
    coordLight: '#475569',
    coordDark: '#E2E8F0',
  },
};

export const BOARD_THEME_LIST: BoardTheme[] = Object.values(BOARD_THEMES);
