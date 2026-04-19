import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { typography, spacing, radius } from '../theme/theme';

const StatCard = ({ label, value, subValue, icon, accent = false }) => {
  const { theme, isDark } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
          borderColor: accent
            ? theme.neonCyan + '60'
            : isDark
            ? 'rgba(0,212,255,0.12)'
            : theme.cardBorder,
          shadowColor: accent ? theme.neonCyan : theme.accent,
        },
      ]}
    >
      {/* Top-left corner decoration */}
      <View style={styles.cornerTL}>
        <View style={[styles.cornerH, { backgroundColor: accent ? theme.neonCyan : theme.textMuted }]} />
        <View style={[styles.cornerV, { backgroundColor: accent ? theme.neonCyan : theme.textMuted }]} />
      </View>

      <View style={[styles.iconBadge, {
        backgroundColor: accent
          ? theme.accentLight
          : isDark ? 'rgba(0,212,255,0.06)' : theme.backgroundSecondary,
        borderColor: accent ? theme.neonCyan + '40' : theme.cardBorder,
      }]}>
        <Text style={[styles.icon, { color: accent ? theme.neonCyan : theme.textMuted }]}>
          {icon}
        </Text>
      </View>

      <Text
        style={[
          styles.value,
          {
            color: accent ? theme.neonCyan : theme.text,
            shadowColor: accent ? theme.neonCyan : 'transparent',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: accent ? 0.7 : 0,
            shadowRadius: accent ? 8 : 0,
          },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>

      {subValue && (
        <Text style={[styles.subValue, { color: accent ? theme.neonCyan + 'BB' : theme.textSecondary }]}>
          {subValue}
        </Text>
      )}
      <Text style={[styles.label, { color: accent ? theme.neonCyan + '99' : theme.textMuted }]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radius.md,
    padding: spacing.base,
    borderWidth: 1,
    alignItems: 'flex-start',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
  },
  cornerTL: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  cornerH: {
    width: 10,
    height: 1.5,
    opacity: 0.5,
    alignSelf: 'flex-end',
  },
  cornerV: {
    width: 1.5,
    height: 10,
    opacity: 0.5,
    alignSelf: 'flex-end',
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    borderWidth: 1,
  },
  icon: {
    fontSize: 16,
    fontWeight: '700',
  },
  value: {
    fontSize: typography.sizes.xl,
    fontWeight: '900',
    marginBottom: 2,
    letterSpacing: -0.5,
  },
  subValue: {
    fontSize: typography.sizes.xs,
    marginBottom: 2,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  label: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
});

export default StatCard;
