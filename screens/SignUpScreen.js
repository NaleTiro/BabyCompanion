import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ImageBackground,
  Animated,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useAuth } from "../contexts/AuthContext";
import BabyLogo from "../components/BabyLogo";

const { width, height } = Dimensions.get("window");

export default function SignUpScreen({ navigation }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const { signUp } = useAuth();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const updateFormData = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validatePassword = (password) => {
    const minLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);

    return {
      minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      isValid: minLength && hasUpperCase && hasLowerCase && hasNumbers,
    };
  };

  const passwordValidation = validatePassword(formData.password);

  const handleSignUp = async () => {
    const { firstName, lastName, email, password, confirmPassword } = formData;

    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      Alert.alert(
        "Missing Information",
        "Please fill in all fields to continue"
      );
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }

    if (!passwordValidation.isValid) {
      Alert.alert(
        "Weak Password",
        "Password must be at least 8 characters long and contain uppercase, lowercase, and numbers"
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Password Mismatch",
        "Passwords do not match. Please try again"
      );
      return;
    }

    if (!acceptTerms) {
      Alert.alert(
        "Terms Required",
        "Please accept the Terms of Service and Privacy Policy to continue"
      );
      return;
    }

    setIsLoading(true);

    try {
      // pass firstName and lastName as separate args to match AuthContext/authHelpers
      const result = await signUp(email, password, firstName, lastName);

      if (result.success) {
        Alert.alert(
          "Account Created Successfully!",
          "Please check your email to verify your account before signing in.",
          [{ text: "OK", onPress: () => navigation.navigate("Login") }]
        );
      } else {
        Alert.alert(
          "Registration Failed",
          result.error || "Unable to create account. Please try again"
        );
      }
    } catch (error) {
      Alert.alert(
        "Connection Error",
        "Please check your internet connection and try again"
      );
      console.error("Sign up error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={{
          uri: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        }}
        style={styles.backgroundImage}
        blurRadius={6}
      >
        <LinearGradient
          colors={["rgba(119, 85, 25, 0.95)", "rgba(128, 90, 25, 0.9)"]}
          style={styles.overlay}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.keyboardView}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Back Button */}
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <BlurView intensity={20} style={styles.backButtonBlur}>
                  <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                </BlurView>
              </TouchableOpacity>

              <Animated.View
                style={[
                  styles.content,
                  { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
                ]}
              >
                {/* Header Section */}
                <View style={styles.header}>
                  <BabyLogo size={80} />
                  <Text style={styles.appName}>BabyCompanion</Text>
                  <Text style={styles.welcomeText}>Create Account</Text>
                  <Text style={styles.subtitleText}>
                    Join our community of parents
                  </Text>
                </View>

                {/* Sign Up Form */}
                <BlurView intensity={15} style={styles.formContainer}>
                  <View style={styles.formContent}>
                    {/* Name Fields Row */}
                    <View style={styles.nameRow}>
                      <View
                        style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}
                      >
                        <Text style={styles.inputLabel}>First Name</Text>
                        <View
                          style={[
                            styles.inputContainer,
                            focusedField === "firstName" &&
                              styles.inputContainerFocused,
                          ]}
                        >
                          <BlurView intensity={10} style={styles.inputBlur}>
                            <Ionicons
                              name="person-outline"
                              size={18}
                              color={
                                focusedField === "firstName"
                                  ? "#FFFFFF"
                                  : "rgba(255, 255, 255, 0.7)"
                              }
                              style={styles.inputIcon}
                            />
                            <TextInput
                              style={styles.textInput}
                              placeholder="First name"
                              placeholderTextColor="rgba(255, 255, 255, 0.6)"
                              value={formData.firstName}
                              onChangeText={(value) =>
                                updateFormData("firstName", value)
                              }
                              onFocus={() => setFocusedField("firstName")}
                              onBlur={() => setFocusedField(null)}
                              autoCapitalize="words"
                            />
                          </BlurView>
                        </View>
                      </View>

                      <View
                        style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}
                      >
                        <Text style={styles.inputLabel}>Last Name</Text>
                        <View
                          style={[
                            styles.inputContainer,
                            focusedField === "lastName" &&
                              styles.inputContainerFocused,
                          ]}
                        >
                          <BlurView intensity={10} style={styles.inputBlur}>
                            <Ionicons
                              name="person-outline"
                              size={18}
                              color={
                                focusedField === "lastName"
                                  ? "#FFFFFF"
                                  : "rgba(255, 255, 255, 0.7)"
                              }
                              style={styles.inputIcon}
                            />
                            <TextInput
                              style={styles.textInput}
                              placeholder="Last name"
                              placeholderTextColor="rgba(255, 255, 255, 0.6)"
                              value={formData.lastName}
                              onChangeText={(value) =>
                                updateFormData("lastName", value)
                              }
                              onFocus={() => setFocusedField("lastName")}
                              onBlur={() => setFocusedField(null)}
                              autoCapitalize="words"
                            />
                          </BlurView>
                        </View>
                      </View>
                    </View>

                    {/* Email Input */}
                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Email Address</Text>
                      <View
                        style={[
                          styles.inputContainer,
                          focusedField === "email" &&
                            styles.inputContainerFocused,
                        ]}
                      >
                        <BlurView intensity={10} style={styles.inputBlur}>
                          <Ionicons
                            name="mail-outline"
                            size={20}
                            color={
                              focusedField === "email"
                                ? "#FFFFFF"
                                : "rgba(255, 255, 255, 0.7)"
                            }
                            style={styles.inputIcon}
                          />
                          <TextInput
                            style={styles.textInput}
                            placeholder="Enter your email"
                            placeholderTextColor="rgba(255, 255, 255, 0.6)"
                            value={formData.email}
                            onChangeText={(value) =>
                              updateFormData("email", value)
                            }
                            onFocus={() => setFocusedField("email")}
                            onBlur={() => setFocusedField(null)}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                          />
                        </BlurView>
                      </View>
                    </View>

                    {/* Password Input */}
                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Password</Text>
                      <View
                        style={[
                          styles.inputContainer,
                          focusedField === "password" &&
                            styles.inputContainerFocused,
                        ]}
                      >
                        <BlurView intensity={10} style={styles.inputBlur}>
                          <Ionicons
                            name="lock-closed-outline"
                            size={20}
                            color={
                              focusedField === "password"
                                ? "#FFFFFF"
                                : "rgba(255, 255, 255, 0.7)"
                            }
                            style={styles.inputIcon}
                          />
                          <TextInput
                            style={[styles.textInput, { flex: 1 }]}
                            placeholder="Create password"
                            placeholderTextColor="rgba(255, 255, 255, 0.6)"
                            value={formData.password}
                            onChangeText={(value) =>
                              updateFormData("password", value)
                            }
                            onFocus={() => setFocusedField("password")}
                            onBlur={() => setFocusedField(null)}
                            secureTextEntry={!showPassword}
                            autoCapitalize="none"
                          />
                          <TouchableOpacity
                            onPress={() => setShowPassword(!showPassword)}
                            style={styles.eyeButton}
                          >
                            <Ionicons
                              name={
                                showPassword ? "eye-off-outline" : "eye-outline"
                              }
                              size={20}
                              color="rgba(255, 255, 255, 0.7)"
                            />
                          </TouchableOpacity>
                        </BlurView>
                      </View>
                    </View>

                    {/* Password Strength Indicator */}
                    {formData.password.length > 0 && (
                      <View style={styles.passwordStrength}>
                        <View style={styles.strengthIndicators}>
                          <View style={styles.strengthItem}>
                            <Ionicons
                              name={
                                passwordValidation.minLength
                                  ? "checkmark-circle"
                                  : "ellipse-outline"
                              }
                              size={14}
                              color={
                                passwordValidation.minLength
                                  ? "#4CAF50"
                                  : "rgba(255, 255, 255, 0.5)"
                              }
                            />
                            <Text
                              style={[
                                styles.strengthText,
                                passwordValidation.minLength &&
                                  styles.strengthTextValid,
                              ]}
                            >
                              8+ chars
                            </Text>
                          </View>
                          <View style={styles.strengthItem}>
                            <Ionicons
                              name={
                                passwordValidation.hasUpperCase
                                  ? "checkmark-circle"
                                  : "ellipse-outline"
                              }
                              size={14}
                              color={
                                passwordValidation.hasUpperCase
                                  ? "#4CAF50"
                                  : "rgba(255, 255, 255, 0.5)"
                              }
                            />
                            <Text
                              style={[
                                styles.strengthText,
                                passwordValidation.hasUpperCase &&
                                  styles.strengthTextValid,
                              ]}
                            >
                              Uppercase
                            </Text>
                          </View>
                          <View style={styles.strengthItem}>
                            <Ionicons
                              name={
                                passwordValidation.hasLowerCase
                                  ? "checkmark-circle"
                                  : "ellipse-outline"
                              }
                              size={14}
                              color={
                                passwordValidation.hasLowerCase
                                  ? "#4CAF50"
                                  : "rgba(255, 255, 255, 0.5)"
                              }
                            />
                            <Text
                              style={[
                                styles.strengthText,
                                passwordValidation.hasLowerCase &&
                                  styles.strengthTextValid,
                              ]}
                            >
                              Lowercase
                            </Text>
                          </View>
                          <View style={styles.strengthItem}>
                            <Ionicons
                              name={
                                passwordValidation.hasNumbers
                                  ? "checkmark-circle"
                                  : "ellipse-outline"
                              }
                              size={14}
                              color={
                                passwordValidation.hasNumbers
                                  ? "#4CAF50"
                                  : "rgba(255, 255, 255, 0.5)"
                              }
                            />
                            <Text
                              style={[
                                styles.strengthText,
                                passwordValidation.hasNumbers &&
                                  styles.strengthTextValid,
                              ]}
                            >
                              Number
                            </Text>
                          </View>
                        </View>
                      </View>
                    )}

                    {/* Confirm Password Input */}
                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Confirm Password</Text>
                      <View
                        style={[
                          styles.inputContainer,
                          focusedField === "confirmPassword" &&
                            styles.inputContainerFocused,
                        ]}
                      >
                        <BlurView intensity={10} style={styles.inputBlur}>
                          <Ionicons
                            name="lock-closed-outline"
                            size={20}
                            color={
                              focusedField === "confirmPassword"
                                ? "#FFFFFF"
                                : "rgba(255, 255, 255, 0.7)"
                            }
                            style={styles.inputIcon}
                          />
                          <TextInput
                            style={[styles.textInput, { flex: 1 }]}
                            placeholder="Confirm password"
                            placeholderTextColor="rgba(255, 255, 255, 0.6)"
                            value={formData.confirmPassword}
                            onChangeText={(value) =>
                              updateFormData("confirmPassword", value)
                            }
                            onFocus={() => setFocusedField("confirmPassword")}
                            onBlur={() => setFocusedField(null)}
                            secureTextEntry={!showConfirmPassword}
                            autoCapitalize="none"
                          />
                          <TouchableOpacity
                            onPress={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            style={styles.eyeButton}
                          >
                            <Ionicons
                              name={
                                showConfirmPassword
                                  ? "eye-off-outline"
                                  : "eye-outline"
                              }
                              size={20}
                              color="rgba(255, 255, 255, 0.7)"
                            />
                          </TouchableOpacity>
                        </BlurView>
                      </View>
                    </View>

                    {/* Terms and Conditions */}
                    <TouchableOpacity
                      style={styles.termsContainer}
                      onPress={() => setAcceptTerms(!acceptTerms)}
                    >
                      <BlurView intensity={10} style={styles.termsBlur}>
                        <Ionicons
                          name={acceptTerms ? "checkbox" : "square-outline"}
                          size={20}
                          color={
                            acceptTerms ? "#4CAF50" : "rgba(255, 255, 255, 0.7)"
                          }
                        />
                        <Text style={styles.termsText}>
                          I agree to the{" "}
                          <Text style={styles.termsLink}>Terms of Service</Text>{" "}
                          and{" "}
                          <Text style={styles.termsLink}>Privacy Policy</Text>
                        </Text>
                      </BlurView>
                    </TouchableOpacity>

                    {/* Sign Up Button */}
                    <TouchableOpacity
                      style={[
                        styles.signUpButton,
                        isLoading && styles.signUpButtonDisabled,
                      ]}
                      onPress={handleSignUp}
                      disabled={isLoading}
                    >
                      <BlurView intensity={20} style={styles.signUpButtonBlur}>
                        <LinearGradient
                          colors={[
                            "rgba(255, 255, 255, 0.95)",
                            "rgba(248, 249, 250, 0.9)",
                          ]}
                          style={styles.signUpButtonGradient}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                        >
                          {isLoading ? (
                            <Text style={styles.signUpButtonText}>
                              Creating Account...
                            </Text>
                          ) : (
                            <>
                              <Text style={styles.signUpButtonText}>
                                Create Account
                              </Text>
                              <Ionicons
                                name="arrow-forward"
                                size={20}
                                color="#4A4A8A"
                              />
                            </>
                          )}
                        </LinearGradient>
                      </BlurView>
                    </TouchableOpacity>

                    {/* Login Link */}
                    <View style={styles.loginContainer}>
                      <Text style={styles.haveAccountText}>
                        Already have an account?{" "}
                      </Text>
                      <TouchableOpacity
                        onPress={() => navigation.navigate("Login")}
                      >
                        <Text style={styles.loginText}>Sign In</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </BlurView>
              </Animated.View>
            </ScrollView>
          </KeyboardAvoidingView>
        </LinearGradient>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingVertical: 30,
  },
  backButton: {
    position: "absolute",
    top: 10,
    left: 25,
    zIndex: 10,
  },
  backButtonBlur: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    marginTop: 60,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  appName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2C3E50",
    marginTop: 10,
    letterSpacing: 1,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: "600",
    color: "#2C3E50",
    marginTop: 8,
    marginBottom: 5,
  },
  subtitleText: {
    fontSize: 16,
    color: "#5D6D7E",
    textAlign: "center",
  },
  formContainer: {
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    overflow: "hidden",
  },
  formContent: {
    padding: 25,
  },
  nameRow: {
    flexDirection: "row",
    marginBottom: 5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 6,
  },
  inputContainer: {
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  inputContainerFocused: {
    borderColor: "rgba(255, 255, 255, 0.5)",
    borderWidth: 2,
  },
  inputBlur: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "400",
  },
  eyeButton: {
    padding: 5,
  },
  passwordStrength: {
    marginTop: -15,
    marginBottom: 15,
  },
  strengthIndicators: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  strengthItem: {
    flexDirection: "row",
    alignItems: "center",
    width: "48%",
    marginBottom: 5,
  },
  strengthText: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.6)",
    marginLeft: 5,
  },
  strengthTextValid: {
    color: "#4CAF50",
    fontWeight: "600",
  },
  termsContainer: {
    marginBottom: 25,
  },
  termsBlur: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  termsText: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.8)",
    marginLeft: 10,
    flex: 1,
    lineHeight: 18,
  },
  termsLink: {
    color: "#FFFFFF",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
  signUpButton: {
    marginBottom: 20,
  },
  signUpButtonDisabled: {
    opacity: 0.7,
  },
  signUpButtonBlur: {
    borderRadius: 15,
    overflow: "hidden",
  },
  signUpButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 30,
  },
  signUpButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4A4A8A",
    marginRight: 10,
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  haveAccountText: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.7)",
  },
  loginText: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#FFFFFF",
    textDecorationLine: "underline",
  },
});
