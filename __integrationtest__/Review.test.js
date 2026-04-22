process.env.EXPO_PUBLIC_SUPABASE_URL = "https://pmudegkggenmknjtmwqu.supabase.co";
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtdWRlZ2tnZ2VubWtuanRtd3F1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxMzgyODIsImV4cCI6MjA4NTcxNDI4Mn0.NXG6AFSPdnpdSKdPX2LrG__pEUocZpUVwc8AM-Fsk7Q";

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const { supabase } = require('../lib/supabase');

describe('Review submitted (integration)', ()=>{
    const review = {
        item_type: "Fresh Cookies",
        item_name: "Chocolate chip cookie",
        rating: 5,
        comments: "Great cookies!"
    };
    let insertedId = null;

    test('Reviews can be submitted from the review page', async ()=>{
        const {data, error} = await supabase
        .from('reviews')
        .insert([review])
        .select();
    });
    
    afterAll(async ()=>{
        if (insertedId){
            await supabase
            .from('reviews')
            .delete
            .eq('id', insertedId);
        }
    });
});



