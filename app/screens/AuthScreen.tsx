// app/screens/AuthScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { supabase } from '../../src/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  // Expo AuthSession hook
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });

  const handleSignUp = async () => {
    const { error } = await supabase.auth.signUp({ email, password });
    setMessage(error ? error.message : 'Check your email for confirmation!');
  };

  const handleSignIn = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setMessage(error ? error.message : 'Signed in!');
  };

  const handleGoogleSignIn = async () => {
    if (Platform.OS === 'web') {
      // Web flow: direct Supabase OAuth redirect
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin, // where Google sends user back
        },
      });
      if (error) {
        Alert.alert('Google sign-in error', error.message);
      }
    } else {
      // Native flow: use Expo AuthSession
      await promptAsync();
    }
  };

  // Listen for response on native
  useEffect(() => {
    const handleResponse = async () => {
      if (response?.type === 'success') {
        const { authentication } = response;
        if (authentication?.accessToken) {
          const { error } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: authentication.accessToken,
          });
          if (error) {
            Alert.alert('Google sign-in error', error.message);
          } else {
            setMessage('Signed in with Google!');
          }
        }
      }
    };
    handleResponse();
  }, [response]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Attendance Tracker</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <View style={{ marginBottom: 8 }}>
        <Button title="Sign Up" onPress={handleSignUp} />
      </View>
      <View style={{ marginBottom: 8 }}>
        <Button title="Sign In" onPress={handleSignIn} />
      </View>

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.orText}>OR</Text>
        <View style={styles.line} />
      </View>

      <Button
        title="Sign in with Google"
        color="#DB4437"
        onPress={handleGoogleSignIn}
        disabled={Platform.OS !== 'web' && !request}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 22, marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, padding: 10, marginBottom: 10, borderRadius: 5 },
  message: { marginTop: 10, textAlign: 'center', color: 'blue' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: '#ccc' },
  orText: { marginHorizontal: 10, color: '#888' },
});
