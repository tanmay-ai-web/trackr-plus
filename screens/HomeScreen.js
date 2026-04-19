import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useSubscriptions } from '../utils/SubscriptionContext';
import { typography, spacing, radius } from '../theme/theme';
import {
  formatCurrency,
  getTotalMonthly,
  getTotalYearly,
  getBillingAlert,
} from '../utils/helpers';
import SubscriptionCard from '../components/SubscriptionCard';
import AlertBanner from '../components/AlertBanner';
import StatCard from '../components/StatCard';

const { width } = Dimensions.get('window');

// ── Decorative grid/scanline background ─────────────────────────────────────
const GridBackground = ({ theme }) => {
  const lines = [];
  const cols = 8;
  for (let i = 0; i < cols; i++) {
    lines.push(
      <View
        key={`col-${i}`}
        style={{
          position: 'absolute',
          left: (width / cols) * i,
          top: 0,
          bottom: 0,
          width: 1,
          backgroundColor: theme.cardBorder,
          opacity: 0.4,
        }}
      />
    );
  }
  return <View style={StyleSheet.absoluteFillObject} pointerEvents="none">{lines}</View>;
};

// ── Neon corner bracket decoration ──────────────────────────────────────────
const NeonCorner = ({ theme, style }) => (
  <View style={[{ position: 'absolute', width: 18, height: 18 }, style]} pointerEvents="none">
    <View style={{ position: 'absolute', top: 0, left: 0, width: 18, height: 2, backgroundColor: theme.neonCyan, opacity: 0.8 }} />
    <View style={{ position: 'absolute', top: 0, left: 0, width: 2, height: 18, backgroundColor: theme.neonCyan, opacity: 0.8 }} />
  </View>
);
const NeonCornerBR = ({ theme, style }) => (
  <View style={[{ position: 'absolute', width: 18, height: 18 }, style]} pointerEvents="none">
    <View style={{ position: 'absolute', bottom: 0, right: 0, width: 18, height: 2, backgroundColor: theme.neonCyan, opacity: 0.8 }} />
    <View style={{ position: 'absolute', bottom: 0, right: 0, width: 2, height: 18, backgroundColor: theme.neonCyan, opacity: 0.8 }} />
  </View>
);

