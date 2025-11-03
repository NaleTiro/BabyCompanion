import React, { useState } from 'react';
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { resetPassword } = useAuth();

  const handleSendReset = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    if (!email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await resetPassword(email);
      
      if (result.success) {
        setEmailSent(true);
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
      console.error('Reset password error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendEmail = () => {
    setEmailSent(false);
    handleSendReset();
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#FFE4B5', '#FFE4B5']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            
            <View style={styles.header}>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="arrow-back" size={24} color="white" />
              </TouchableOpacity>
              
              <View style={styles.logoContainer}>
                <View style={styles.babyLogo}>
                  <View style={styles.babyHead}>
                    <View style={styles.babyHair} />
                    <View style={styles.babyEyeLeft} />
                    <View style={styles.babyEyeRight} />
                    <View style={styles.babyMouth} />
                  </View>
                  <View style={styles.babyBody} />
                </View>
              </View>
              
              <Text style={styles.headerTitle}>
                {emailSent ? 'Check Your Email 📧' : 'Forgot Password? 🤔'}
              </Text>
              <Text style={styles.headerSubtitle}>
                {emailSent 
                  ? 'We sent you a special message to help you back! 💌'
                  : 'Don\'t worry, we\'ll help you get back to your baby! 👶💕'
                }
              </Text>
            </View>

           
            <View style={styles.contentContainer}>
              <View style={styles.contentCard}>
                {!emailSent ? (
                  <>
                    
                    <View style={styles.iconContainer}>
                      <Ionicons name="lock-closed" size={60} color="#4A4A8A" />
                    </View>

                    <Text style={styles.instructionTitle}>Let's Get You Back 🥰</Text>
                    <Text style={styles.instructionText}>
                      Enter your email and we'll send you a magic link to create a new password! ✨
                    </Text>

                   
                    <View style={styles.inputContainer}>
                      <View style={styles.inputWrapper}>
                        <Ionicons name="mail" size={20} color="#666" style={styles.inputIcon} />
                        <TextInput
                          style={styles.textInput}
                          placeholder="Your email address 📧"
                          placeholderTextColor="#999"
                          value={email}
                          onChangeText={setEmail}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                        />
                      </View>
                    </View>

                   
                    <TouchableOpacity 
                      style={[styles.resetButton, isLoading && styles.resetButtonDisabled]}
                      onPress={handleSendReset}
                      disabled={isLoading}
                    >
                      <LinearGradient
                        colors={['#FFE4B5', '#FFE4B5']}
                        style={styles.resetButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        {isLoading ? (
                          <Text style={styles.resetButtonText}>Sending magic link... ✨</Text>
                        ) : (
                          <Text style={styles.resetButtonText}>Send Magic Link 🎁</Text>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    
                    <View style={styles.iconContainer}>
                      <View style={styles.successIcon}>
                        <Ionicons name="checkmark" size={40} color="white" />
                      </View>
                    </View>

                    <Text style={styles.successTitle}>Email Sent Successfully!</Text>
                    <Text style={styles.successText}>
                      We've sent a password reset link to{'\n'}
                      <Text style={styles.emailText}>{email}</Text>
                    </Text>

                    <Text style={styles.checkEmailText}>
                      Please check your email and click on the link to reset your password.
                    </Text>

                    
                    <TouchableOpacity 
                      style={styles.resendButton}
                      onPress={handleResendEmail}
                    >
                      <Text style={styles.resendButtonText}>Resend Email</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.openEmailButton}
                      onPress={() => {
                        // This would typically open the default email app
                        Alert.alert('Info', 'Opening your email app...');
                      }}
                    >
                      <LinearGradient
                        colors={['#FFE4B5', '#FFE4B5']}
                        style={styles.openEmailButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Ionicons name="mail-open" size={20} color="white" style={styles.buttonIcon} />
                        <Text style={styles.openEmailButtonText}>Open Email App</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                )}

             
                <View style={styles.supportSection}>
                  <Text style={styles.supportText}>Still having trouble?</Text>
                  <TouchableOpacity onPress={() => Alert.alert('Support', 'Contact support feature coming soon!')}>
                    <Text style={styles.supportLink}>Contact Support</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

           
            <View style={styles.backToLoginContainer}>
              <TouchableOpacity 
                style={styles.backToLoginButton}
                onPress={() => navigation.navigate('Login')}
              >
                <Ionicons name="arrow-back" size={16} color="white" />
                <Text style={styles.backToLoginText}>Back to Login</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 30,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 20,
  },
  logoText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  contentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 25,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  iconContainer: {
    marginBottom: 25,
  },
  successIcon: {
    backgroundColor: '#4CAF50',
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 15,
    textAlign: 'center',
  },
  instructionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 15,
    textAlign: 'center',
  },
  successText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 10,
  },
  emailText: {
    fontWeight: 'bold',
    color: '#4A4A8A',
  },
  checkEmailText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 25,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#333',
  },
  resetButton: {
    width: '100%',
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 20,
  },
  resetButtonDisabled: {
    opacity: 0.7,
  },
  resetButtonGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resendButton: {
    paddingVertical: 12,
    marginBottom: 15,
  },
  resendButtonText: {
    color: '#4A4A8A',
    fontSize: 16,
    fontWeight: '600',
  },
  openEmailButton: {
    width: '100%',
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 25,
  },
  openEmailButtonGradient: {
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonIcon: {
    marginRight: 10,
  },
  openEmailButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  supportSection: {
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    width: '100%',
  },
  supportText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  supportLink: {
    fontSize: 14,
    color: '#4A4A8A',
    fontWeight: '600',
  },
  backToLoginContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  backToLoginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backToLoginText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  // Baby Logo Styles
  babyLogo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  babyHead: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFE5D4',
    position: 'relative',
    marginBottom: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  babyHair: {
    position: 'absolute',
    top: -5,
    left: 15,
    width: 30,
    height: 15,
    borderRadius: 15,
    backgroundColor: '#D4A574',
  },
  babyEyeLeft: {
    position: 'absolute',
    top: 18,
    left: 15,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2C2C2C',
  },
  babyEyeRight: {
    position: 'absolute',
    top: 18,
    right: 15,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2C2C2C',
  },
  babyMouth: {
    position: 'absolute',
    bottom: 15,
    width: 12,
    height: 6,
    borderRadius: 6,
    backgroundColor: '#FF69B4',
  },
  babyBody: {
    width: 35,
    height: 20,
    borderRadius: 18,
    backgroundColor: '#FFE5D4',
  },
});