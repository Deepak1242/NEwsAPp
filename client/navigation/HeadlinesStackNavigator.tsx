import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HeadlinesScreen from "@/screens/HeadlinesScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type HeadlinesStackParamList = {
  Headlines: undefined;
};

const Stack = createNativeStackNavigator<HeadlinesStackParamList>();

export default function HeadlinesStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Headlines"
        component={HeadlinesScreen}
        options={{
          headerTitle: () => <HeaderTitle title="Headlines" />,
        }}
      />
    </Stack.Navigator>
  );
}
