import { View, Text, ScrollView, Pressable, Modal, TouchableOpacity } from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useUser } from '../../context/UserContext'
import {Colors, Fonts} from '../../constants/theme'
import AppText from '../../components/AppText'
import { addWeighIn, deleteWeighIn, getLatestWeighIn, getWeightRecords, updateUser } from '../../repositories/userRepository'
import WeightChart from '../../components/WeightChart'
import { getWeightChartData } from '../../utils/getWeightChartData'
import WeightModal from '../../components/WeightModal'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'

export default function progress() {
	const {user, setUser} = useUser();
	const periods = ['1W', '1M', '3M', '1Y'];
	const [selectedPeriod, setSelectedPreiod] = useState('1W');
	const [chartData, setChartData] = useState();
	const [weightData, setWeightData] = useState();
	const [reset, setReset] = useState(true);
	const [weightModalVisible, setWeightModalVisible] = useState(false);
	const [selectedPoint, setSelectedPoint] = useState(null);


	const getWeighIns = async () => {
		try {
			const records = await getWeightRecords();
			console.log('records: ', records);
			setWeightData(records);
		} catch (e) {
			console.error(e);
		}
	}
	
	const saveWeighIn = async (weighIn) => {
		try {
			await addWeighIn(weighIn);
			const latest = await getLatestWeighIn();
			console.log('latest: ', latest);
			let u = {...user, weight: latest.weight};
			console.log(u);
			const newU = await updateUser(u);
			setUser(newU);
		} catch (e) {
			console.error(e);
		}
	}

	const deleteWeight = async (id) => {
		try {
			await deleteWeighIn(id);
			const latest = await getLatestWeighIn();
			console.log('latest: ', latest);
			if(latest) {
				let u = {...user, weight: latest.weight}
				const newU = await updateUser(u);
				setUser(newU);
			}
			
			await getWeighIns();
		} catch(e) {
			console.error(e);
		}
	}

	useEffect(() => {
		if(user) {
			console.log(user);
			getWeighIns();
			setReset(false);
		}
	}, [user])

	useEffect(() => {
		if(selectedPeriod && weightData) {
			console.log(getWeightChartData(weightData, selectedPeriod));
			setChartData(getWeightChartData(weightData, selectedPeriod));
		}
	}, [selectedPeriod, weightData])


	if(!user || !chartData || !weightData) {
		return (
			<Text>Loading...</Text>
		)
	}

    return (
		
		<ScrollView style={{flex: 1, backgroundColor: 'white'}} contentContainerStyle={{padding: 15, flexDirection: 'column', gap: 20}}>

			<WeightModal
				visible={weightModalVisible}
				onClose={() => setWeightModalVisible(false)}
				onSave={async (weight) => {
					await saveWeighIn(weight);
					await getWeighIns();
				}}
			/>
			<View style={{backgroundColor: Colors.elements, borderRadius: 15, height: 45, flex: 1, flexDirection: 'row', justifyContent: 'space-evenly', padding: 3}}>
				{
					periods.map((p, index) => (
						<Pressable key={index} onPress={() => setSelectedPreiod(p)} style={{backgroundColor: p == selectedPeriod ? Colors.lightPrim : Colors.elements, borderRadius: 12, height: '100%', flex: 1, justifyContent: 'center', alignItems: 'center'}}>
							<AppText style={{color: Colors.darkGray, fontFamily: Fonts.bold}}>{p}</AppText>
						</Pressable>
					))
				}
			</View>
			<View style={{backgroundColor: Colors.lightPrim, borderRadius: 20, padding: 15}}>
				<AppText style={{color: Colors.darkGray, fontFamily: Fonts.bold}}>Current weight</AppText>
				<AppText style={{fontFamily: Fonts.bold, fontSize: 40}}>
					{user.weight.toFixed(1)}
					<AppText style={{color: Colors.darkGray, fontFamily: Fonts.bold, fontSize: 16}}> kg</AppText>
				</AppText>
				<AppText style={{color: Colors.darkGray}}>Since starting · {user.start_weight} kg</AppText>
			</View>
			<View style={{width: '100%', paddingHorizontal: 25, padding: 15, borderRadius: 25, borderColor: Colors.darkElements, borderWidth: 1}}>
				<AppText style={{fontFamily: Fonts.bold, fontSize: 20}}>Weight trend</AppText>
				<WeightChart
				selectedPoint={selectedPoint}
				setSelectedPoint={setSelectedPoint}
				data={chartData}
				height={220}
				lineColor={Colors.darkPrim}
				showGrid={true}
				/>
			</View>
			<Pressable
				onPress={() => setWeightModalVisible(true)}
				style={{width: '100%', height: 55, backgroundColor: Colors.secondary, justifyContent: 'center', alignItems: 'center', borderRadius: 12}}
			>
				<AppText style={{fontFamily: Fonts.bold, color: 'white'}}>Add weight</AppText>
			</Pressable>
			<View style={{gap:10}}>
				<AppText style={{fontFamily: Fonts.bold, fontSize: 20}}>All weight records</AppText>
				{
					weightData.sort((a, b) => new Date(b.date) - new Date(a.date)).map((w, index) => (
						<View key={index} style={{backgroundColor: Colors.elements, borderRadius: 12, padding: 15, flexDirection: 'row', alignItems: 'center'}}>
							<View style={{flex: 1}}>
								<AppText style={{fontFamily: Fonts.bold, fontSize: 18}}>{w.weight} kg</AppText>
								<AppText>{w.date}</AppText>
							</View>
							<TouchableOpacity onPress={async () => {await deleteWeight(w.id), await getWeighIns();}} style={{backgroundColor: 'white', height: 40, width: 40, borderRadius: '100%', justifyContent: 'center', alignItems: 'center'}}>
								<FontAwesomeIcon icon="trash-can" color={Colors.red} size={18} />
							</TouchableOpacity>
						</View>
					))
				}
			</View>

		
		</ScrollView>
    )
}