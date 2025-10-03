import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, ActivityIndicator, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { supabase } from './src/lib/supabase';
import { Session } from '@supabase/supabase-js';

import AuthScreen from './app/screens/AuthScreen';
import HomeScreen from './app/screens/HomeScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // inside useEffect after you setSession(...)
useEffect(() => {
  // initial session check
  supabase.auth.getSession().then(({ data: { session } }) => {
    setSession(session);
    setLoading(false);
    if (session?.user) {
      upsertProfile(session.user);
    }
  });

  // listen for auth changes
  const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session);
    if (session?.user) upsertProfile(session.user);
  });

  return () => {
    authListener.subscription.unsubscribe();
  };
}, []);

// helper function (put it near the component)
async function upsertProfile(user: any) {
  try {
    const fullName = user.user_metadata?.full_name ?? user.email ?? null;
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, full_name: fullName, role: 'employee' });
    if (error) console.log('Profile upsert error:', error.message);
  } catch (e) {
    console.log('Profile upsert exception', e);
  }
}


  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10 }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {session && session.user ? (
            <Stack.Screen name="Home" component={HomeScreen} />
          ) : (
            <Stack.Screen name="Auth" component={AuthScreen} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaView>
  );
}
