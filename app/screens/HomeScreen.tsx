import React from 'react';
import { View, Text, Button } from 'react-native';
import { supabase } from '../../src/lib/supabase';

export default function HomeScreen() {
  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Welcome! You’re signed in ✅</Text>
      <Button title="Sign Out" onPress={handleSignOut} />
    </View>
  );
}
