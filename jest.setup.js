import { jest } from '@jest/globals';
import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';
import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';

export const mockedItems = [
    { name: "Cookie", price: 1.0, is_deleted: false },
    { name: "Brownie", price: 2.0, is_deleted: false }
];

const mockOrder = jest.fn(() => Promise.resolve({ data: [], error: null }));
const mockUpdate = jest.fn();
const mockDelete = jest.fn().mockResolvedValue({ error: null });
const mockUpdateSelect = jest.fn().mockResolvedValue({ data: [], error: null });
const mockEq = jest.fn();
const mockUpdateUser = jest.fn().mockResolvedValue({ data: { user: {} }, error: null });

global.supabaseMocks = { mockOrder, mockUpdate, mockDelete, mockUpdateSelect, mockEq, mockUpdateUser,
};

jest.mock('expo-linking', () => ({ createURL: jest.fn(() => 'mock-url') }));
 jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);
jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));


const mockChain = {
  select: jest.fn(() => mockChain),
   eq: (col, val) => { mockEq(col, val); return mockChain; },
  order: jest.fn(() => mockChain),
  delete: jest.fn(() => { mockDelete(); return mockChain; }),
  update: jest.fn((vals) => {
    mockUpdate(vals);
    return { eq: () => ({ select: () => mockUpdateSelect }) };
  }),

  then: (resolve) => mockOrder().then(resolve),
};

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => mockChain),
    auth: {
      
      updateUser: () => mockUpdateUser(),
      getUser: jest.fn().mockResolvedValue({ data: { user: { id: '123' } }, error: null }),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } }))
    }
  },
  getSessionSafe: jest.fn(() => Promise.resolve())
}));