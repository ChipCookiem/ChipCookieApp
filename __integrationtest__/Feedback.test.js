
process.env.EXPO_PUBLIC_SUPABASE_URL = "https://pmudegkggenmknjtmwqu.supabase.co";
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtdWRlZ2tnZ2VubWtuanRtd3F1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxMzgyODIsImV4cCI6MjA4NTcxNDI4Mn0.NXG6AFSPdnpdSKdPX2LrG__pEUocZpUVwc8AM-Fsk7Q";

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const { supabase } = require('../lib/supabase');

describe('Feedback Submission (Integration)', ()=>{
    const testMessage = " am a user of this app and it is great";
    let insertedId = null;


test('A feedback message is sent from the user side to admin side.', async ()=>{
    const { data, error } = await supabase
    .from('feedback')
    .insert([
        {content: testMessage}
    ])

    .select();
     });

    afterAll(async()=>{
        if (insertedId){
            await supabase
            .from('feedback')
            .delete()
            .eq('id', insertedId);

        }
       

    });
});
