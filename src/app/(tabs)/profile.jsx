import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from 'react-native'
import React, { useEffect } from 'react'
import { useUser } from '../../context/UserContext'
import { SafeAreaView } from 'react-native-safe-area-context';
import {Colors, Fonts} from '../../constants/theme'
import AppText from '../../components/AppText'
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome'
import { useRouter } from 'expo-router';
import { Stack } from 'expo-router';
import { deleteUser } from '../../repositories/userRepository';
import { useFoodSearchDatabase } from '../../context/FoodSearchDatabaseProvider';


export default function profile() {

	const { user, setUser } = useUser();
	const router = useRouter();
	const {db: searchDb} = useFoodSearchDatabase();

	const valueToActivity = {
		1.2 : "Sedentary",
		1.375 : "Lightly active",
		1.55 : "Moderately active",
		1.725 : "Very active",
		1.9 : "Extra active"
	}

	const goals = {
        "-0.2" : {
            name: "Lose weight",
            icon: "weight-scale"
        },
        "0.0" : {
            name: "Maintain",
            icon: "scale-balanced"
        },
		"0" : {
            name: "Maintain",
            icon: "scale-balanced"
        },
        "0.2" : {
            name: "Grow muscles",
            icon: "dumbbell"
        }
	}

	function getInitials(name) {
		return name
			.trim()
			.split(/\s+/)
			.map(word => word[0].toUpperCase())
			.join('');
	}

	const handleDeleteUser = async () => {
		await deleteUser(searchDb);
		setUser(null);
		router.replace('/(tabs)');
	}

	const handleDeleteAlert = () => {
        Alert.alert('Delete Profile', 'Are you sure you want to delete your profile?', [
            { text: 'No', style: 'cancel' },
            { text: 'Yes', onPress: handleDeleteUser },
        ]);
    }

	useEffect(() => {
		if(user) {
			console.log(user);
		}
	}, [user])

	if(!user || !valueToActivity) {
		return (
			<Text>Loading...</Text>
		)
	}
    return (
		<>
			<Stack.Screen
				options={{
					headerRight: () => (
						<Pressable onPress={handleDeleteAlert} hitSlop={30} style={{paddingHorizontal: 20, paddingVertical: 10}}>
							<FontAwesomeIcon icon="trash-can" size={20}/>
						</Pressable>
					),
				}}
			/>
			<ScrollView 
			style={{flex: 1}} contentContainerStyle={{padding: 15, gap:15, backgroundColor: 'white', }}
			showsVerticalScrollIndicator={false}
			bounces={false}
			overScrollMode='never'
			>
				<View style={{backgroundColor: Colors.lightPrim, borderRadius: 22, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 20}}>
					<View style={{backgroundColor: 'white', height: 80, width: 80, borderRadius: '100%', alignItems: 'center', justifyContent: 'center'}}>
						<AppText style={{fontSize: 32, fontFamily: Fonts.bold, color: Colors.darkPrim}}>{getInitials(user.name)}</AppText>
					</View>
					<View style={{flexDirection: 'column', alignItems: 'flex-start'}}>
						<AppText style={{fontSize: 26, fontFamily: Fonts.bold}}>{user.name}</AppText>
						<Pressable onPress={() => router.push("/editUser")} hitSlop={10} style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
							<AppText style={[styles.darkBold, {fontSize: 16}]}>Edit profile</AppText>
							<FontAwesomeIcon icon="chevron-right"></FontAwesomeIcon>
						</Pressable>
					</View>
					
				</View>
				<View>
					<AppText style={[styles.darkBold, {fontSize: 22, marginLeft: 5}]}>Your details</AppText>
					<View style={{marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap:10}}>
						<View style={styles.detail}>
							<AppText style={{color: Colors.darkGray}}>Current weight</AppText>
							<AppText style={styles.mdBold}>{user.weight} kg</AppText>
						</View>
						<View style={styles.detail}>
							<AppText style={{color: Colors.darkGray}}>Starting weight</AppText>
							<AppText style={styles.mdBold}>{user.start_weight} kg</AppText>
						</View>
						<View style={styles.detail}>
							<AppText style={{color: Colors.darkGray}}>Height</AppText>
							<AppText style={styles.mdBold}>{user.height} cm</AppText>
						</View>
						<View style={styles.detail}>
							<AppText style={{color: Colors.darkGray}}>Age</AppText>
							<AppText style={styles.mdBold}>{user.age}</AppText>
						</View>
						<View style={styles.detail}>
							<AppText style={{color: Colors.darkGray}}>Sex</AppText>
							<AppText style={styles.mdBold}>{user.gender}</AppText>
						</View>
						<View style={styles.detail}>
							<AppText style={{color: Colors.darkGray}}>Activity level</AppText>
							<AppText style={styles.mdBold}>{valueToActivity[Number(user.activity_level)]}</AppText>
						</View>
					</View>
				</View>
				<View>
					<View style={{flexDirection: 'row', alignItems: 'center'}}>
						<AppText style={[styles.darkBold, {fontSize: 22, marginLeft: 5, flex: 1}]}>Your goal</AppText>
						<Pressable onPress={()=>router.push("/editGoal")} hitSlop={20} style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
							<AppText style={styles.darkBold}>Edit</AppText>
							<FontAwesomeIcon icon="pen-to-square" color={Colors.darkGray}/>
						</Pressable>
						
					</View>
					<View style={{marginTop: 10, backgroundColor: Colors.lightsecondary, flexDirection: 'row', gap: 15, padding: 20, borderRadius: 15, alignItems: 'center'}}>
						<FontAwesomeIcon icon={goals[user.goal]?.icon ?? "house"} color={Colors.secondary} size={22}/>
						<AppText style={[styles.mdBold]}>{goals[user.goal]?.name ?? user.goal}</AppText>
					</View>
				</View>
				<View>
					<View style={{flexDirection: 'row', alignItems: 'center'}}>
						<AppText style={[styles.darkBold, {fontSize: 22, marginLeft: 5, flex: 1}]}>Daily nutrition</AppText>
						<Pressable onPress={()=>router.push("/editTargets")} hitSlop={20} style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
							<AppText style={styles.darkBold}>Edit</AppText>
							<FontAwesomeIcon icon="pen-to-square" color={Colors.darkGray}/>
						</Pressable>
						
					</View>
					
					<View style={{marginTop: 10, backgroundColor: Colors.lightPrim, gap: 0, padding: 15, borderRadius: 15}}>
						<AppText style={styles.darkBold}>Daily calorie target</AppText>
						<AppText style={{fontFamily: Fonts.bold, fontSize: 36}}>{user.calories} <AppText style={{fontSize: 16}}>kcal/day</AppText></AppText>
					</View>
					<View style={{flexDirection: 'row', gap: 10, marginTop: 10}}>
						<View style={{backgroundColor: Colors.elements, borderRadius: 15, padding: 15, paddingVertical: 20, flex: 0.33}}>
							<AppText style={{color: Colors.darkGray}}>Carbs</AppText>
							<AppText style={styles.mdBold}>{user.carbs} g</AppText>
						</View>
						<View style={{backgroundColor: Colors.elements, borderRadius: 15, padding: 15, paddingVertical: 20, flex: 0.33}}>
							<AppText style={{color: Colors.darkGray}}>Protein</AppText>
							<AppText style={styles.mdBold}>{user.protein} g</AppText>
						</View>
						<View style={{backgroundColor: Colors.elements, borderRadius: 15, padding: 15, paddingVertical: 20, flex: 0.33}}>
							<AppText style={{color: Colors.darkGray}}>Fat</AppText>
							<AppText style={styles.mdBold}>{user.fat} g</AppText>
						</View>
					</View>
				</View>
			</ScrollView>
		</>
		
    )
}

const styles = StyleSheet.create({
	darkBold: {
		fontFamily: Fonts.bold,
		color: Colors.darkGray
	},
	mdBold: {
		fontFamily: Fonts.bold,
		fontSize: 18
	},
	md: {
		fontSize: 18
	},
	detail: {
		backgroundColor: Colors.elements,
		padding: 15,
		borderRadius: 15,
		width: '48%'
	}
})