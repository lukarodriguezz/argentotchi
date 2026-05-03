import { loadState, saveState, clearState } from '../persistence';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_STATS, Stats } from '../../constants/gameConfig';

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('Persistence Utility with Integrity', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return initial stats when no state is saved', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    const result = await loadState();
    expect(result.stats).toEqual(INITIAL_STATS);
    expect(result.isFirstRun).toBe(true);
  });

  it('should save state correctly with a signature', async () => {
    const stats: Stats = { hunger: 100, hygiene: 100, fun: 100, sleep: 100 };
    await saveState(stats, 100, {}, 0, 'baby', 'normal', 1, 1.0);
    
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@argentochi:state',
      expect.stringContaining('"signature":"fake-hash"')
    );
  });

  it('should apply decay correctly when integrity is valid', async () => {
    const savedAt = Date.now() - 60000;
    const stats: Stats = { hunger: 100, hygiene: 100, fun: 100, sleep: 100 };
    
    // El mock de generateSignature devolverá 'fake-hash'
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
      JSON.stringify({ 
        stats, pesos: 100, inventory: {}, age: 0, stage: 'baby', 
        evolutionPath: 'normal', generation: 1, priceMultiplier: 1.0, 
        savedAt, signature: 'fake-hash' 
      })
    );

    const result = await loadState();
    expect(result.stats.hunger).toBeCloseTo(47.5);
    expect(result.isTampered).toBeFalsy();
  });

  it('should detect tampering when signature mismatch', async () => {
    const stats: Stats = { hunger: 100, hygiene: 100, fun: 100, sleep: 100 };
    
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
      JSON.stringify({ 
        stats, pesos: 999999, // Alterado!
        inventory: {}, age: 0, stage: 'baby', 
        evolutionPath: 'normal', generation: 1, priceMultiplier: 1.0, 
        savedAt: Date.now(), signature: 'wrong-hash' 
      })
    );

    const result = await loadState();
    expect(result.isTampered).toBe(true);
    expect(result.pesos).toBe(100); // Reseteado al valor por defecto
  });
});
