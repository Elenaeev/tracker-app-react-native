import { View, Text, ScrollView, StyleSheet, Pressable, Image } from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Colors, Fonts } from '../constants/theme'
import AppText from '../components/AppText'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import DateTimePicker from '@react-native-community/datetimepicker';
import NamedInput from '../components/NamedInput'
import { height } from '@fortawesome/free-solid-svg-icons/faHouse'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { getFoodById } from '../repositories/foodRepository'
import { CreateFoodRecord, updateFoodRecord } from '../repositories/foodRecordRepository'
import { useUser } from '../context/UserContext'
import { getById } from '../database/usdaDatabase'
import { useSQLiteContext } from 'expo-sqlite'
import { useUsdaDatabase } from '../context/UsdaDatabaseContext'
import { useOpenFoodFactsDatabase } from '../context/OpenFoodFactsDatabaseContext'
import { GetFoodRecordById } from '../repositories/foodRecordRepository'
import { checkFloat } from '../utils/checkNumericInput'

export default function editFoodRecord() {

    const router = useRouter();
    const [typeSelected, setTypeSelected] = useState("Breakfast")
    const foodTypes = ["Breakfast", "Lunch", "Dinner", "Snack"]
    const typeIcons = {
        Breakfast: "mug-saucer",
        Lunch: "bowl-food",
        Dinner: "fish",
        Snack: "cookie-bite"
    }

    const {user} = useUser();

    const {id } = useLocalSearchParams();
    const [selectedFood, setSelectedFood] = useState();

    const [selectedUnit, setSelectedUnit] = useState('g')
    const [units, setUnits] = useState(['g'])

    const [date, setDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);
    
    const [amount, setAmount] = useState("");

    const [foodRecord, setFoodRecord] = useState();

    const usdaDb = useUsdaDatabase();
    const openfoodfactsDb = useOpenFoodFactsDatabase();

    const inputAmount = (value) => {
        if(!checkFloat(value)) return;
        if(value > 100000) {
            return;
        }
        setAmount(value);
    }

    const handleGetRecord = async () => {
        try {
            const food = await GetFoodRecordById(openfoodfactsDb, usdaDb, id);
            console.log("FOOD: ", food);
            setFoodRecord(food);
        } catch (e) {
            console.error(e);
        }
    }

    const handleGetFood = async () => {
        try {
            console.log(foodRecord.food_id, foodRecord.source);
            const result = await getFoodById(foodRecord.food_id, openfoodfactsDb, usdaDb, foodRecord.source);            
            console.log(result);
            setSelectedFood(result);
            if(result.default_serving_name && result.default_serving_weight_grams) {
                setUnits(prev => ([...prev, result.default_serving_name]))
            }
            
        } catch (e) {
            console.error(e);
        }
    }

    useEffect(() => {
        console.log(id);
        if(id) {
            handleGetRecord();
        } else {
            console.log("id is null :(");
        }
    }, [id])

    useEffect(() => {
        if(foodRecord) {
            handleGetFood();
            setAmount(foodRecord.quantity);
            setTypeSelected(foodRecord.type);
            setDate(new Date(`${foodRecord.date}T12:00:00`));
        }
    }, [foodRecord])

    if(!selectedFood) {
        return (
            <AppText>loading...</AppText>
        )
    }

    const calculateCalories = () => {
        if(selectedUnit == 'g') {
            return (selectedFood.calories / 100 * amount).toFixed(0);
        } else {
            return (selectedFood.calories / 100 * selectedFood.default_serving_weight_grams * amount).toFixed(0);
        }
    }

    const calculateCarbs = () => {
        if(selectedUnit == 'g') {
            return (selectedFood.carbohydrates / 100 * amount).toFixed(1);
        } else {
            return (selectedFood.carbohydrates / 100 * selectedFood.default_serving_weight_grams * amount).toFixed(1);
        }
    }

    const calculateProtein = () => {
        if(selectedUnit == 'g') {
            return (selectedFood.protein / 100 * amount).toFixed(1);
        } else {
            return (selectedFood.protein / 100 * selectedFood.default_serving_weight_grams * amount).toFixed(1);
        }
    }

    const calculateFat = () => {
        if(selectedUnit == 'g') {
            return (selectedFood.fat / 100 * amount).toFixed(1);
        } else {
            return (selectedFood.fat / 100 * selectedFood.default_serving_weight_grams * amount).toFixed(1);
        }
    }

    const handleAddMeal = async () => {
        const meal = {
            local_id: foodRecord.local_id,
            foodId: selectedFood.id,
            source: selectedFood.source,
            quantity: selectedUnit == 'g' ? Number(amount) : (Number(amount) * selectedFood.default_serving_weight_grams),
            date: [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-'),
            type: typeSelected
        }

        console.log(meal)
        try{
            await updateFoodRecord(meal);
            router.back();
        } catch (e) {
            console.error(e);
        }
    }

    return (
        <SafeAreaView style={{flex: 1, backgroundColor: 'white'}} edges={['bottom']}>
            <ScrollView
                contentContainerStyle={{flexDirection: 'column', gap: 10, padding: 20}}
                bounces={false}
                overScrollMode='never'
                showsVerticalScrollIndicator={false}
            >
                <View style={{flexDirection: 'row', padding: 10, borderWidth: 1, borderRadius: 20, borderColor: Colors.darkElements, gap: 10, alignItems: 'center'}}>
                    <View style={{height: 100, width: 100, borderWidth: 1, borderColor: Colors.darkElements, borderRadius: 12, backgroundColor: Colors.elements, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
                        {
                            selectedFood.image_url? 
                            <Image source={{uri: selectedFood.image_url}} style={{height: '100%', width: '100%'}} resizeMode='cover' ></Image> :
                            <FontAwesomeIcon icon="bowl-food" color={Colors.darkElements} size={18}></FontAwesomeIcon>
                        }
                    </View>
                    <View style={{flex: 1, flexDirection: 'column'}}>
                        <AppText style={{fontFamily: Fonts.bold, fontSize: 20}}>{selectedFood.name}</AppText>
                        <AppText style={{}}>
                            kcal: {selectedFood.calories} | carbs: {selectedFood.carbohydrates}  g 
                        </AppText>
                        <AppText>
                            protein: {selectedFood.protein} g | fat: {selectedFood.fat} g
                        </AppText>
                    </View>
                </View>
                <AppText style={styles.inputName}>MEAL TYPE</AppText>
                <View style={{flexDirection: 'row', gap: 5, width: '100%'}}>
                    {
                        foodTypes.map((type, index) => (
                            <Pressable
                                key={index}
                                onPress={() => setTypeSelected(type)}
                                style={[
                                    styles.type,
                                    {
                                        backgroundColor: type == typeSelected ? Colors.veryLightPrim : Colors.elements,
                                        borderColor: type == typeSelected ? Colors.darkPrim : Colors.darkElements
                                    }
                                    
                                ]}
                            >
                                {
                                    type == typeSelected && <FontAwesomeIcon icon={typeIcons[type]} color={Colors.darkPrim}/>
                                }
                                <AppText
                                    style={{
                                        color: type == typeSelected ? 'black' : Colors.darkGray,
                                        fontFamily: type == typeSelected ? Fonts.bold : Fonts.semiBold
                                    }}
                                >
                                    {type}
                                </AppText>
                            </Pressable>
                        ))
                    }
                </View>

                <AppText style={styles.inputName}>DATE</AppText>
                <Pressable onPress={() => setShowPicker(true)} style={[styles.container, {justifyContent: 'center'}]}>
                    <AppText style={{fontFamily: Fonts.semiBold, fontSize: 18}}>{date.toLocaleDateString('cs-CZ')}</AppText>
                    <FontAwesomeIcon icon="calendar" color={Colors.darkPrim}/>
                </Pressable>
                {showPicker && (
                    <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onValueChange={(event, selectedDate) => {
                        if (selectedDate) {
                            setDate(selectedDate);
                            setShowPicker(false);
                        }
                    }}
                    onDismiss={() => {
                        setShowPicker(false);
                    }}
                    />
                )}

                <View style={{flexDirection: 'row', gap:5, alignItems: 'flex-end'}}>
                    <NamedInput maxLength={6} keyboardType="numeric" value={amount} onChangeText={inputAmount} name="AMOUNT" style={{marginBottom: 5}} containerStyle={{flex: 1}}/>
                    {
                        units.map((unit, index) => (
                            <Pressable 
                                onPress={() => setSelectedUnit(unit)}
                                key={index}
                                style={unit == selectedUnit ? styles.unitSelected : styles.unitUnselected}
                            >
                                <AppText style={{color: unit == selectedUnit ? 'white' : Colors.darkGray, fontFamily: Fonts.bold}}>{unit} {selectedFood.default_serving_name == unit && `(${selectedFood.default_serving_weight_grams} g)`}</AppText>
                            </Pressable>
                        ))
                    }
                </View>

                <View style={{backgroundColor: Colors.lightPrim, borderRadius: 22, padding: 15, marginVertical: 15}}>
                    <AppText style={{color: Colors.darkGray, fontFamily: Fonts.bold}}>YOUR MEAL NUTRITION</AppText>
                    <AppText style={{fontSize: 32, fontFamily: Fonts.bold}}>{calculateCalories()}<AppText style={{fontSize: 16}}> kcal</AppText></AppText>
                    <View style={{flexDirection: 'row', gap: 10, marginTop: 15}}>
                        <View style={{backgroundColor: 'white', flexDirection: 'column', alignItems: 'center', borderRadius: 12, padding: 10, flex: 1, gap: 10}}>
                            <AppText style={{color: Colors.darkGray, fontFamily: Fonts.bold}}>CARBS</AppText>
                            <AppText style={{fontFamily: Fonts.bold, fontSize: 20}}>{calculateCarbs()} g</AppText>
                        </View>
                        <View style={{backgroundColor: 'white', flexDirection: 'column', alignItems: 'center', borderRadius: 12, padding: 10, flex: 1, gap: 10}}>
                            <AppText style={{color: Colors.darkGray, fontFamily: Fonts.bold}}>PROTEIN</AppText>
                            <AppText style={{fontFamily: Fonts.bold, fontSize: 20}}>{calculateProtein()} g</AppText>
                        </View>
                        <View style={{backgroundColor: 'white', flexDirection: 'column', alignItems: 'center', borderRadius: 12, padding: 10, flex: 1, gap: 10}}>
                            <AppText style={{color: Colors.darkGray, fontFamily: Fonts.bold}}>FAT</AppText>
                            <AppText style={{fontFamily: Fonts.bold, fontSize: 20}}>{calculateFat()} g</AppText>
                        </View>
                    </View>
                </View>

                <Pressable onPress={handleAddMeal} style={[styles.container, {borderWidth: 0, backgroundColor: Colors.secondary, justifyContent: 'center'}]}>
                    <AppText style={{fontFamily: Fonts.bold, color: 'white'}}>Add meal to diary</AppText>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    )
}

export const styles = StyleSheet.create({
    inputName : {
        color: Colors.darkGray,
        fontFamily: Fonts.bold,
        marginBottom: -5,
        marginTop: 5
    },
    type: {
        height: 50,
        borderWidth: 1,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 10,
        gap: 10,
        flexGrow: 1,
        flexBasis: 'auto',
    },
    container: {
        height: 55, 
        borderWidth: 1,
        borderColor: Colors.darkElements,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        gap: 15
    },
    unitSelected: {
        height: 55,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 15,
        backgroundColor: Colors.darkPrim,
        minWidth: 70,
        maxWidth: 180
    },
    unitUnselected: {
        height: 55,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 15,
        backgroundColor: Colors.elements,
        minWidth: 70,
        maxWidth: 180,
        borderWidth: 1,
        borderColor: Colors.darkElements,
    }
});