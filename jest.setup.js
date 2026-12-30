import '@testing-library/jest-native/extend-expect';

jest.mock(
  '@react-native-async-storage/async-storage',
  () => require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  },
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));
//all gloabl jest mocks and configs go here

import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';
import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';

export const mockedItems = [
    {name: "Cookie", price: 1.00, is_deleted: false},
    {name: "Brownie", price: 2.00, is_deleted: false},
    {name: "Candy Cookie", price: 3.00, is_deleted: false},
];

export const mockedOrders = [
  {
    id: 1,
    status: "pending",
    created_at: "2025-01-01T12:00:00Z",
    pickup_at: "2025-01-01T13:00:00Z",
    users_view: { email: "test1@example.com" },
    order_items: [
      { quantity: 2, menu_items: { name: "Cookie"} },
      { quantity: 3, menu_items: { name: "Brownie"} }
    ]
  },
  {
    id: 2,
    status: "cancelled",
    created_at: "2025-01-01T12:00:00Z",
    pickup_at: "2025-01-01T13:00:00Z",
    users_view: { email: "test2@example.com" },
    order_items: [
      { quantity: 1, menu_items: { name: "Cookie"} },
      { quantity: 1, menu_items: { name: "Candy Cookie"} }
    ]
  },
];

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

jest.mock('expo-router', () => ({
  router: {
    replace: jest.fn(),
    back: jest.fn(),
  },
  Stack: {
    Screen: jest.fn(() => null)
  },
  useLocalSearchParams: jest.fn()
}));

// CUSTOM SUPABASE MOCKING
// dont forget to (maybe) export mocks at the end of this section

const mockMaybeSingle = jest.fn();
const mockRange = jest.fn();
const mockEq = jest.fn(() => ({
  range: mockRange,
  select: mockUpdateSelect,
  maybeSingle: mockMaybeSingle
}));

const mockOrder = jest.fn(() => 
  //overwrite the returned data in a test file if necessary 
Promise.resolve({ data: [], error: null }) 
);
const mockSelect = jest.fn(() => ({
  eq: mockEq,
  order: mockOrder,
  range: mockRange
}));

const mockUpdateSelect = jest.fn();
const mockUpdate = jest.fn(() => ({
  eq: jest.fn(() => ({
    select: mockUpdateSelect
  }))
}));
const mockInsert = jest.fn();
const mockDelete = jest.fn();
const mockUpload = jest.fn();

// EXPORT MOCKS DEFINED ABOVE
global.supabaseMocks = {
  mockRange,
  mockEq,
  mockSelect,
  mockInsert,
  mockUpdate,
  mockDelete,
  mockUpload,
  mockOrder,
  mockUpdateSelect,
  mockMaybeSingle
};

// simple mocks for the library
jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      update: mockUpdate,
      insert: mockInsert,
      delete: mockDelete,
      select: mockSelect,
      upload: mockUpload,
    })),
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      getSession: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      updateUser: jest.fn(),
      setSession: jest.fn(),
      exchangeCodeForSession: jest.fn(),
      onAuthStateChange: jest.fn(() => ({
        data: {
          subscription: {
            unsubscribe: jest.fn(),
          },
        },
      }))
    },
    channel: jest.fn(() => ({
      on: jest.fn(() => ({
        subscribe: jest.fn()
      })),
    })),
    removeChannel: jest.fn(),
  },
  getSessionSafe: jest.fn(() => ({
    then: jest.fn()
  }))
}));

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

jest.mock('@/lib/image-upload', () => ({
  pickImage: jest.fn().mockResolvedValue({
    uri: "file://mock-image.jpg"
  }),
  uploadImage: jest.fn().mockResolvedValue(true),
  getPublicURL: jest.fn(() => "https://example.com/image.png")
}));

jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);

jest.mock("@/src/context/adminContext", () => {
  const actual = jest.requireActual("@/src/context/adminContext");

  return {
    ...actual,
    useAdminContext: () => ({
      items: mockedItems,
      setItems: jest.fn()
    })
  }
});

jest.mock('react-native-reanimated', () =>
  require('react-native-reanimated/mock')
);
