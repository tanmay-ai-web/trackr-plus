import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
  Animated,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useSubscriptions } from '../utils/SubscriptionContext';
import { typography, spacing, radius } from '../theme/theme';
import {
  formatCurrency,
  getTotalMonthly,
  getTotalYearly,
  getCategorySpend,
  getMonthlyEquivalent,
} from '../utils/helpers';

const { width } = Dimensions.get('window');

// Neon color palette for chart bars
const NEON_COLORS = ['#7B4FFF', '#00D4FF', '#00FFB3', '#ff2d6cff', '#FF7A00', '#FFD700'];

// ── Animated Bar ─────────────────────────────────────────────────────────────
const AnimatedBar = ({ height, color, delay = 0, children }) => {
  const heightAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTimeout(() => {
      Animated.spring(heightAnim, {
        toValue: height,
        tension: 50,
        friction: 8,
        useNativeDriver: false,
      }).start();
    }, delay);
  }, [height]);

  return (
    <Animated.View style={{ height: heightAnim, width: '65%', borderRadius: 4, backgroundColor: color, overflow: 'hidden' }}>
      {children}
    </Animated.View>
  );
};

// ── Animated Category Fill ───────────────────────────────────────────────────
const AnimatedCategoryFill = ({ pct, color, delay = 0 }) => {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTimeout(() => {
      Animated.timing(widthAnim, {
        toValue: pct,
        duration: 1000,
        useNativeDriver: false,
      }).start();
    }, delay);
  }, [pct]);

  const interpolatedWidth = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={{ height: '100%', width: interpolatedWidth, backgroundColor: color, borderRadius: 4 }} />
  );
};

