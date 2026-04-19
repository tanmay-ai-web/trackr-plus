import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { typography, spacing, radius } from '../theme/theme';

const AlertBanner = ({ alert }) => {
  const { theme } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  if (!alert) return null;

  const isHigh = alert.urgency === 'high';
  const isMed = alert.urgency === 'medium';

  const glowColor = isHigh ? theme.neonPink : isMed ? theme.neonOrange : theme.neonCyan;
  const bgColor = isHigh ? theme.dangerLight : isMed ? theme.warningLight : theme.accentLight;
  const label = isHigh ? '⚠ URGENT' : isMed ? '◈ SOON' : '◎ UPCOMING';
  const symbol = isHigh ? '!' : isMed ? '~' : '·';

  return (
    <View style={[styles.banner, { backgroundColor: bgColor, borderColor: glowColor + '50' }]}>
      {/* Animated dot */}
      <Animated.View style={[styles.pulseDot, { backgroundColor: glowColor, opacity: pulseAnim, shadowColor: glowColor }]} />

      <View style={[styles.labelPill, { borderColor: glowColor + '60', backgroundColor: glowColor + '15' }]}>
        <Text style={[styles.labelText, { color: glowColor }]}>{label}</Text>
      </View>

      <Text style={[styles.message, { color: glowColor }]}>{alert.message}</Text>

      <View style={[styles.amountBadge, { borderColor: glowColor + '40' }]}>
        <Text style={[styles.amount, { color: glowColor }]}>₹{alert.sub.price}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.sm,
    padding: spacing.md,
    paddingHorizontal: spacing.base,
    marginBottom: spacing.base,
    borderWidth: 1,
    gap: spacing.sm,
  },
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 4,
  },
  labelPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  labelText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  message: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontWeight: '700',
    lineHeight: 18,
    letterSpacing: 0.2,
  },
  amountBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  amount: {
    fontSize: typography.sizes.sm,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});

export default AlertBanner;
