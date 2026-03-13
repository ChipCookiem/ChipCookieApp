import * as Notifications from 'expo-notifications'
import * as Device from 'expo-device'
import Constants from 'expo-constants'
import { supabase } from '@/lib/supabase'

export async function savePushToken(token: string) {
  const user = (await supabase.auth.getUser()).data.user

  await supabase
    .from('push_tokens')
    .upsert({
      user_id: user?.id,
      token
    })
}

export async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) {
    alert("Must use a physical device")
    return
  }

  if ((await Notifications.getPermissionsAsync()).status !== 'granted') {
    const status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') {
      console.log('Push notification permission denied');
      return;
    }
  }

  Notifications.addNotificationReceivedListener(notification => {
    console.log(notification);
  })

  Notifications.addNotificationResponseReceivedListener(response => {
    console.log(response);
  })

  const token = (
    await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId,
    })
  ).data

  return token
}