const InsightsScreen = () => {
  const { theme, isDark } = useTheme();
  const { subscriptions } = useSubscriptions();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const totalMonthly = getTotalMonthly(subscriptions);
  const totalYearly = getTotalYearly(subscriptions);
  const categorySpend = getCategorySpend(subscriptions);
  const maxCategorySpend = Math.max(...categorySpend.map((c) => c.amount), 1);

  const last3Months = totalMonthly * 3;
  const avgPerSub = subscriptions.length > 0 ? Math.round(totalMonthly / subscriptions.length) : 0;

  const monthlyData = [
    { month: 'NOV', amount: Math.round(totalMonthly * 0.85) },
    { month: 'DEC', amount: Math.round(totalMonthly * 0.9) },
    { month: 'JAN', amount: Math.round(totalMonthly * 1.05) },
    { month: 'FEB', amount: Math.round(totalMonthly * 0.95) },
    { month: 'MAR', amount: Math.round(totalMonthly * 1.1) },
    { month: 'APR', amount: totalMonthly },
  ];
  const maxMonthly = Math.max(...monthlyData.map((m) => m.amount), 1);

  const styles = makeStyles(theme, isDark);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* ── Page Header ──────────────────────────── */}
          <View style={styles.pageHeader}>
            <Text style={styles.sysLabel}>◈ ANALYTICS MODULE</Text>
            <Text style={styles.heading}>DATA INSIGHTS</Text>
            <View style={styles.headingUnderline} />
          </View>

          {/* ── Neural Tip Card ───────────────────────── */}
          <View style={styles.smartCard}>
            <View style={styles.smartLeft}>
              <Text style={styles.smartSymbol}>AI</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.smartTitle}>◈ NEURAL TIP</Text>
              <Text style={styles.smartMsg}>
                You spent {formatCurrency(last3Months)} in the last 3 months —{' '}
                <Text style={{ fontWeight: '900', color: theme.neonCyan }}>
                  {formatCurrency(Math.round(totalYearly / 365))}/day
                </Text>
              </Text>
            </View>
          </View>

          {/* ── Key Stats Grid ───────────────────────── */}
          <View style={styles.statsGrid}>
            {[
              { symbol: '◈', value: formatCurrency(totalMonthly), label: 'MONTHLY TOTAL' },
              { symbol: '◉', value: formatCurrency(totalYearly), label: 'YEARLY EST.' },
              { symbol: '▲', value: formatCurrency(avgPerSub), label: 'AVG PER SUB' },
              { symbol: '■', value: `${subscriptions.length}`, label: 'TOTAL ACTIVE' },
            ].map((stat, i) => (
              <View key={i} style={[styles.statBox, { borderColor: NEON_COLORS[i] + '30' }]}>
                <View style={[styles.statIconBadge, { borderColor: NEON_COLORS[i] + '40' }]}>
                  <Text style={[styles.statIcon, { color: NEON_COLORS[i] }]}>{stat.symbol}</Text>
                </View>
                <Text style={[styles.statValue, { color: NEON_COLORS[i] }]}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>

          {/* ── Monthly Trend Bar Chart ───────────────── */}
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={styles.chartSysLabel}>◈ TIME SERIES</Text>
                <Text style={styles.chartTitle}>MONTHLY TREND</Text>
              </View>
              <View style={[styles.trendBadge, { borderColor: theme.neonGreen + '50' }]}>
                <Text style={[styles.trendText, { color: theme.neonGreen }]}>↑ LIVE</Text>
              </View>
            </View>

            {/* Y-axis guide lines */}
            <View style={styles.barChartWrapper}>
              {[100, 66, 33].map((pct) => (
                <View
                  key={pct}
                  style={[styles.gridLine, { bottom: `${pct}%`, borderColor: theme.cardBorder }]}
                />
              ))}
              <View style={styles.barChart}>
                {monthlyData.map((d, i) => {
                  const barH = Math.max(8, Math.round((d.amount / maxMonthly) * 110));
                  const isLatest = i === monthlyData.length - 1;
                  const barColor = isLatest ? theme.neonCyan : theme.textMuted + '50';
                  return (
                    <View key={d.month} style={styles.barGroup}>
                      {isLatest && (
                        <Text style={[styles.barValue, { color: theme.neonCyan }]}>
                          {formatCurrency(d.amount)}
                        </Text>
                      )}
                      <AnimatedBar height={barH} color={barColor} delay={i * 80}>
                        {isLatest && (
                          <View
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              height: 2,
                              backgroundColor: '#FFFFFF',
                              opacity: 0.4,
                            }}
                          />
                        )}
                      </AnimatedBar>
                      <Text style={[styles.barLabel, isLatest && { color: theme.neonCyan, fontWeight: '800' }]}>
                        {d.month}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>

          {/* ── Category Breakdown ────────────────────── */}
          {categorySpend.length > 0 && (
            <View style={styles.chartCard}>
              <Text style={styles.chartSysLabel}>◈ BREAKDOWN</Text>
              <Text style={styles.chartTitle}>CATEGORY MATRIX</Text>
              <View style={styles.categoryList}>
                {categorySpend.map((c, i) => {
                  const pct = Math.round((c.amount / totalMonthly) * 100) || 0;
                  const barColor = NEON_COLORS[i % NEON_COLORS.length];
                  const trackPct = Math.round((c.amount / maxCategorySpend) * 100);
                  return (
                    <View key={c.category} style={styles.categoryRow}>
                      <View style={styles.categoryInfo}>
                        <View style={[styles.categoryDot, { backgroundColor: barColor, shadowColor: barColor }]} />
                        <Text style={styles.categoryName}>{c.category.toUpperCase()}</Text>
                        <Text style={[styles.categoryPct, { color: barColor }]}>{pct}%</Text>
                        <Text style={styles.categoryAmount}>{formatCurrency(c.amount)}/mo</Text>
                      </View>
                      <View style={styles.categoryTrack}>
                        <AnimatedCategoryFill pct={trackPct} color={barColor} delay={i * 100} />
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* ── Top Spend ────────────────────────────── */}
          {subscriptions.length > 0 && (
            <View style={styles.chartCard}>
              <Text style={styles.chartSysLabel}>◈ RANKED</Text>
              <Text style={styles.chartTitle}>TOP SPEND NODES</Text>
              {[...subscriptions]
                .sort(
                  (a, b) =>
                    getMonthlyEquivalent(b.price, b.cycle) - getMonthlyEquivalent(a.price, a.cycle)
                )
                .map((sub, i) => {
                  const monthly = getMonthlyEquivalent(sub.price, sub.cycle);
                  const pct = Math.round((monthly / totalMonthly) * 100) || 0;
                  return (
                    <View key={sub.id} style={styles.spendRow}>
                      <View style={[styles.spendRank, { borderColor: sub.color + '40' }]}>
                        <Text style={[styles.spendRankText, { color: sub.color }]}>
                          {String(i + 1).padStart(2, '0')}
                        </Text>
                      </View>
                      <View style={[styles.spendIcon, { backgroundColor: sub.colorLight, borderColor: sub.color + '40' }]}>
                        <Text style={{ fontSize: 16 }}>{sub.icon}</Text>
                      </View>
                      <View style={styles.spendInfo}>
                        <View style={styles.spendTop}>
                          <Text style={styles.spendName}>{sub.name.toUpperCase()}</Text>
                          <Text style={[styles.spendAmount, { color: sub.color }]}>
                            {formatCurrency(monthly)}/MO
                          </Text>
                        </View>
                        <View style={styles.spendBarTrack}>
                          <AnimatedCategoryFill pct={pct} color={sub.color} delay={i * 80} />
                        </View>
                        <Text style={styles.spendPct}>{pct}% OF TOTAL</Text>
                      </View>
                    </View>
                  );
                })}
            </View>
          )}

          {/* ── Projection Card ───────────────────────── */}
          <View style={[styles.projectionCard, { borderColor: theme.neonCyan + '40' }]}>
            {/* Animated corner decorations */}
            <View style={[styles.projCornerTL, { borderColor: theme.neonCyan }]} />
            <View style={[styles.projCornerBR, { borderColor: theme.neonCyan }]} />

            <Text style={[styles.projSymbol, { color: theme.neonCyan }]}>◎</Text>
            <Text style={[styles.projSysLabel, { color: theme.neonCyan + 'AA' }]}>◈ ANNUAL PROJECTION</Text>
            <Text style={[styles.projAmount, { color: theme.neonCyan }]}>{formatCurrency(totalYearly)}</Text>
            <View style={[styles.projDivider, { backgroundColor: theme.neonCyan + '40' }]} />
            <Text style={[styles.projSub, { color: theme.textSecondary }]}>
              Switch to annual plans to save up to{' '}
              <Text style={{ fontWeight: '900', color: theme.neonGreen }}>
                {formatCurrency(Math.round(totalYearly * 0.15))}
              </Text>
              {' '}per year
            </Text>
          </View>

        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const makeStyles = (theme, isDark) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.background },
    content: { padding: spacing.base, paddingBottom: 110 },

    // ── Header ─────────────────────────────────
    pageHeader: { marginTop: spacing.sm, marginBottom: spacing.lg },
    sysLabel: {
      fontSize: 9,
      color: theme.neonCyan,
      letterSpacing: 3,
      fontWeight: '700',
      marginBottom: 4,
    },
    heading: {
      fontSize: 28,
      fontWeight: '900',
      color: theme.text,
      letterSpacing: 3,
    },
    headingUnderline: {
      height: 2,
      width: 50,
      backgroundColor: theme.neonCyan,
      marginTop: 6,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 6,
    },

    // ── Smart card ─────────────────────────────
    smartCard: {
      flexDirection: 'row',
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
      borderRadius: radius.md,
      padding: spacing.base,
      marginBottom: spacing.base,
      borderWidth: 1,
      borderColor: theme.neonCyan + '30',
      alignItems: 'center',
      gap: spacing.md,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.15,
      shadowRadius: 10,
      elevation: 4,
    },
    smartLeft: {
      width: 44,
      height: 44,
      borderRadius: radius.sm,
      backgroundColor: theme.accentLight,
      borderWidth: 1,
      borderColor: theme.neonCyan + '40',
      alignItems: 'center',
      justifyContent: 'center',
    },
    smartSymbol: {
      fontSize: 13,
      fontWeight: '900',
      color: theme.neonCyan,
      letterSpacing: 1,
    },
    smartTitle: {
      fontSize: 9,
      fontWeight: '800',
      color: theme.neonCyan,
      marginBottom: 4,
      letterSpacing: 2,
    },
    smartMsg: {
      fontSize: typography.sizes.sm,
      color: theme.textSecondary,
      lineHeight: 19,
    },

    // ── Stats grid ─────────────────────────────
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      marginBottom: spacing.base,
    },
    statBox: {
      width: '47.5%',
      padding: spacing.base,
      borderRadius: radius.md,
      borderWidth: 1,
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
      shadowColor: theme.accent,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 2,
    },
    statIconBadge: {
      width: 34,
      height: 34,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.sm,
      borderWidth: 1,
      backgroundColor: 'transparent',
    },
    statIcon: { fontSize: 14, fontWeight: '900' },
    statValue: {
      fontSize: typography.sizes.lg,
      fontWeight: '900',
      marginBottom: 2,
      letterSpacing: -0.5,
    },
    statLabel: {
      fontSize: 9,
      color: theme.textMuted,
      fontWeight: '700',
      letterSpacing: 1.5,
    },

    // ── Chart card ─────────────────────────────
    chartCard: {
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
      borderRadius: radius.md,
      padding: spacing.base,
      marginBottom: spacing.base,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(0,212,255,0.12)' : theme.cardBorder,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 2,
    },
    chartHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: spacing.base,
    },
    chartSysLabel: {
      fontSize: 9,
      fontWeight: '700',
      color: theme.neonCyan,
      letterSpacing: 2,
      marginBottom: 2,
    },
    chartTitle: {
      fontSize: 14,
      fontWeight: '900',
      color: theme.text,
      letterSpacing: 2,
    },
    trendBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: radius.sm,
      borderWidth: 1,
      backgroundColor: 'transparent',
    },
    trendText: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 1.5,
    },

    // ── Bar chart ──────────────────────────────
    barChartWrapper: {
      height: 140,
      position: 'relative',
    },
    gridLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 1,
      borderTopWidth: 1,
      borderStyle: 'dashed',
      opacity: 0.4,
    },
    barChart: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      height: '100%',
      paddingTop: spacing.lg,
    },
    barGroup: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 5,
    },
    barValue: {
      fontSize: 8,
      textAlign: 'center',
      fontWeight: '800',
      letterSpacing: 0.5,
    },
    barLabel: {
      fontSize: 9,
      color: theme.textMuted,
      fontWeight: '700',
      letterSpacing: 1,
    },

    // ── Category breakdown ──────────────────────
    categoryList: { gap: spacing.md },
    categoryRow: {},
    categoryInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
      gap: 7,
    },
    categoryDot: {
      width: 8,
      height: 8,
      borderRadius: 2,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 4,
      elevation: 4,
    },
    categoryName: {
      flex: 1,
      fontSize: 10,
      color: theme.text,
      fontWeight: '700',
      letterSpacing: 1.5,
    },
    categoryPct: {
      fontSize: 10,
      fontWeight: '900',
      letterSpacing: 0.5,
    },
    categoryAmount: {
      fontSize: 10,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    categoryTrack: {
      height: 6,
      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : theme.backgroundSecondary,
      borderRadius: 3,
      overflow: 'hidden',
    },

    // ── Top spend ──────────────────────────────
    spendRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.md,
      gap: spacing.sm,
    },
    spendRank: {
      width: 32,
      height: 32,
      borderRadius: radius.sm,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    spendRankText: {
      fontSize: 10,
      fontWeight: '900',
      letterSpacing: 0.5,
    },
    spendIcon: {
      width: 38,
      height: 38,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
    },
    spendInfo: { flex: 1 },
    spendTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    spendName: {
      fontSize: 10,
      fontWeight: '800',
      color: theme.text,
      letterSpacing: 1.5,
    },
    spendAmount: {
      fontSize: 10,
      fontWeight: '900',
      letterSpacing: 0.5,
    },
    spendBarTrack: {
      height: 4,
      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : theme.backgroundSecondary,
      borderRadius: 2,
      overflow: 'hidden',
      marginBottom: 4,
    },
    spendPct: {
      fontSize: 9,
      color: theme.textMuted,
      fontWeight: '700',
      letterSpacing: 1,
    },

    // ── Projection card ─────────────────────────
    projectionCard: {
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
      borderRadius: radius.md,
      padding: spacing.xl,
      alignItems: 'center',
      marginBottom: spacing.base,
      overflow: 'hidden',
      borderWidth: 1,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
      elevation: 8,
    },
    projCornerTL: {
      position: 'absolute',
      top: 10,
      left: 10,
      width: 20,
      height: 20,
      borderTopWidth: 2,
      borderLeftWidth: 2,
      borderRadius: 2,
    },
    projCornerBR: {
      position: 'absolute',
      bottom: 10,
      right: 10,
      width: 20,
      height: 20,
      borderBottomWidth: 2,
      borderRightWidth: 2,
      borderRadius: 2,
    },
    projSymbol: {
      fontSize: 32,
      marginBottom: spacing.sm,
    },
    projSysLabel: {
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 3,
      marginBottom: spacing.sm,
    },
    projAmount: {
      fontSize: 46,
      fontWeight: '900',
      letterSpacing: -1,
      marginBottom: spacing.md,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 15,
      elevation: 8,
    },
    projDivider: {
      width: 60,
      height: 1.5,
      borderRadius: 1,
      marginBottom: spacing.md,
    },
    projSub: {
      fontSize: typography.sizes.sm,
      textAlign: 'center',
      lineHeight: 21,
      letterSpacing: 0.3,
    },
  });

export default InsightsScreen;
