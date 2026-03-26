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
  nutrition_label_url: string,
  is_deleted: boolean
};

//updates the is_deleted field of the item to true
//the logic to remove images in this funciton has been commented out as this behavior is not longer needed.
//it is kept in case the functionality needs to be restored
const handleDelete = async (id: number, itemImageUrl: string, nutritionLabelUrl: string) => {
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

  // await supabase.storage
  //   .from("images")
  //   .remove([itemImagePath, nutritionLabelPath]);
}

//show delete item alert
export function deleteItem(id: number, name: string, itemImageUrl: string, nutritionLabelUrl: string) {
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

export default function AdminProvider({ children }: any) {
  const [items, setItems] = useState<MenuItem[] | null>(null);

  //load items in batches of BATCH_SIZE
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

    //create subscription to table to allow realtime changes 
    const channel = supabase
      .channel('menu_item_updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        (payload) => {
          const newItem = payload.new as MenuItem;
          const oldItem = payload.old as MenuItem;

          //handle INSERT events by appending the incoming item to the list 
          if (payload.eventType === 'INSERT') {
            setItems(prev => (prev ? [...prev, newItem] : [newItem]));
          }

          //handle UPDATE events by replacing the item whose ID matches the incoming item 
          if (payload.eventType === 'UPDATE') {
            setItems(prev =>
              prev
                ? prev.map(item =>
                    item.id === newItem.id ? newItem : item
                  ).filter(item => item.is_deleted === false)
                : prev
            );
          }

          //handle DELETE events by filtering items to exclude the item whose ID matches the deleted item's ID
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