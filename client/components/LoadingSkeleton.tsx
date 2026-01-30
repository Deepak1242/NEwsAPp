import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from "react-native-reanimated";

import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

function SkeletonBox({
  width = "100%",
  height = 20,
  borderRadius = BorderRadius.xs,
  style,
}: SkeletonProps) {
  const { theme } = useTheme();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.linear }),
      -1,
      false,
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 0.5, 1], [0.3, 0.6, 0.3]),
  }));

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: theme.backgroundSecondary,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function FeaturedCardSkeleton() {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.featuredCard,
        { backgroundColor: theme.backgroundDefault },
      ]}
    >
      <SkeletonBox height={240} borderRadius={0} />
    </View>
  );
}

export function ArticleCardSkeleton() {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.compactCard,
        { backgroundColor: theme.backgroundDefault },
      ]}
    >
      <View style={styles.compactContent}>
        <View style={styles.textContainer}>
          <SkeletonBox width={80} height={12} style={{ marginBottom: Spacing.sm }} />
          <SkeletonBox height={16} style={{ marginBottom: Spacing.xs }} />
          <SkeletonBox width="80%" height={16} style={{ marginBottom: Spacing.sm }} />
          <SkeletonBox width={120} height={12} />
        </View>
        <SkeletonBox width={88} height={88} borderRadius={BorderRadius.xs} />
      </View>
    </View>
  );
}

export function NewsListSkeleton() {
  return (
    <View>
      <FeaturedCardSkeleton />
      {[1, 2, 3, 4].map((i) => (
        <ArticleCardSkeleton key={i} />
      ))}
    </View>
  );
}

export function CategoryGridSkeleton() {
  const { theme } = useTheme();

  return (
    <View style={styles.categoryGrid}>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <View
          key={i}
          style={[
            styles.categoryCard,
            { backgroundColor: theme.backgroundDefault },
          ]}
        >
          <SkeletonBox width={56} height={56} borderRadius={BorderRadius.sm} style={{ marginBottom: Spacing.md }} />
          <SkeletonBox width={80} height={14} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  featuredCard: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    marginBottom: Spacing.lg,
  },
  compactCard: {
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  compactContent: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  categoryCard: {
    width: "46%",
    margin: "2%",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 120,
  },
});