const HomeScreen = ({ navigation }) => {
  const { theme, isDark } = useTheme();
  const { subscriptions, removeSubscription } = useSubscriptions();

  const totalMonthly = getTotalMonthly(subscriptions);
  const totalYearly = getTotalYearly(subscriptions);
  const alert = getBillingAlert(subscriptions);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 9, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 9, useNativeDriver: true }),
    ]).start();

    // Pulsing glow on hero card
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2500, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.3, duration: 2500, useNativeDriver: true }),
      ])
    ).start();

    // Subtle pulse on amount
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.02, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'GOOD MORNING' : hour < 17 ? 'GOOD AFTERNOON' : 'GOOD EVENING';

  const styles = makeStyles(theme, isDark);

  return (
    <SafeAreaView style={styles.safe}>
      {isDark && <GridBackground theme={theme} />}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ─────────────────────────────────────── */}
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View>
            <Text style={styles.greeting}>{greeting} ◈</Text>
            <Text style={styles.title}>
              TRACKR<Text style={styles.titleAccent}>+</Text>
            </Text>
            <View style={styles.titleUnderline} />
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddSubscription')}
            activeOpacity={0.8}
          >
            <Text style={styles.addBtnText}>+ NEW</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Hero HUD Card ───────────────────────────────── */}
        <Animated.View style={[styles.heroCard, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
          {/* Decorative elements */}
          <NeonCorner theme={theme} style={{ top: 10, left: 10 }} />
          <NeonCornerBR theme={theme} style={{ bottom: 10, right: 10 }} />
          <View style={styles.heroGridLine1} />
          <View style={styles.heroGridLine2} />

          <Text style={styles.heroLabel}>◈ TOTAL MONTHLY OUTPUT</Text>
          <Animated.Text style={[styles.heroAmount, { transform: [{ scale: pulseAnim }] }]}>
            {formatCurrency(totalMonthly)}
          </Animated.Text>

          {/* Neon progress bar decoration */}
          <View style={styles.heroBarTrack}>
            <Animated.View
              style={[
                styles.heroBarFill,
                {
                  width: `${Math.min(100, subscriptions.length * 10 + 20)}%`,
                  opacity: glowAnim,
                },
              ]}
            />
          </View>

          <View style={styles.heroDivider} />

          <View style={styles.heroRow}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatVal}>{subscriptions.length}</Text>
              <Text style={styles.heroStatLabel}>ACTIVE</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatVal}>{formatCurrency(totalYearly)}</Text>
              <Text style={styles.heroStatLabel}>YEARLY</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatVal}>
                {formatCurrency(Math.round(totalMonthly / 30))}/d
              </Text>
              <Text style={styles.heroStatLabel}>DAILY</Text>
            </View>
          </View>
        </Animated.View>

        {/* ── Alert ────────────────────────────────────────── */}
        {alert && <AlertBanner alert={alert} />}

        {/* ── Stats Row ──────────────────────────────────────── */}
        <Animated.View style={[styles.statsRow, { opacity: fadeAnim }]}>
          <StatCard
            icon="◈"
            label="ENTERTAINMENT"
            value={formatCurrency(
              subscriptions
                .filter((s) => s.category === 'Entertainment')
                .reduce((t, s) => t + (s.cycle === 'yearly' ? Math.round(s.price / 12) : s.price), 0)
            )}
            subValue="/mo"
            accent={false}
          />
          <View style={{ width: spacing.md }} />
          <StatCard
            icon="◉"
            label="DUE THIS WEEK"
            value={subscriptions.filter((s) => {
              const d = new Date(s.nextBilling) - new Date();
              return d >= 0 && d < 7 * 86400000;
            }).length.toString()}
            subValue="renewals"
            accent={true}
          />
        </Animated.View>

        {/* ── Subscriptions List ──────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionAccentDot} />
              <Text style={styles.sectionTitle}>SUBSCRIPTIONS</Text>
            </View>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{subscriptions.length}</Text>
            </View>
          </View>

          {subscriptions.length === 0 ? (
            <Animated.View style={[styles.empty, { opacity: fadeAnim }]}>
              <View style={styles.emptyHud}>
                <NeonCorner theme={theme} style={{ top: 10, left: 10 }} />
                <NeonCornerBR theme={theme} style={{ bottom: 10, right: 10 }} />
                <Text style={styles.emptyIcon}>◎</Text>
                <Text style={styles.emptyText}>NO DATA STREAMS</Text>
                <Text style={styles.emptySubtext}>
                  Tap "+ NEW" or use the SCAN module{'\n'}to initialize your subscription matrix
                </Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => navigation.navigate('AddSubscription')}
                >
                  <Text style={styles.emptyBtnText}>◈ INITIALIZE FIRST NODE</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          ) : (
            subscriptions.map((sub, index) => (
              <Animated.View
                key={sub.id}
                style={{
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                }}
              >
                <SubscriptionCard
                  subscription={sub}
                  onDelete={removeSubscription}
                />
              </Animated.View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const makeStyles = (theme, isDark) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scroll: { flex: 1 },
    content: {
      padding: spacing.base,
      paddingBottom: 110,
    },

    // ── Header ─────────────────────────────
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: spacing.lg,
      marginTop: spacing.sm,
    },
    greeting: {
      fontSize: 10,
      color: theme.neonCyan,
      letterSpacing: 3,
      fontWeight: '700',
      marginBottom: 4,
    },
    title: {
      fontSize: 34,
      fontWeight: '900',
      color: theme.text,
      letterSpacing: 3,
    },
    titleAccent: {
      color: theme.neonCyan,
    },
    titleUnderline: {
      height: 2,
      width: 60,
      backgroundColor: theme.neonCyan,
      marginTop: 4,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 6,
      elevation: 4,
    },
    addBtn: {
      backgroundColor: 'transparent',
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.sm,
      borderRadius: radius.sm,
      borderWidth: 1.5,
      borderColor: theme.neonCyan,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.6,
      shadowRadius: 8,
      elevation: 6,
    },
    addBtnText: {
      color: theme.neonCyan,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 2,
    },

    // ── Hero Card ───────────────────────────
    heroCard: {
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
      borderRadius: radius.lg,
      padding: spacing.xl,
      marginBottom: spacing.base,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(0,212,255,0.3)' : theme.cardBorder,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 24,
      elevation: 12,
    },
    heroGridLine1: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: '33%',
      width: 1,
      backgroundColor: theme.cardBorder,
      opacity: 0.3,
    },
    heroGridLine2: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: '66%',
      width: 1,
      backgroundColor: theme.cardBorder,
      opacity: 0.3,
    },
    heroLabel: {
      color: theme.neonCyan,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 3,
      marginBottom: spacing.sm,
    },
    heroAmount: {
      color: theme.text,
      fontSize: 52,
      fontWeight: '900',
      letterSpacing: -1,
      marginBottom: spacing.md,
    },
    heroBarTrack: {
      height: 3,
      backgroundColor: theme.backgroundSecondary,
      borderRadius: 2,
      overflow: 'hidden',
      marginBottom: spacing.base,
    },
    heroBarFill: {
      height: '100%',
      backgroundColor: theme.neonCyan,
      borderRadius: 2,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 6,
    },
    heroDivider: {
      height: 1,
      backgroundColor: isDark ? 'rgba(0,212,255,0.2)' : theme.separator,
      marginBottom: spacing.base,
    },
    heroRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    heroStat: { flex: 1, alignItems: 'center' },
    heroStatVal: {
      color: theme.text,
      fontSize: typography.sizes.sm,
      fontWeight: '800',
      marginBottom: 4,
      letterSpacing: 0.5,
    },
    heroStatLabel: {
      color: theme.neonCyan,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 2,
    },
    heroStatDivider: {
      width: 1,
      backgroundColor: isDark ? 'rgba(0,212,255,0.2)' : theme.separator,
    },

    // ── Stats Row ──────────────────────────
    statsRow: {
      flexDirection: 'row',
      marginBottom: spacing.base,
    },

    // ── Section ────────────────────────────
    section: {
      marginTop: spacing.xs,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    sectionAccentDot: {
      width: 8,
      height: 8,
      borderRadius: 2,
      backgroundColor: theme.neonCyan,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 6,
      elevation: 4,
    },
    sectionTitle: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.text,
      letterSpacing: 2.5,
    },
    countBadge: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.neonCyan,
      paddingHorizontal: 10,
      paddingVertical: 2,
      borderRadius: radius.sm,
    },
    countBadgeText: {
      fontSize: 10,
      color: theme.neonCyan,
      fontWeight: '800',
      letterSpacing: 1,
    },

    // ── Empty State ────────────────────────
    empty: {
      paddingVertical: spacing['3xl'],
      alignItems: 'center',
    },
    emptyHud: {
      width: '100%',
      backgroundColor: isDark ? 'rgba(13,18,37,0.9)' : theme.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(0,212,255,0.25)' : theme.cardBorder,
      padding: spacing['2xl'],
      alignItems: 'center',
      overflow: 'hidden',
    },
    emptyIcon: {
      fontSize: 48,
      color: theme.neonCyan,
      marginBottom: spacing.base,
      opacity: 0.6,
    },
    emptyText: {
      fontSize: 14,
      fontWeight: '900',
      color: theme.text,
      letterSpacing: 3,
      marginBottom: spacing.sm,
    },
    emptySubtext: {
      fontSize: typography.sizes.sm,
      color: theme.textMuted,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: spacing.xl,
      letterSpacing: 0.5,
    },
    emptyBtn: {
      borderWidth: 1.5,
      borderColor: theme.neonCyan,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 10,
    },
    emptyBtnText: {
      color: theme.neonCyan,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 2,
    },
  });

export default HomeScreen;
