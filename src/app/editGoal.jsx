import { View, Text, ScrollView, Pressable } from 'react-native'
import React, { useState } from 'react'
import { useUser } from '../context/UserContext'
import { useRouter } from 'expo-router';
import AppText from '../components/AppText';
import { Fonts, Colors } from '../constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import Radio from '../components/Radio';
import { updateUser } from '../repositories/userRepository';

export default function editGoal() {

    const {user, setUser} = useUser();
    const router = useRouter();

    const [editedUser, setEditedUser] = useState(user);

    if(!editedUser) {
        return (
            <></>
        );
    }

    const handleChange = (name, value) => {
        if (['age', 'weight', 'height'].includes(name)) {
            if (!/^\d*$/.test(value)) return;
        }

        setEditedUser(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSaveUser = async () => {
        console.log(editedUser);
        try {
            const newU = await updateUser(editedUser);
            setUser(newU);
            router.back();
        } catch (e) {
            console.error(e);
        }
    }

    return (
         <SafeAreaView style={{flex: 1, backgroundColor: 'white'}} edges={['bottom']}>
            <ScrollView contentContainerStyle={{padding: 15, flexDirection: 'row', flexWrap: 'wrap', gap:10}}
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode='never'>
                <AppText style={{fontFamily: Fonts.bold, fontSize: 22}}>Your goal</AppText>
                <Pressable hitSlop={10} onPress={() => handleChange('goal', -0.2)} style={{flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%'}}>
                    <Radio selected={editedUser.goal == "-0.2"}></Radio>
                    <AppText style={{fontSize: 18, fontFamily: Fonts.bold, color: Colors.darkGray}}>Lose weight</AppText>
                </Pressable>
                <Pressable hitSlop={10} onPress={() => handleChange('goal', 0.0)} style={{flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%'}}>
                    <Radio selected={editedUser.goal == "0.0"}></Radio>
                    <AppText style={{fontSize: 18, fontFamily: Fonts.bold, color: Colors.darkGray}}>Maintain</AppText>
                </Pressable>
                <Pressable hitSlop={10} onPress={() => handleChange('goal', 0.2)} style={{flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%'}}>
                    <Radio selected={editedUser.goal == "0.2"}></Radio>
                    <AppText style={{fontSize: 18, fontFamily: Fonts.bold, color: Colors.darkGray}}>Grow muscle</AppText>
                </Pressable>
                
                <Pressable onPress={handleSaveUser} style={{height: 60, backgroundColor: Colors.darkPrim, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 20, width: '100%'}}>
                    <AppText style={{fontFamily: Fonts.bold, color: 'white'}}>Save</AppText>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    )
}