import React, { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  StyleSheet,
  Image,
  Pressable,
  Switch,
  Linking,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, CategoryColors } from "@/constants/theme";

const SETTINGS_KEY = "@newshub_settings";

interface Settings {
  notificationsEnabled: boolean;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  
  const [settings, setSettings] = useState<Settings>({
    notificationsEnabled: false,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await AsyncStorage.getItem(SETTINGS_KEY);
      if (data) {
        setSettings(JSON.parse(data));
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  };

  const saveSettings = async (newSettings: Settings) => {
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error("Error saving settings:", error);
    }
  };

  const toggleNotifications = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    saveSettings({
      ...settings,
      notificationsEnabled: !settings.notificationsEnabled,
    });
  };

  const appVersion = Constants.expoConfig?.version || "1.0.0";

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileSection}>
        <View style={[styles.avatarContainer, Shadows.card]}>
          <Image
            source={require("../../assets/images/avatar-default.png")}
            style={styles.avatar}
            resizeMode="cover"
          />
        </View>
        <ThemedText style={[styles.userName, { color: theme.text }]}>
          News Reader
        </ThemedText>
        <ThemedText style={[styles.userSubtitle, { color: theme.textSecondary }]}>
          Stay informed, stay ahead
        </ThemedText>
      </View>

      <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Preferences
        </ThemedText>
        
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: `${CategoryColors.technology}15` },
              ]}
            >
              <Feather name="bell" size={18} color={CategoryColors.technology} />
            </View>
            <ThemedText style={[styles.settingLabel, { color: theme.text }]}>
              Notifications
            </ThemedText>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ false: theme.backgroundTertiary, true: theme.primary }}
            thumbColor="#FFFFFF"
            testID="notifications-toggle"
          />
        </View>
      </View>

      <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Categories
        </ThemedText>
        
        <View style={styles.categoriesGrid}>
          {Object.entries(CategoryColors).map(([name, color]) => (
            <View
              key={name}
              style={[styles.categoryChip, { backgroundColor: `${color}15` }]}
            >
              <View style={[styles.categoryDot, { backgroundColor: color }]} />
              <ThemedText style={[styles.categoryChipText, { color }]}>
                {name.charAt(0).toUpperCase() + name.slice(1)}
              </ThemedText>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          About
        </ThemedText>
        
        <View style={styles.aboutRow}>
          <ThemedText style={[styles.aboutLabel, { color: theme.text }]}>
            Version
          </ThemedText>
          <ThemedText style={[styles.aboutValue, { color: theme.textSecondary }]}>
            {appVersion}
          </ThemedText>
        </View>
        
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        
        <View style={styles.aboutRow}>
          <ThemedText style={[styles.aboutLabel, { color: theme.text }]}>
            Powered by
          </ThemedText>
          <ThemedText style={[styles.aboutValue, { color: theme.textSecondary }]}>
            MediaStack API
          </ThemedText>
        </View>
      </View>

      <ThemedText style={[styles.footer, { color: theme.textSecondary }]}>
        NewsHub delivers real-time news from trusted sources worldwide.
      </ThemedText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileSection: {
    alignItems: "center",
    marginBottom: Spacing["3xl"],
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: "hidden",
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  userName: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: Spacing.xs,
  },
  userSubtitle: {
    fontSize: 15,
  },
  section: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: Spacing.lg,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: Spacing.xs,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  aboutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  aboutLabel: {
    fontSize: 16,
  },
  aboutValue: {
    fontSize: 16,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: Spacing.sm,
  },
  footer: {
    fontSize: 13,
    textAlign: "center",
    marginTop: Spacing.lg,
    marginBottom: Spacing["2xl"],
    lineHeight: 20,
  },
});
