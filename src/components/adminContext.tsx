import { createContext, useContext, useState } from 'react';

const AdminContext = createContext<any>(null);

export type MenuItem = { 
  id: number, 
  name: string, 
  description: string, 
  price: string,
  is_active: boolean,
  created_at: string,
  updated_at: string,
  item_image_url: string,
  nutrition_label_url: string
};

export default function AdminProvider({ children }: any) {
  const [items, setItems] = useState<MenuItem[] | null>(null);

  return (
    <AdminContext.Provider value={{ items, setItems }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdminContext = () => useContext(AdminContext);