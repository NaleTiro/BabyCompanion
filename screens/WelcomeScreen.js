import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Animated,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import BabyLogo from '../components/BabyLogo';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: 1,
    title: "Welcome to BabyCompanion",
    subtitle: "Your trusted parenting companion",
    description: "Track your baby's feeding, sleeping, and development milestones with ease and confidence.",
    icon: "heart-outline",
    gradient: ['#FFE4B5', '#FFE4B5']
  },
  {
    id: 2,
    title: "Track Every Moment",
    subtitle: "Never miss a milestone",
    description: "Log feedings, diaper changes, sleep patterns, and growth measurements in one secure place.",
    icon: "analytics-outline",
    gradient: ['#FFE4B5', '#FFE4B5']
  },
  {
    id: 3,
    title: "Expert Guidance",
    subtitle: "Professional advice at your fingertips",
    description: "Access expert articles, tips, and guidance from pediatricians and parenting specialists.",
    icon: "library-outline",
    gradient: ['#FFE4B5', '#FFE4B5']
  },
  {
    id: 4,
    title: "Community Support",
    subtitle: "Connect with other parents",
    description: "Join a supportive community of parents sharing experiences and advice.",
    icon: "people-outline",
    gradient: ['#FFE4B5', '#FFE4B5']
  }
];

export default function WelcomeScreen({ navigation }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const autoSlideTimer = useRef(null);

  useEffect(() => {
    startAutoSlide();
    return () => {
      if (autoSlideTimer.current) {
        clearInterval(autoSlideTimer.current);
      }
    };
  }, []);

  const startAutoSlide = () => {
    autoSlideTimer.current = setInterval(() => {
      nextSlide();
    }, 10000); // 10 seconds
  };

  const nextSlide = () => {
    const nextIndex = (currentSlide + 1) % slides.length;
    
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: nextIndex * -width,
        duration: 0,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start();

    setCurrentSlide(nextIndex);
  };

  const goToSlide = (index) => {
    if (autoSlideTimer.current) {
      clearInterval(autoSlideTimer.current);
    }
    
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: index * -width,
        duration: 0,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start();

    setCurrentSlide(index);
    startAutoSlide();
  };

  const handleGetStarted = () => {
    if (autoSlideTimer.current) {
      clearInterval(autoSlideTimer.current);
    }
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80' }}
        style={styles.backgroundImage}
        blurRadius={8}
      >
        <LinearGradient
          colors={slides[currentSlide].gradient}
          style={styles.gradientOverlay}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <BlurView intensity={5} style={styles.blurOverlay}>
            
            
            <View style={styles.header}>
              <BabyLogo size={80} />
              <Text style={styles.appName}>BabyCompanion</Text>
            </View>

            <Animated.View 
              style={[
                styles.contentContainer,
                { opacity: fadeAnim }
              ]}
            >
              <View style={styles.textContainer}>
                <Text style={styles.title}>{slides[currentSlide].title}</Text>
                <Text style={styles.subtitle}>{slides[currentSlide].subtitle}</Text>
                <Text style={styles.description}>{slides[currentSlide].description}</Text>
              </View>
            </Animated.View>

            
            <View style={styles.pagination}>
              {slides.map((_, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dot,
                    currentSlide === index && styles.activeDot
                  ]}
                  onPress={() => goToSlide(index)}
                />
              ))}
            </View>

           
            <View style={styles.bottomSection}>
              <TouchableOpacity 
                style={styles.getStartedButton}
                onPress={handleGetStarted}
              >
                <BlurView intensity={20} style={styles.buttonBlur}>
                  <LinearGradient
                    colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.85)']}
                    style={styles.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.buttonText}>Get Started</Text>
                    <Ionicons name="arrow-forward" size={20} color="#4A4A8A" />
                  </LinearGradient>
                </BlurView>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.loginLink}
                onPress={() => navigation.navigate('Login')}
              >
                <Text style={styles.loginText}>Already have an account? Sign In</Text>
              </TouchableOpacity>
            </View>

          </BlurView>
        </LinearGradient>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    flex: 1,
  },
  blurOverlay: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginTop: 15,
    letterSpacing: 1,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 40,
  },
  iconBlur: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2C3E50',
    textAlign: 'center',
    marginBottom: 15,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#34495E',
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 0.3,
  },
  description: {
    fontSize: 16,
    color: '#5D6D7E',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 30,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    marginHorizontal: 6,
  },
  activeDot: {
    backgroundColor: '#FFFFFF',
    width: 30,
    borderRadius: 15,
  },
  bottomSection: {
    alignItems: 'center',
  },
  getStartedButton: {
    width: '100%',
    marginBottom: 20,
  },
  buttonBlur: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 30,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A4A8A',
    marginRight: 10,
  },
  loginLink: {
    paddingVertical: 15,
  },
  loginText: {
    fontSize: 16,
    color: '#2C3E50',
    textAlign: 'center',
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
});