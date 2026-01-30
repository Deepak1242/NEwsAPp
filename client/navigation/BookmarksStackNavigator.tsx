import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import BookmarksScreen from "@/screens/BookmarksScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type BookmarksStackParamList = {
  Bookmarks: undefined;
};

const Stack = createNativeStackNavigator<BookmarksStackParamList>();

export default function BookmarksStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Bookmarks"
        component={BookmarksScreen}
        options={{
          headerTitle: () => <HeaderTitle title="Bookmarks" />,
        }}
      />
    </Stack.Navigator>
  );
}
