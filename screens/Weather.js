import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ImageBackground,
  Animated,
} from 'react-native';
import { db, ref, onValue } from '../firebase';
import background from '../assets/building1.jpg';

const Weather = () => {
  const [temp, setTemp] = useState(0);
  const [humidity, setHumidity] = useState(0);
  const [pressure, setPressure] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current; // useRef so it doesn’t reset

  useEffect(() => {
    // 👇 Only runs once on mount
    const weatherRef = ref(db, 'weather');

    // Listen for changes
    const unsubscribe = onValue(weatherRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setTemp(Math.round(data.temp || 0));
        setHumidity(Math.round(data.humid || 0));
        setPressure(Math.round(data.pressure || 0));
      }
    });

    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: true,
    }).start();

    // Cleanup only on unmount (keeps data persistent)
    return () => unsubscribe();
  }, [fadeAnim]);

  return (
    <ImageBackground source={background} style={styles.container} blurRadius={3}>
      <Animated.View style={[styles.innerContainer, { opacity: fadeAnim }]}>
        {/* Temperature Display */}
        <View style={styles.tempWrapper}>
          <Text style={styles.locationText}>🌤️ SkyCast</Text>
          <Text style={styles.temperatureText}>{Math.round((temp * 9) / 5 + 32)}°</Text>
          <Text style={styles.feelText}>Feels like {temp}°C</Text>
        </View>

        {/* Weather Info */}
        <View style={styles.infoContainer}>
          <View style={styles.infoBox}>
            <Text style={styles.infoValue}>{humidity}%</Text>
            <Text style={styles.infoLabel}>Humidity</Text>
          </View>
          <View style={styles.divider}></View>
          <View style={styles.infoBox}>
            <Text style={styles.infoValue}>{pressure} hPa</Text>
            <Text style={styles.infoLabel}>Pressure</Text>
          </View>
        </View>
      </Animated.View>
    </ImageBackground>
  );
};

export default Weather;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    resizeMode: 'cover',
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    width: '90%',
  },
  tempWrapper: {
    alignItems: 'center',
    marginBottom: 30,
  },
  locationText: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 5,
  },
  temperatureText: {
    fontSize: 140,
    fontWeight: '200',
    color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 10,
  },
  feelText: {
    fontSize: 18,
    color: '#e0e0e0',
    marginTop: -10,
  },
  infoContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingVertical: 25,
    width: '85%',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  infoBox: {
    alignItems: 'center',
    flex: 1,
  },
  infoValue: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '400',
  },
  infoLabel: {
    fontSize: 14,
    color: '#d0d0d0',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  divider: {
    width: 1,
    height: '80%',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});
