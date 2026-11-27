import { Stack } from "expo-router";
import { NativeTabs } from "expo-router/build/native-tabs/NativeTabs.js";
import { Tabs,  } from "expo-router/build/ui/Tabs.js";
import '../icons';
import { useFonts } from 'expo-font';
import { Colors, Fonts } from "@/constants/theme";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect } from "react";
import {resetDatabase} from '../database/database'
import { UserProvider } from "../context/UserContext";
import { SQLiteProvider } from 'expo-sqlite';
import { View } from "react-native";
import { UsdaDatabaseProvider } from '../context/UsdaDatabaseContext';
import { OpenFoodFactsDatabaseProvider } from '../context/OpenFoodFactsDatabaseContext';
import { FoodSearchDatabaseProvider } from '../context/FoodSearchDatabaseProvider'

export default function RootLayout() {
	const [fontsLoaded] = useFonts({
		'inter-tight-regular': require('../../assets/fonts/InterTight-Regular.ttf'),
		'inter-tight-semiBold': require('../../assets/fonts/InterTight-SemiBold.ttf'),
		'inter-tight-bold': require('../../assets/fonts/InterTight-Bold.ttf'),
		'inter-tight-medium': require('../../assets/fonts/InterTight-Medium.ttf'),
	})

    return (

		<UsdaDatabaseProvider>
			<OpenFoodFactsDatabaseProvider>
				<FoodSearchDatabaseProvider>
					<UserProvider>
						<Stack
							screenOptions={{
								headerBackButtonDisplayMode: 'minimal',
								headerShadowVisible: false,
								headerTitleStyle: {
									fontFamily: Fonts.bold,
									fontSize: 22,					
								}
							}}>
							<Stack.Screen name="(tabs)" options={{ headerShown: false }}/>
							<Stack.Screen name="addFood" options={{ title: 'Create your food' }}/>
							<Stack.Screen name="foodDetails" options={{ title: 'Food details' }}/>
							<Stack.Screen name="logFood" options={{ title: 'Add to food diary' }}/>
							<Stack.Screen name="foodSelectList" options={{ title: 'Select food' }}/>
							<Stack.Screen name="foodRecordDetails" options={{ title: 'Food entry details' }}/>
							<Stack.Screen name="editUser" options={{ title: 'Edit your profile' }}/>
							<Stack.Screen name="editFood" options={{ title: 'Edit food' }}/>
							<Stack.Screen name="editFoodRecord" options={{ title: 'Edit entry' }}/>
							<Stack.Screen name="editGoal" options={{ title: 'Edit your goal' }}/>
							<Stack.Screen name="editTargets" options={{ title: 'Edit your targets' }}/>
							<Stack.Screen name="loginUser" options={{ headerShown: false }}/>
							<Stack.Screen name="createUserForm" options={{ headerShown: false }}/>
						</Stack>
					</UserProvider>
				</FoodSearchDatabaseProvider>
			</OpenFoodFactsDatabaseProvider>
		</UsdaDatabaseProvider>
    )
}
