import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { typography, spacing, radius } from '../theme/theme';
import { formatCurrency, getDaysUntilBilling, formatBillingDate, getMonthlyEquivalent } from '../utils/helpers';

const SubscriptionCard = ({ subscription, onPress, onDelete, compact = false }) => {
  const { theme, isDark } = useTheme();
  const days = getDaysUntilBilling(subscription.nextBilling);
  const isUrgent = days <= 1;
  const isSoon = days <= 3;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, tension: 200 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 200 }).start();
  };

  const urgencyColor = isUrgent ? theme.neonPink : isSoon ? theme.neonOrange : theme.neonGreen;
  const urgencyBg = isUrgent ? theme.dangerLight : isSoon ? theme.warningLight : theme.successLight;

  const billingLabel =
    days === 0 ? 'DUE TODAY' : days === 1 ? 'DUE TOMORROW' : `DUE ${formatBillingDate(subscription.nextBilling).toUpperCase()}`;

  const styles = makeStyles(theme, isDark, subscription.color, subscription.colorLight);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.card, compact && styles.cardCompact]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        {/* Neon left glow bar */}
        <View style={[styles.accentBar, { backgroundColor: subscription.color }]} />

        {/* Top-left corner bracket */}
        <View style={styles.cornerTL}>
          <View style={[styles.cornerH, { backgroundColor: subscription.color }]} />
          <View style={[styles.cornerV, { backgroundColor: subscription.color }]} />
        </View>

        {/* Icon */}
        <View style={[styles.iconContainer, { backgroundColor: subscription.colorLight, borderColor: subscription.color + '40' }]}>
          <Text style={styles.icon}>{subscription.icon}</Text>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{subscription.name}</Text>
          <Text style={styles.category}>{subscription.category.toUpperCase()}</Text>
          {!compact && (
            <View style={[styles.billingPill, { backgroundColor: urgencyBg, borderColor: urgencyColor + '40' }]}>
              <View style={[styles.dot, { backgroundColor: urgencyColor, shadowColor: urgencyColor }]} />
              <Text style={[styles.billing, { color: urgencyColor }]}>
                {billingLabel}
              </Text>
            </View>
          )}
        </View>

        {/* Price Section */}
        <View style={styles.priceSection}>
          <Text style={[styles.price, { color: subscription.color, shadowColor: subscription.color }]}>
            {formatCurrency(subscription.price)}
          </Text>
          <Text style={styles.cycle}>
            {subscription.cycle === 'yearly' ? '/YEAR' : '/MO'}
          </Text>
          {subscription.cycle === 'yearly' && (
            <View style={[styles.moEquivPill, { borderColor: theme.textMuted + '30' }]}>
              <Text style={[styles.monthlyEquiv, { color: theme.textMuted }]}>
                {formatCurrency(getMonthlyEquivalent(subscription.price, subscription.cycle))}/mo
              </Text>
            </View>
          )}
        </View>

        {/* Delete */}
        {onDelete && (
          <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(subscription.id)}>
            <Text style={styles.deleteIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const makeStyles = (theme, isDark, accentColor, accentLight) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
      borderRadius: radius.md,
      padding: spacing.base,
      paddingLeft: spacing.sm,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(0,212,255,0.1)' : theme.cardBorder,
      shadowColor: accentColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 10,
      elevation: 4,
      overflow: 'hidden',
    },
    cardCompact: {
      padding: spacing.md,
      paddingLeft: spacing.sm,
      marginBottom: spacing.sm,
    },
    accentBar: {
      width: 3,
      height: '65%',
      borderRadius: 2,
      marginRight: spacing.md,
      minHeight: 36,
      shadowColor: accentColor,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 6,
      elevation: 4,
    },
    cornerTL: {
      position: 'absolute',
      top: 6,
      left: 8,
    },
    cornerH: {
      width: 10,
      height: 1.5,
      opacity: 0.6,
    },
    cornerV: {
      width: 1.5,
      height: 10,
      opacity: 0.6,
    },
    iconContainer: {
      width: 48,
      height: 48,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.md,
      borderWidth: 1,
    },
    icon: { fontSize: 22 },
    info: { flex: 1 },
    name: {
      fontSize: typography.sizes.base,
      fontWeight: '800',
      color: theme.text,
      marginBottom: 2,
      letterSpacing: 0.3,
    },
    category: {
      fontSize: 9,
      color: theme.textMuted,
      marginBottom: 6,
      fontWeight: '700',
      letterSpacing: 1.5,
    },
    billingPill: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: radius.sm,
      borderWidth: 1,
      gap: 4,
    },
    dot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 4,
      elevation: 4,
    },
    billing: {
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1,
    },
    priceSection: {
      alignItems: 'flex-end',
      marginLeft: spacing.sm,
    },
    price: {
      fontSize: typography.sizes.md,
      fontWeight: '900',
      letterSpacing: -0.5,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.6,
      shadowRadius: 6,
      elevation: 4,
    },
    cycle: {
      fontSize: 9,
      color: theme.textMuted,
      marginBottom: 4,
      letterSpacing: 1,
      fontWeight: '700',
    },
    moEquivPill: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: radius.sm,
      borderWidth: 1,
    },
    monthlyEquiv: {
      fontSize: 9,
      fontWeight: '600',
    },
    deleteBtn: {
      marginLeft: spacing.sm,
      width: 28,
      height: 28,
      borderRadius: radius.sm,
      backgroundColor: theme.dangerLight,
      borderWidth: 1,
      borderColor: theme.danger + '40',
      alignItems: 'center',
      justifyContent: 'center',
    },
    deleteIcon: {
      fontSize: 10,
      color: theme.danger,
      fontWeight: '700',
    },
  });

export default SubscriptionCard;
