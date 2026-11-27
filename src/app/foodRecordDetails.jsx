import { View, Text, ScrollView, Image, Pressable, StyleSheet, Alert } from 'react-native'
import React, { useCallback } from 'react'
import { GetFoodRecordById, DeleteFoodRecord } from '../repositories/foodRecordRepository';
import { useLocalSearchParams, useRouter, Stack, useFocusEffect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Colors, Fonts } from '../constants/theme';
import AppText from '../components/AppText';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import ProgressBar from '../components/ProgressBar'
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUsdaDatabase } from '../context/UsdaDatabaseContext'
import { useOpenFoodFactsDatabase } from '../context/OpenFoodFactsDatabaseContext';

export default function foodRecordDetails() {

    const router = useRouter();
    const [menuOpened, setMenuOpened] = useState(false);

    const { id } = useLocalSearchParams();
    const [foodRecord, setFoodRecord] = useState(null);

    const usdaDb = useUsdaDatabase();
    const openfoodfactsDb = useOpenFoodFactsDatabase();

    const handleGetFoodRecord = async () => {
        try {
            const food = await GetFoodRecordById(openfoodfactsDb, usdaDb, id);
            console.log("FOOD: ", food);
            setFoodRecord(food);
        } catch (e) {
            console.error(e);
        }
    }

    const handleMenu = () => {
        console.log('Menu pressed');
        setMenuOpened(!menuOpened);
    };

    const closeMenu = () => {
        setMenuOpened(false);
    }

    const deleteFood = async () => {
        console.log('deleting food');
        try {
            await DeleteFoodRecord(foodRecord.local_id);
            console.log("successful");
            router.back();
        } catch (e) {
            console.error(e);
        }
    }

    const handleDeleteAlert = () => {
        Alert.alert('Delete food entry', 'Are you sure you want to delete this entry?', [
            { text: 'No', style: 'cancel' },
            { text: 'Yes', onPress: deleteFood },
            
        ]);
    }

    useFocusEffect(
        useCallback(() => {
            if(id) {
                handleGetFoodRecord();
            }
        }, [id])
    );


    useEffect(() => {
        console.log(foodRecord);
    }, [foodRecord])

    if(!foodRecord) {
        return (
            <Text>Loading</Text>
        )
    }


    return (
        
        <>

        <Stack.Screen
            options={{
                headerRight: () => (
                    <Pressable onPress={handleMenu} hitSlop={30} style={{paddingHorizontal: 20, paddingVertical: 10}}>
                        <FontAwesomeIcon icon="ellipsis-vertical" size={20}/>
                    </Pressable>
                ),
            }}
        />

        {menuOpened && 
            <>
                <Pressable
                onPressIn={closeMenu}
                style={{position: 'absolute', opacity: 0, top: 0, bottom: 0, right: 0, left: 0, zIndex: 25}}
                >

                </Pressable>
                <View style={{backgroundColor: 'white', position: 'absolute', top: 0, right: 30, zIndex: 50, paddingHorizontal: 10, borderRadius: 15, borderWidth: 1, borderColor: Colors.darkElements}}>
                    <Pressable onPress={() => router.push({pathname: '/editFoodRecord', params: {id: id}})} style={{padding: 15, flexDirection: 'row', alignItems: 'center', gap: 10}}>
                        <FontAwesomeIcon icon="pen-to-square" size={18}></FontAwesomeIcon>
                        <AppText style={{fontFamily: Fonts.bold, color: Colors.darkGray, fontSize: 16}}>Edit entry</AppText>
                    </Pressable>
                    <View style={{height: 1, flex: 1, backgroundColor: Colors.darkElements, marginHorizontal: 10}}></View>
                    <Pressable onPress={handleDeleteAlert} style={{padding: 15, flexDirection: 'row', alignItems: 'center', gap: 10}}>
                        <FontAwesomeIcon icon="trash-can" size={18} color={Colors.darkRed}></FontAwesomeIcon>
                        <AppText style={{fontFamily: Fonts.bold, color: Colors.darkRed, fontSize: 16}}>Delete entry</AppText>
                    </Pressable>
                </View>
            </>
        }

        
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }} edges={['bottom']}>
            <ScrollView contentContainerStyle={{flexDirection: 'column', gap: 10, padding: 20, backgroundColor: 'white'}}
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode='never'>
                {
                    foodRecord.food.image_url ?
                    <View style={{backgroundColor: Colors.lightPrim, width: '100%', borderRadius: 25, height: 240, overflow: 'hidden'}}>
                        <Image source={{uri : foodRecord.food.image_url}} style={{ width: '100%', height: '100%'}} resizeMode="cover"></Image>
                    </View> :
                    <View style={{backgroundColor: '#efe7e7', width: '100%', borderRadius: 25, height: 120, overflow: 'hidden', position: 'relative'}}>
                        <View style={{height: 120, width: 120, borderRadius: '100%', backgroundColor: Colors.secondary, position: 'absolute', top: -50, right: -20}}></View>
                        <View style={{height: 100, width: 100, borderRadius: '100%', backgroundColor: Colors.lightsecondary, position: 'absolute', left: -10, top: 10}}></View>
                        <View style={{height: 80, width: 80, borderRadius: '100%', backgroundColor: Colors.darkPrim, position: 'absolute', left: 80, bottom: -40}}></View>
                    </View>
                }
                <View style={{alignItems: 'flex-start'}}>
                    <AppText style={{fontSize: 30, fontFamily: Fonts.bold}}>{foodRecord.food.name}</AppText>
                    <AppText style={{color: Colors.darkGray}}>{foodRecord.type} · {foodRecord.date} · {foodRecord.quantity} g</AppText>
                    <Pressable onPress={()=> router.push({pathname: "/foodDetails", params: {id: foodRecord.food_id, source: foodRecord.source}})} style={{paddingVertical: 8, paddingHorizontal: 12, backgroundColor: Colors.lightPrim, borderRadius: 20, marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 7}}>
                        <AppText style={styles.darkBold}>View food details</AppText>
                        <FontAwesomeIcon icon="chevron-right" color={Colors.darkGray}></FontAwesomeIcon>
                    </Pressable>
                </View>
                <View style={{backgroundColor: Colors.lightPrim, borderRadius: 25, width: '100%', flexDirection: 'row', padding: 15, marginVertical: 18, alignItems: 'center'}}>
                    <View style={{flex: 1, flexDirection: 'column'}}>
                        <AppText style={{fontFamily: Fonts.bold, color: Colors.darkGray, marginLeft: 5}}>ENERGY</AppText>
                        <AppText style={{fontFamily: Fonts.bold, fontSize: 45, margin: 0, padding: 0}}>{(foodRecord.food.calories / 100 * foodRecord.quantity).toFixed(0)}</AppText>
                        <AppText style={{color: Colors.darkGray, marginTop: -10, marginLeft: 5}}>kcal for {foodRecord.quantity} g</AppText>

                    </View>
                    <View style={{height: 70, width: 70, borderRadius: '100%', backgroundColor: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                        <FontAwesomeIcon icon="fire" size={30} color={Colors.secondary}/>
                    </View>
                </View>
                <View>
                    <AppText style={{fontFamily: Fonts.bold, fontSize: 24}}>Macronutrients</AppText>
                    <AppText style={{color: Colors.darkGray, marginBottom: 10}}>Nutritional breakdown for this meal</AppText>
                    <View style={{backgroundColor: Colors.elements, padding: 15, borderRadius: 15, gap: 10}}>
                        <View style={{flexDirection: 'row', gap: 10, alignItems: 'center'}}>
                            <View style={{height: 10, width: 10, borderRadius: '100%', backgroundColor: Colors.secondary}}></View>
                            <AppText style={styles.darkBold}>Carbs: {(foodRecord.food.carbohydrates / 100 * foodRecord.quantity).toFixed(1)} g</AppText>
                            <AppText>{((foodRecord.food.carbohydrates / 100 * foodRecord.quantity).toFixed(1) / 200 * 100).toFixed(2)}% of daily value (200 g)</AppText>
                        </View>
                        <ProgressBar value={foodRecord.food.carbohydrates / 100 * foodRecord.quantity} maxValue={200}></ProgressBar>
                    </View>
                    <View style={{backgroundColor: Colors.elements, padding: 15, borderRadius: 15, gap: 10, marginTop: 10}}>
                        <View style={{flexDirection: 'row', gap: 10, alignItems: 'center'}}>
                            <View style={{height: 10, width: 10, borderRadius: '100%', backgroundColor: Colors.darkPrim}}></View>
                            <AppText style={styles.darkBold}>Protein: {(foodRecord.food.protein / 100 * foodRecord.quantity).toFixed(1)} g</AppText>
                            <AppText>{((foodRecord.food.protein / 100 * foodRecord.quantity).toFixed(1) / 100 * 100).toFixed(2)}% of daily value (100 g)</AppText>
                        </View>
                        <ProgressBar value={foodRecord.food.protein / 100 * foodRecord.quantity} maxValue={100}></ProgressBar>
                    </View>
                    <View style={{backgroundColor: Colors.elements, padding: 15, borderRadius: 15, gap: 10, marginTop: 10}}>
                        <View style={{flexDirection: 'row', gap: 10, alignItems: 'center'}}>
                            <View style={{height: 10, width: 10, borderRadius: '100%', backgroundColor: Colors.lightPrim}}></View>
                            <AppText style={styles.darkBold}>Fat: {(foodRecord.food.fat / 100 * foodRecord.quantity).toFixed(1)} g</AppText>
                            <AppText>{((foodRecord.food.fat / 100 * foodRecord.quantity).toFixed(1) / 50 * 100).toFixed(2)}% of daily value (50 g)</AppText>
                        </View>
                        <ProgressBar value={foodRecord.food.fat / 100 * foodRecord.quantity} maxValue={50}></ProgressBar>
                    </View>
                </View>
                
            </ScrollView>
        </SafeAreaView> 
        </>
        
    )
}

const styles = StyleSheet.create({
    darkBold: {
        fontFamily: Fonts.bold,
        color: Colors.darkGray
    }
})