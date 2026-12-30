import { isSoldOutColumnMissingError, SOLD_OUT_DB_SETUP_MESSAGE } from '@/lib/soldOut';
import { supabase } from '@/lib/supabase';
import { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';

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
  nutrition_label_url: string | null,
  nutrition_data: Record<string, string | number | null> | null,
  is_deleted: boolean,
  is_sold_out?: boolean
};

function extractFilePath(url: string) {
  const parts = url.split('/');
  const bucketIndex = parts.indexOf('images');

  return parts.slice(bucketIndex + 1).join('/');
}

const handleDelete = async (id: number, itemImageUrl: string, nutritionLabelUrl: string | null) => {
  // const itemImagePath = extractFilePath(itemImageUrl);
  // const nutritionLabelPath = extractFilePath(nutritionLabelUrl);

  const response = await supabase
  .from('menu_items')
  .update({is_deleted: true})
  .eq('id', id);
  
  if (response.error) {
    console.log(response.error);
    
    Alert.alert("Error", "Menu item cannot be deleted:" + response.error);
    return;
  }

  Alert.alert("Delete successful", "Menu item was removed.");

  // await supabase.storage
  //   .from("images")
  //   .remove([itemImagePath, nutritionLabelPath]);
}

export function deleteItem(id: number, name: string, itemImageUrl: string, nutritionLabelUrl: string | null) {
  Alert.alert("Confirm", `Are you sure you'd like to delete ${name}?`, [
    {
      text: "Delete",
      style: 'destructive',
      onPress: () => handleDelete(id, itemImageUrl, nutritionLabelUrl)
    },
    {
      text: "Cancel",
      style: 'cancel',
    }
  ]);
}

export async function setSoldOutStatus(id: number, isSoldOut: boolean) {
  const { error } = await supabase
    .from('menu_items')
    .update({ is_sold_out: isSoldOut })
    .eq('id', id);

  if (error) {
    console.log(error);
    if (isSoldOutColumnMissingError(error)) {
      Alert.alert("Database setup required", SOLD_OUT_DB_SETUP_MESSAGE);
    } else {
      Alert.alert("Error", "Could not update sold-out status: " + error.message);
    }
    return false;
  }

  return true;
}

export default function AdminProvider({ children }: any) {
  const [items, setItems] = useState<MenuItem[] | null>(null);

  async function loadItems() {
    const BATCH_SIZE = 10;
    let start = 0;
    let items: MenuItem[] = [];

    while (true) {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq("is_deleted", false)
        .range(start, start + BATCH_SIZE - 1);

      if (data?.length === 0) 
        break;

      if (!error) {
        items = items.concat(data);
      }

      start += BATCH_SIZE;
    }
    setItems(items.sort((a,b) => a.name.localeCompare(b.name)));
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
                  ).filter(item => item.is_deleted === false)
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