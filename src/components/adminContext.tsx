import { supabase } from '@/lib/supabase';
import { createContext, useContext, useEffect, useState } from 'react';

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

  async function loadItems() {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*');

    if (!error) {
      setItems(data);
    }
  }

  useEffect(() => {
    loadItems();

    const channel = supabase
      .channel('menu_item_updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        (payload) => {
          const newItem = payload.new as MenuItem;
          const oldItem = payload.old as MenuItem;

          if (payload.eventType === 'INSERT') {
            setItems(prev => (prev ? [...prev, newItem] : [newItem]));
          }

          if (payload.eventType === 'UPDATE') {
            setItems(prev =>
              prev
                ? prev.map(item =>
                    item.id === newItem.id ? newItem : item
                  )
                : prev
            );
          }

          if (payload.eventType === 'DELETE') {
            setItems(prev =>
              prev
                ? prev.filter(item => item.id !== oldItem.id)
                : prev
            );
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <AdminContext.Provider value={{ items, setItems }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdminContext = () => useContext(AdminContext);