import { renderHook, act } from '@testing-library/react-native';
import { useGameState } from '../useGameState';
import { INITIAL_STATS } from '../../constants/gameConfig';

describe('useGameState Hook', () => {
  it('should initialize with default values', () => {
    const { result } = renderHook(() => useGameState());
    
    expect(result.current.stats).toEqual(INITIAL_STATS);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.isDead).toBe(false);
  });

  it('should update stats correctly', () => {
    const { result } = renderHook(() => useGameState());
    
    act(() => {
      result.current.setStats({ hunger: 50, hygiene: 50, fun: 50, sleep: 50 });
    });
    
    expect(result.current.stats.hunger).toBe(50);
  });

  it('should calculate characterState correctly', () => {
    const { result } = renderHook(() => useGameState());
    
    act(() => {
      result.current.setStats({ hunger: 10, hygiene: 80, fun: 80, sleep: 80 });
      result.current.setIsLoading(false);
    });
    
    expect(result.current.characterState).toBe('hungry');
  });

  it('should calculate overallMood correctly', () => {
    const { result } = renderHook(() => useGameState());
    
    act(() => {
      result.current.setStats({ hunger: 100, hygiene: 100, fun: 100, sleep: 100 });
    });
    
    expect(result.current.overallMood).toBe(100);
    
    act(() => {
      result.current.setStats({ hunger: 0, hygiene: 0, fun: 0, sleep: 0 });
    });
    
    expect(result.current.overallMood).toBe(0);
  });
});
