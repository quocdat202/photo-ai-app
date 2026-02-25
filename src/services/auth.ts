import { supabase } from "./supabase";
import { useAuthStore } from "../stores/useAuthStore";
import { GOOGLE_IOS_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from "../constants/config";

// Lazy-load native modules to avoid crash in Expo Go
let GoogleSignin: any = null;
let AppleAuthentication: any = null;

function getGoogleSignin() {
  if (!GoogleSignin) {
    try {
      GoogleSignin = require("@react-native-google-signin/google-signin").GoogleSignin;
      GoogleSignin.configure({
        iosClientId: GOOGLE_IOS_CLIENT_ID,
        webClientId: GOOGLE_WEB_CLIENT_ID,
      });
    } catch {
      throw new Error("Google Sign In is not available. Use a development build (npx expo run:ios).");
    }
  }
  return GoogleSignin;
}

function getAppleAuth() {
  if (!AppleAuthentication) {
    try {
      AppleAuthentication = require("expo-apple-authentication");
    } catch {
      throw new Error("Apple Authentication is not available.");
    }
  }
  return AppleAuthentication;
}

// ─── Apple Sign In ───
export async function signInWithApple() {
  const apple = getAppleAuth();
  const credential = await apple.signInAsync({
    requestedScopes: [
      apple.AppleAuthenticationScope.FULL_NAME,
      apple.AppleAuthenticationScope.EMAIL,
    ],
  });

  if (!credential.identityToken) {
    throw new Error("No identity token from Apple");
  }

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "apple",
    token: credential.identityToken,
  });

  if (error) throw error;

  // Apple only returns name on first sign-in, save it
  if (credential.fullName?.givenName) {
    const displayName = [
      credential.fullName.givenName,
      credential.fullName.familyName,
    ]
      .filter(Boolean)
      .join(" ");

    await supabase
      .from("profiles")
      .update({ display_name: displayName })
      .eq("id", data.user.id);
  }

  return data;
}

// ─── Google Sign In ───
export async function signInWithGoogle() {
  const google = getGoogleSignin();
  await google.hasPlayServices();
  const signInResult = await google.signIn();

  const idToken = signInResult?.data?.idToken;
  if (!idToken) {
    throw new Error("No ID token from Google");
  }

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: idToken,
  });

  if (error) throw error;
  return data;
}

// ─── Email / Password ───
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function signUpWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

// ─── Sign Out ───
export async function signOut() {
  await supabase.auth.signOut();
  useAuthStore.getState().setUser(null);
}

// ─── Auth State Listener (call once in App.tsx) ───
export function initAuthListener() {
  supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      useAuthStore.getState().setUser({
        id: session.user.id,
        email: session.user.email!,
        avatar_url: session.user.user_metadata?.avatar_url,
      });
    } else {
      useAuthStore.getState().setUser(null);
    }
    useAuthStore.getState().setLoading(false);
  });
}
