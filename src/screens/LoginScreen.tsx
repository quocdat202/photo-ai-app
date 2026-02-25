import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  signInWithApple,
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
} from "../services/auth";
import Button from "../components/ui/Button";
import { COLORS } from "../constants/theme";

// Lazy-load Apple Auth native component
let AppleAuthButton: any = null;
try {
  const AppleAuth = require("expo-apple-authentication");
  AppleAuthButton = AppleAuth.AppleAuthenticationButton;
  var AppleButtonType = AppleAuth.AppleAuthenticationButtonType;
  var AppleButtonStyle = AppleAuth.AppleAuthenticationButtonStyle;
} catch {
  // Not available in Expo Go — will use fallback button
}

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEmailAuth = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signUpWithEmail(email, password);
        Alert.alert("Success", "Check your email for the confirmation link.");
      } else {
        await signInWithEmail(email, password);
      }
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApple = async () => {
    setLoading(true);
    try {
      await signInWithApple();
    } catch (error: any) {
      if (error.code !== "ERR_REQUEST_CANCELED") {
        Alert.alert("Error", error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        {/* Header */}
        <Text style={styles.title}>Photo AI</Text>
        <Text style={styles.subtitle}>
          AI-powered photo editing for sellers
        </Text>

        {/* Social Login Buttons */}
        <View style={styles.socialContainer}>
          {Platform.OS === "ios" && (
            AppleAuthButton ? (
              <AppleAuthButton
                buttonType={AppleButtonType.SIGN_IN}
                buttonStyle={AppleButtonStyle.WHITE}
                cornerRadius={16}
                style={{ height: 56 }}
                onPress={handleApple}
              />
            ) : (
              <TouchableOpacity style={styles.appleButton} onPress={handleApple}>
                <Text style={styles.appleButtonText}>Sign in with Apple</Text>
              </TouchableOpacity>
            )
          )}

          <TouchableOpacity style={styles.googleButton} onPress={handleGoogle}>
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Email / Password */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor={COLORS.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor={COLORS.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <Button
          title={isSignUp ? "Create Account" : "Sign In"}
          onPress={handleEmailAuth}
          loading={loading}
        />

        {/* Toggle sign-in / sign-up */}
        <TouchableOpacity
          onPress={() => setIsSignUp(!isSignUp)}
          style={styles.toggleButton}
        >
          <Text style={styles.toggleText}>
            {isSignUp
              ? "Already have an account? Sign In"
              : "Don't have an account? Sign Up"}
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  title: {
    color: COLORS.text,
    fontSize: 36,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 40,
  },
  socialContainer: {
    gap: 12,
    marginBottom: 32,
  },
  appleButton: {
    backgroundColor: COLORS.text,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    height: 56,
  },
  appleButtonText: {
    color: COLORS.background,
    fontWeight: "600",
    fontSize: 16,
  },
  googleButton: {
    backgroundColor: COLORS.text,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  googleButtonText: {
    color: COLORS.background,
    fontWeight: "600",
    fontSize: 16,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 32,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    color: COLORS.textSecondary,
    marginHorizontal: 16,
    fontSize: 14,
  },
  inputContainer: {
    gap: 12,
    marginBottom: 24,
  },
  input: {
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
  },
  toggleButton: {
    marginTop: 16,
    alignItems: "center",
  },
  toggleText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
});
