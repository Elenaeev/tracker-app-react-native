import { View, Text, StyleSheet, Pressable } from 'react-native'
import React, { useEffect, useState } from 'react'
import { Colors, Fonts } from '@/constants/theme'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import AppText from './AppText'
import { getFoodById } from '../repositories/foodRepository'
import CollapsableContainer from '../components/CollapsibleContainer'
import { useRouter } from 'expo-router'

export default function EntryListByType({ type, foodRecords }) {
    const router = useRouter();
    const [expended, setExpended] = useState(false);
    const [foodRecordsWithType, setFoodRecordsWithType] = useState([]);

    const typeIcons = {
        Breakfast: "mug-saucer",
        Lunch: "bowl-food",
        Dinner: "fish",
        Snack: "cookie-bite"
    }


    const handleGetTyped = async () => {
        setFoodRecordsWithType([])
        foodRecords.forEach(async rec => {
            if(rec.type == type) {
                setFoodRecordsWithType(prev => [
                    ...prev,
                    rec
                ])
            }
        });
    }

    const toggleExpand = () => {
        setExpended(!expended);
    }

    useEffect(() => {
        if(foodRecords) {
            handleGetTyped();
        }
    }, [foodRecords])


    return (
        <View style={styles.container}>
            <Pressable onPress={toggleExpand} style={styles.title}>
                <FontAwesomeIcon icon={typeIcons[type]} color={Colors.darkElements} size={18}></FontAwesomeIcon>
                <AppText style={[styles.darkBold, {fontSize: 18, flex: 1}]}>{type}</AppText>
                <AppText style={styles.darkBold}>{foodRecordsWithType.reduce((sum, meal) => sum + (meal.food?.calories ?? 0) / 100 * meal.quantity, 0).toFixed(0)} kcal</AppText>
                <FontAwesomeIcon icon={expended ? "chevron-up" : "chevron-down"}></FontAwesomeIcon>
            </Pressable>
            <CollapsableContainer expanded={expended}>
                <View style={{width: '100%', flexDirection: 'column', paddingHorizontal: 15 }}>
                    <View style={styles.divider}></View>
                    <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around'}}>
                        <View style={{flexDirection: 'column', alignItems: 'center', paddingVertical: 10}}>
                            <AppText style={[styles.darkBold, {fontSize: 16}]}>Carbs:</AppText>
                            <AppText style={{fontSize: 16}}>{foodRecordsWithType.reduce((sum, meal) => sum + (meal.food?.carbohydrates ?? 0) / 100 * meal.quantity, 0).toFixed(1)} g</AppText>
                        </View>
                        <View style={{flexDirection: 'column', alignItems: 'center'}}>
                            <AppText style={[styles.darkBold, {fontSize: 16}]}>Protein:</AppText>
                            <AppText style={{fontSize: 16}}>{foodRecordsWithType.reduce((sum, meal) => sum + (meal.food?.protein ?? 0) / 100 * meal.quantity, 0).toFixed(1)} g</AppText>
                        </View>
                        <View style={{flexDirection: 'column', alignItems: 'center'}}>
                            <AppText style={[styles.darkBold, {fontSize: 16}]}>Fat:</AppText>
                            <AppText style={{fontSize: 16}}>{foodRecordsWithType.reduce((sum, meal) => sum + (meal.food?.fat ?? 0) / 100 * meal.quantity, 0).toFixed(1)} g</AppText>
                        </View>
                    </View>
                    {
                        foodRecordsWithType.map((meal, index) => (
                            <View key={index}>
                                <View style={styles.divider}></View>
                                <Pressable onPress={() => router.push({pathname: "/foodRecordDetails", params: { id: meal.local_id}})} style={{flexDirection: 'row', padding: 15}}>
                                    <AppText style={{fontSize: 16, flex: 1}}>{meal.food.name}</AppText>
                                    <AppText style={{fontSize: 16}}>{(meal.food.calories / 100 * meal.quantity).toFixed(0)} kcal</AppText>
                                </Pressable>
                            </View>
                        ))
                    }
                </View>
            </CollapsableContainer>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.elements,
        borderRadius: 12,
    },
    title: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
        flex: 1,
        padding: 18
    },
    darkBold: {
        fontFamily: Fonts.bold,
        color: Colors.darkGray
    },
    divider: {
        height: 2,
        width: '100%',
        backgroundColor: Colors.darkElements,
        opacity: 0.3
    }
})