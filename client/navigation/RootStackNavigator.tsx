import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import SearchScreen from "@/screens/SearchScreen";
import ArticleDetailScreen from "@/screens/ArticleDetailScreen";
import CategoryNewsScreen from "@/screens/CategoryNewsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import type { Article, NewsCategory } from "@/types/news";

export type RootStackParamList = {
  Main: undefined;
  Search: undefined;
  ArticleDetail: { article: Article };
  CategoryNews: { category: NewsCategory };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const categoryLabels: Record<NewsCategory, string> = {
  general: "General",
  business: "Business",
  technology: "Technology",
  sports: "Sports",
  entertainment: "Entertainment",
  health: "Health",
  science: "Science",
};

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();
  const opaqueScreenOptions = useScreenOptions({ transparent: false });

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Search"
        component={SearchScreen}
        options={{
          presentation: "fullScreenModal",
          headerShown: false,
          animation: "slide_from_bottom",
        }}
      />
      <Stack.Screen
        name="ArticleDetail"
        component={ArticleDetailScreen}
        options={({ route }) => ({
          ...opaqueScreenOptions,
          presentation: "card",
          headerTitle: route.params.article.source,
        })}
      />
      <Stack.Screen
        name="CategoryNews"
        component={CategoryNewsScreen}
        options={({ route }) => ({
          headerTitle: categoryLabels[route.params.category],
        })}
      />
    </Stack.Navigator>
  );
}
