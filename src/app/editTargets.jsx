import { View, Text, ScrollView, Pressable } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useUser } from '../context/UserContext'
import { useRouter } from 'expo-router';
import AppText from '../components/AppText';
import { Fonts, Colors } from '../constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import Radio from '../components/Radio';
import { updateUser, updateTargets } from '../repositories/userRepository';
import NamedInput from '../components/NamedInput';
import calculateTargets from '../utils/nutritionCalculator';
import { checkFloat, checkInt } from '../utils/checkNumericInput';

export default function editTargets() {

    const {user, setUser} = useUser();
    const router = useRouter();

    const [targets, setTargets] = useState();


    const handleChange = (name, value) => {
        if (['calories'].includes(name)) {
            if (!checkInt(value)) return;
        }

        if(['carbs', 'protein', 'fat'].includes(name)) {
            if(!checkFloat(value)) return;
        }

        setTargets(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const recountTarget = () => {
        setTargets(calculateTargets(user));
    }

    const handleSaveUser = async () => {
        console.log(targets);
        try {
            const newU = await updateTargets(user.local_id, targets);
            setUser(newU);
            router.back();
        } catch (e) {
            console.error(e);
        }
    }

    useEffect(() => {
        if(user && !targets) {
            setTargets({
                calories: user.calories,
                carbs: user.carbs,
                protein: user.protein,
                fat: user.fat
            });
        }
    }, [user])

    if(!targets) {
        return (
            <></>
        );
    }

    return (
         <SafeAreaView style={{flex: 1, backgroundColor: 'white'}} edges={['bottom']}>
            <ScrollView contentContainerStyle={{padding: 15, flexDirection: 'row', flexWrap: 'wrap', gap:0}}
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode='never'>
                <NamedInput containerStyle={{width: '100%'}} value={targets.calories} onChangeText={(value)=>handleChange('calories', value)} name="Calories" keyboardType="numeric"></NamedInput>
                <NamedInput containerStyle={{width: '100%'}} value={targets.carbs} onChangeText={(value)=>handleChange('carbs', value)} name="Carbs" keyboardType="numeric"></NamedInput>
                <NamedInput containerStyle={{width: '100%'}} value={targets.protein} onChangeText={(value)=>handleChange('protein', value)} name="Protein" keyboardType="numeric"></NamedInput>
                <NamedInput containerStyle={{width: '100%'}} value={targets.fat} onChangeText={(value)=>handleChange('fat', value)} name="Fat" keyboardType="numeric"></NamedInput>
                <Pressable onPress={recountTarget} style={{height: 60, backgroundColor: Colors.secondary, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 20, width: '100%'}}>
                    <AppText style={{fontFamily: Fonts.bold, color: 'white'}}>Recalculate targets</AppText>
                </Pressable>
                <Pressable onPress={handleSaveUser} style={{height: 60, backgroundColor: Colors.darkPrim, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 20, width: '100%'}}>
                    <AppText style={{fontFamily: Fonts.bold, color: 'white'}}>Save</AppText>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    )
}