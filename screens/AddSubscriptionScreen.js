import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useSubscriptions } from '../utils/SubscriptionContext';
import { typography, spacing, radius } from '../theme/theme';
import { generateId } from '../utils/helpers';
import { categories } from '../data/mockData';

const ICONS = ['🎬', '🎵', '📦', '▶️', '📺', '☁️', '🎮', '📰', '💪', '🛠', '⭐', '🔐'];
const COLORS = [
  { color: '#FF2D6B', light: 'rgba(255,45,107,0.12)' },
  { color: '#00FFB3', light: 'rgba(0,255,179,0.10)' },
  { color: '#FF7A00', light: 'rgba(255,122,0,0.12)' },
  { color: '#00D4FF', light: 'rgba(0,212,255,0.10)' },
  { color: '#7B4FFF', light: 'rgba(123,79,255,0.12)' },
  { color: '#FFD700', light: 'rgba(255,215,0,0.12)' },
];

// ── Form Section ─────────────────────────────────────────────────────────────
const FormSection = ({ label, children, theme, isDark }) => (
  <View style={{ marginBottom: spacing.lg }}>
    <Text style={[formStyles.label, { color: theme.neonCyan }]}>{label}</Text>
    {children}
  </View>
);

const formStyles = StyleSheet.create({
  label: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2.5,
    marginBottom: spacing.sm,
  },
});

