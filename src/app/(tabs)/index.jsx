import { Text, View, StyleSheet, ScrollView } from "react-native";
import Svg, { Path } from 'react-native-svg';
import { useCallback, useEffect, useState } from "react";
import MiniCalendar from '../../components/MiniCalendar'
import { Colors, Fonts } from "@/constants/theme";
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import Circle from "react-native-svg";
import ProgressBar from '@/components/ProgressBar'
import AppText from "@/components/AppText";
import { GetFoodRecordsByDate } from '../../repositories/foodRecordRepository'
import { useFocusEffect } from "expo-router";
import EntryListByType from '../../components/EntryListByType'
import { useUser } from '../../context/UserContext'
import { useSQLiteContext } from "expo-sqlite";
import { useUsdaDatabase } from "@/context/UsdaDatabaseContext";
import { useOpenFoodFactsDatabase } from "@/context/OpenFoodFactsDatabaseContext";

export default function Index() {
	const [date, setDate] = useState(new Date());
	const foodTypes = ["Breakfast", "Lunch", "Dinner", "Snack"]
	const [foodRecords, setFoodRecords] = useState([])
	const [macros, setMacros] = useState();


	const { user } = useUser();

	const usdaDb = useUsdaDatabase();
	const openFoodFactsDb = useOpenFoodFactsDatabase();

	const handleGetFoodRecords = async () => {
		try {
			const formattedDate = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
			const foodRecords = await GetFoodRecordsByDate(formattedDate, usdaDb, openFoodFactsDb);
			console.log(foodRecords);
			setFoodRecords(foodRecords);
		} catch (e) {
			console.error(e);
		}
	}

	const getMacros = () => {
		if(foodRecords?.length > 0) {
			setMacros({
				kcal: foodRecords.reduce((sum, meal) => sum + meal.food.calories / 100 * meal.quantity, 0).toFixed(0),
				carbs: foodRecords.reduce((sum, meal) => sum + meal.food.carbohydrates / 100 * meal.quantity, 0).toFixed(1),
				protein: foodRecords.reduce((sum, meal) => sum + meal.food.protein / 100 * meal.quantity, 0).toFixed(1),
				fat: foodRecords.reduce((sum, meal) => sum + meal.food.fat / 100 * meal.quantity, 0).toFixed(1),
			})
		} else {
			setMacros({
				kcal: 0, carbs: 0, protein: 0, fat: 0
			})
		}
	}


	useFocusEffect(
		useCallback(() => {
			handleGetFoodRecords();
		}, [date])
	)

	useEffect(() => {
		getMacros();
	}, [foodRecords])

	

	if(!macros) {
		return (
			<></>
		)
	}

	return (
		user &&
		<ScrollView 
			style={{ backgroundColor: '#FFFFFF'}}
			bounces={false}
			overScrollMode='never'
			showsVerticalScrollIndicator={false}
		>
			<View style={{backgroundColor: Colors.primary, flexDirection: 'column', gap: 30, paddingBottom: 20}}>
				<MiniCalendar
					date={date}
					setDate={setDate}
				/>

				<View style={{width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 20,}}>
					<View>
						<AppText style={{fontSize: 26, fontFamily: Fonts.bold}}>{user.calories - macros.kcal}</AppText>
						<AppText>kcal left</AppText>
					</View>
					<AnimatedCircularProgress
					size={180}
					width={8}
					fill={(macros.kcal/user.calories * 100)}
					tintColor={Colors.secondary}
					onAnimationComplete={() => console.log('onAnimationComplete')}
					lineCap="round"
					rotation={0}
					backgroundColor="white" >
						{
							() => (
								<View style={{flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
									<AppText style={{fontSize: 36, fontFamily: Fonts.bold}}>
										{macros.kcal}
									</AppText>
									<AppText>
										kcal eaten
									</AppText>
								</View>
								
							)
						}
					</AnimatedCircularProgress>
					<View>
						<AppText style={{fontSize: 26, fontFamily: Fonts.bold}}>{user.calories}</AppText>
						<AppText>kcal daily</AppText>
					</View>
				</View>
				<View style={{ flexDirection: 'row', width: '100%', alignItems: 'center', paddingHorizontal: 20, gap: 20}}>
					<View style={{flex: 1, flexDirection: 'column', alignItems: 'center', gap: 7}}>
						<AppText style={{fontSize: 16}}><AppText style={{fontFamily: Fonts.bold}}>{macros.carbs}</AppText>/{user.carbs} g</AppText>
						<ProgressBar value={macros.carbs} maxValue={user.carbs} outerStyle={{width: '100%'}}/>
						<AppText>Carbs</AppText>
					</View>
					<View style={{flex: 1, flexDirection: 'column', alignItems: 'center', gap: 7}}>
						<AppText style={{fontSize: 16}}><AppText style={{fontFamily: Fonts.bold}}>{macros.protein}</AppText>/{user.protein} g</AppText>
						<ProgressBar value={macros.protein} maxValue={user.protein} outerStyle={{width: '100%'}}/>
						<AppText>Protein</AppText>
					</View>
					<View style={{flex: 1, flexDirection: 'column', alignItems: 'center', gap: 7}}>
						<AppText style={{fontSize: 16}}><AppText style={{fontFamily: Fonts.bold}}>{macros.fat}</AppText>/{user.fat} g</AppText>
						<ProgressBar value={macros.fat} maxValue={user.fat} outerStyle={{width: '100%'}}/>
						<AppText>Fat</AppText>
					</View>
					
				</View>
			</View>
			<Svg
				width="100%"
				height={27}
				viewBox="0 0 428 27"
				preserveAspectRatio="none"
				style={{ top: 0, left: 0 }}
			>
				<Path d="M428 0L0 6.10352e-05C0 6.10352e-05 81 26.8366 214 26.8366C347 26.8366 428 0 428 0Z" fill="#D7FEAF"/>
			</Svg>

			<View style={{flexDirection: 'column', gap: 5, padding: 15, marginTop: 10}}>
				{
					foodTypes.map((type, index) => (
						<EntryListByType key={index} type={type} foodRecords={foodRecords}></EntryListByType>
					))
				}
			</View>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
