import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const BabyLogo = ({ size = 120, style = {} }) => {
  return (
    <View style={[{ width: size, height: size }, style]}>
      <Image
        source={require('../assets/logo.jpg')}
        style={[
          styles.logoImage,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          }
        ]}
        resizeMode="cover"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  logoImage: {
    backgroundColor: '#f0f0f0',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
});

export default BabyLogo;