const AddSubscriptionScreen = ({ navigation }) => {
  const { theme, isDark } = useTheme();
  const { addSubscription } = useSubscriptions();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 12, useNativeDriver: true }),
    ]).start();
  }, []);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [cycle, setCycle] = useState('monthly');
  const [category, setCategory] = useState('Entertainment');
  const [nextBilling, setNextBilling] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('⭐');
  const [selectedColor, setSelectedColor] = useState(COLORS[4]);

  const handleAdd = () => {
    if (!name.trim()) return Alert.alert('MISSING FIELD', 'Please enter a subscription name.');
    if (!price.trim() || isNaN(parseFloat(price)))
      return Alert.alert('INVALID INPUT', 'Please enter a valid price.');
    if (!nextBilling.trim())
      return Alert.alert('MISSING FIELD', 'Please enter next billing date (YYYY-MM-DD).');
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(nextBilling))
      return Alert.alert('INVALID FORMAT', 'Please use the format YYYY-MM-DD.');

    const newSub = {
      id: generateId(),
      name: name.trim(),
      price: parseFloat(price),
      cycle,
      category,
      nextBilling,
      icon: selectedIcon,
      color: selectedColor.color,
      colorLight: selectedColor.light,
    };

    addSubscription(newSub);
    Alert.alert('◈ NODE ADDED', `${name} has been initialized in your subscription matrix.`, [
      { text: 'CONFIRM', onPress: () => navigation.goBack() },
    ]);
  };

  const dynamicStyles = makeStyles(theme, isDark);

  return (
    <SafeAreaView style={dynamicStyles.safe}>
      <ScrollView contentContainerStyle={dynamicStyles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* ── Header ───────────────────────────────── */}
          <View style={dynamicStyles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={dynamicStyles.backBtn}>
              <Text style={dynamicStyles.backBtnText}>‹ BACK</Text>
            </TouchableOpacity>
            <Text style={dynamicStyles.sysLabel}>◈ NEW NODE</Text>
            <Text style={dynamicStyles.heading}>ADD SUBSCRIPTION</Text>
            <View style={dynamicStyles.headingUnderline} />
          </View>

          {/* ── Live Preview Card ────────────────────── */}
          <View style={[dynamicStyles.previewCard, {
            borderColor: selectedColor.color + '60',
            backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
          }]}>
            {/* Corner accent */}
            <View style={[dynamicStyles.previewCornerTL, { borderColor: selectedColor.color }]} />
            <View style={[dynamicStyles.previewCornerBR, { borderColor: selectedColor.color }]} />

            <View style={[dynamicStyles.previewIconWrap, {
              backgroundColor: selectedColor.light,
              borderColor: selectedColor.color + '50',
            }]}>
              <Text style={dynamicStyles.previewIcon}>{selectedIcon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={dynamicStyles.previewName} numberOfLines={1}>
                {name || 'APP NAME'}
              </Text>
              <Text style={dynamicStyles.previewCategory}>{category.toUpperCase()}</Text>
            </View>
            <View style={dynamicStyles.previewPriceWrap}>
              <Text style={[dynamicStyles.previewPrice, {
                color: selectedColor.color,
                shadowColor: selectedColor.color,
              }]}>
                ₹{price || '0'}
              </Text>
              <Text style={[dynamicStyles.previewCycle, { color: selectedColor.color + '99' }]}>
                /{cycle === 'monthly' ? 'MO' : 'YR'}
              </Text>
            </View>
          </View>

          {/* ── Form Fields ──────────────────────────── */}
          <FormSection label="◈ SUBSCRIPTION NAME *" theme={theme} isDark={isDark}>
            <TextInput
              style={[dynamicStyles.input, {
                backgroundColor: isDark ? 'rgba(7,11,26,0.8)' : theme.inputBg,
                borderColor: theme.neonCyan + '30',
                color: theme.text,
              }]}
              placeholder="e.g. Netflix, Spotify, Prime..."
              placeholderTextColor={theme.textMuted}
              value={name}
              onChangeText={setName}
            />
          </FormSection>

          <FormSection label="◈ PRICE (₹) *" theme={theme} isDark={isDark}>
            <TextInput
              style={[dynamicStyles.input, {
                backgroundColor: isDark ? 'rgba(7,11,26,0.8)' : theme.inputBg,
                borderColor: theme.neonCyan + '30',
                color: theme.text,
              }]}
              placeholder="e.g. 649"
              placeholderTextColor={theme.textMuted}
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
            />
          </FormSection>

          <FormSection label="◈ BILLING CYCLE" theme={theme} isDark={isDark}>
            <View style={dynamicStyles.toggleRow}>
              {['monthly', 'yearly'].map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    dynamicStyles.toggleBtn,
                    {
                      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
                      borderColor: cycle === c ? theme.neonCyan : theme.neonCyan + '20',
                    },
                    cycle === c && {
                      shadowColor: theme.neonCyan,
                      shadowOffset: { width: 0, height: 0 },
                      shadowOpacity: 0.3,
                      shadowRadius: 8,
                    },
                  ]}
                  onPress={() => setCycle(c)}
                >
                  <Text style={dynamicStyles.toggleBtnIcon}>
                    {c === 'monthly' ? '◎' : '◈'}
                  </Text>
                  <Text style={[dynamicStyles.toggleBtnText, {
                    color: cycle === c ? theme.neonCyan : theme.textSecondary,
                  }]}>
                    {c.toUpperCase()}
                  </Text>
                  {c === 'yearly' && (
                    <View style={[dynamicStyles.saveBadge, { borderColor: theme.neonGreen + '50' }]}>
                      <Text style={[dynamicStyles.saveText, { color: theme.neonGreen }]}>-15%</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </FormSection>

          <FormSection label="◈ NEXT BILLING DATE *" theme={theme} isDark={isDark}>
            <TextInput
              style={[dynamicStyles.input, {
                backgroundColor: isDark ? 'rgba(7,11,26,0.8)' : theme.inputBg,
                borderColor: theme.neonCyan + '30',
                color: theme.text,
              }]}
              placeholder="YYYY-MM-DD (e.g. 2026-05-01)"
              placeholderTextColor={theme.textMuted}
              value={nextBilling}
              onChangeText={setNextBilling}
            />
          </FormSection>

          <FormSection label="◈ CATEGORY" theme={theme} isDark={isDark}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={dynamicStyles.chipRow}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      dynamicStyles.chip,
                      {
                        backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
                        borderColor: category === cat ? theme.neonCyan : theme.neonCyan + '20',
                      },
                      category === cat && {
                        shadowColor: theme.neonCyan,
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: 0.3,
                        shadowRadius: 6,
                      },
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={[dynamicStyles.chipText, {
                      color: category === cat ? theme.neonCyan : theme.textSecondary,
                    }]}>
                      {cat.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </FormSection>

          <FormSection label="◈ ICON NODE" theme={theme} isDark={isDark}>
            <View style={dynamicStyles.iconGrid}>
              {ICONS.map((ic) => (
                <TouchableOpacity
                  key={ic}
                  style={[
                    dynamicStyles.iconBtn,
                    {
                      borderColor: selectedIcon === ic ? theme.neonCyan : theme.neonCyan + '20',
                      backgroundColor: isDark
                        ? selectedIcon === ic ? theme.accentLight : 'rgba(13,18,37,0.95)'
                        : selectedIcon === ic ? theme.accentLight : theme.card,
                    },
                    selectedIcon === ic && {
                      shadowColor: theme.neonCyan,
                      shadowOffset: { width: 0, height: 0 },
                      shadowOpacity: 0.4,
                      shadowRadius: 8,
                    },
                  ]}
                  onPress={() => setSelectedIcon(ic)}
                >
                  <Text style={dynamicStyles.iconBtnText}>{ic}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </FormSection>

          <FormSection label="◈ ACCENT COLOR" theme={theme} isDark={isDark}>
            <View style={dynamicStyles.colorRow}>
              {COLORS.map((c) => (
                <TouchableOpacity
                  key={c.color}
                  style={[
                    dynamicStyles.colorBtn,
                    { backgroundColor: c.color },
                    selectedColor.color === c.color && {
                      shadowColor: c.color,
                      shadowOffset: { width: 0, height: 0 },
                      shadowOpacity: 0.9,
                      shadowRadius: 12,
                      elevation: 8,
                      transform: [{ scale: 1.2 }],
                    },
                  ]}
                  onPress={() => setSelectedColor(c)}
                >
                  {selectedColor.color === c.color && (
                    <Text style={{ color: '#fff', fontWeight: '900', fontSize: 14 }}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </FormSection>

          {/* ── Submit ───────────────────────────────── */}
          <TouchableOpacity
            style={dynamicStyles.addBtn}
            onPress={handleAdd}
            activeOpacity={0.8}
          >
            {/* Inner glow line */}
            <View style={dynamicStyles.addBtnGlow} />
            <Text style={dynamicStyles.addBtnText}>◈ INITIALIZE NODE</Text>
          </TouchableOpacity>

        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const makeStyles = (theme, isDark) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.background },
    content: { padding: spacing.base, paddingBottom: 120 },

    header: { marginTop: spacing.sm, marginBottom: spacing.xl },
    backBtn: { marginBottom: spacing.md },
    backBtnText: {
      fontSize: 11,
      color: theme.neonCyan,
      fontWeight: '800',
      letterSpacing: 2,
    },
    sysLabel: {
      fontSize: 9,
      color: theme.neonCyan,
      letterSpacing: 3,
      fontWeight: '700',
      marginBottom: 4,
    },
    heading: {
      fontSize: 26,
      fontWeight: '900',
      color: theme.text,
      letterSpacing: 3,
      marginBottom: 6,
    },
    headingUnderline: {
      height: 2,
      width: 50,
      backgroundColor: theme.neonCyan,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 6,
    },

    // ── Preview card ───────────────────────────
    previewCard: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: radius.md,
      padding: spacing.base,
      marginBottom: spacing.xl,
      borderWidth: 1.5,
      gap: spacing.md,
      overflow: 'hidden',
    },
    previewCornerTL: {
      position: 'absolute',
      top: 8,
      left: 8,
      width: 14,
      height: 14,
      borderTopWidth: 1.5,
      borderLeftWidth: 1.5,
      borderRadius: 2,
    },
    previewCornerBR: {
      position: 'absolute',
      bottom: 8,
      right: 8,
      width: 14,
      height: 14,
      borderBottomWidth: 1.5,
      borderRightWidth: 1.5,
      borderRadius: 2,
    },
    previewIconWrap: {
      width: 52,
      height: 52,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
    },
    previewIcon: { fontSize: 26 },
    previewName: {
      fontSize: 14,
      fontWeight: '900',
      color: theme.text,
      marginBottom: 2,
      letterSpacing: 1,
    },
    previewCategory: {
      fontSize: 9,
      color: theme.textMuted,
      letterSpacing: 1.5,
      fontWeight: '700',
    },
    previewPriceWrap: { alignItems: 'flex-end' },
    previewPrice: {
      fontSize: typography.sizes.xl,
      fontWeight: '900',
      letterSpacing: -0.5,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.7,
      shadowRadius: 8,
      elevation: 5,
    },
    previewCycle: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },

    // ── Input ──────────────────────────────────
    input: {
      borderWidth: 1,
      borderRadius: radius.sm,
      padding: spacing.base,
      fontSize: typography.sizes.base,
      letterSpacing: 0.5,
    },

    // ── Billing cycle toggle ────────────────────
    toggleRow: { flexDirection: 'row', gap: spacing.sm },
    toggleBtn: {
      flex: 1,
      padding: spacing.md,
      borderRadius: radius.sm,
      alignItems: 'center',
      borderWidth: 1,
      gap: 4,
    },
    toggleBtnIcon: { fontSize: 16, fontWeight: '700' },
    toggleBtnText: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.5,
    },
    saveBadge: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: radius.sm,
      borderWidth: 1,
    },
    saveText: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },

    // ── Category chips ─────────────────────────
    chipRow: { flexDirection: 'row', gap: spacing.sm },
    chip: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.sm,
      borderWidth: 1,
    },
    chipText: { fontSize: 9, fontWeight: '800', letterSpacing: 1.5 },

    // ── Icon grid ──────────────────────────────
    iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    iconBtn: {
      width: 52,
      height: 52,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
    },
    iconBtnText: { fontSize: 22 },

    // ── Color row ──────────────────────────────
    colorRow: { flexDirection: 'row', gap: spacing.md },
    colorBtn: {
      width: 42,
      height: 42,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },

    // ── Add button ─────────────────────────────
    addBtn: {
      borderWidth: 1.5,
      borderColor: theme.neonCyan,
      borderRadius: radius.sm,
      padding: spacing.base,
      alignItems: 'center',
      marginTop: spacing.base,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 16,
      elevation: 8,
      overflow: 'hidden',
      backgroundColor: isDark ? 'rgba(0,212,255,0.08)' : theme.accentLight,
    },
    addBtnGlow: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 1,
      backgroundColor: theme.neonCyan,
      opacity: 0.5,
    },
    addBtnText: {
      color: theme.neonCyan,
      fontSize: 13,
      fontWeight: '900',
      letterSpacing: 2.5,
    },
  });

export default AddSubscriptionScreen;
