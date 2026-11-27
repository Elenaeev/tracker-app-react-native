import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from 'react-native'
import React from 'react'
import { useUser } from '../context/UserContext'
import { SafeAreaView } from 'react-native-safe-area-context';
import NamedInput from '../components/NamedInput'
import { useState } from 'react';
import AppText from '../components/AppText';
import { Fonts, Colors } from '../constants/theme';
import Radio from '../components/Radio';
import { updateUser } from '../repositories/userRepository';
import { useRouter } from 'expo-router';

export default function editUser() {
    const { user, setUser } = useUser();
    const [editedUser, setEditedUser] = useState(user);
    const router = useRouter();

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

    const handleDeleteUser = () => {

    }

    const handleDeleteAlert = () => {
        Alert.alert('Delete food', 'Are you sure you want to permanently delete your profile?', [
            { text: 'No', style: 'cancel' },
            { text: 'Yes', onPress: handleDeleteUser },
        ]);
    }

    if(!editedUser) {
        return <></>
    }

    return (
        <SafeAreaView style={{flex: 1, backgroundColor: 'white'}} edges={['bottom']}>
            <ScrollView contentContainerStyle={{padding: 15, flexDirection: 'row', flexWrap: 'wrap', gap:10}}
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode='never'>
                <AppText style={{fontFamily: Fonts.bold, fontSize: 22}}>General information</AppText>
                <NamedInput containerStyle={{width: '100%'}} value={editedUser.name} onChangeText={(value)=>handleChange('name', value)} name="Name"></NamedInput>
                <NamedInput containerStyle={{width: '48%'}} value={editedUser.age} onChangeText={(value)=>handleChange('age', value)} name="Age" keyboardType="numeric"></NamedInput>
                <NamedInput containerStyle={{width: '48%'}} value={editedUser.weight} onChangeText={(value)=>handleChange('weight', value)} name="Weight" keyboardType="numeric"></NamedInput>
                <NamedInput containerStyle={{width: '48%'}} value={editedUser.start_weight} onChangeText={(value)=>handleChange('start_weight', value)} name="Start weight" keyboardType="numeric"></NamedInput>
                <NamedInput containerStyle={{width: '48%'}} value={editedUser.height} onChangeText={(value)=>handleChange('height', value)} name="Height" keyboardType="numeric"></NamedInput>
                <AppText style={{fontFamily: Fonts.bold, fontSize: 22}}>Your sex</AppText>
                <Pressable hitSlop={10} onPress={() => handleChange('gender', 'Female')} style={{flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%'}}>
                    <Radio selected={editedUser.gender == "Female"}></Radio>
                    <AppText style={{fontSize: 18, fontFamily: Fonts.bold, color: Colors.darkGray}}>Female</AppText>
                </Pressable>
                <Pressable hitSlop={10} onPress={() => handleChange('gender', 'Male')} style={{flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%'}}>
                    <Radio selected={editedUser.gender == "Male"}></Radio>
                    <AppText style={{fontSize: 18, fontFamily: Fonts.bold, color: Colors.darkGray}}>Male</AppText>
                </Pressable>
                <AppText style={{fontFamily: Fonts.bold, fontSize: 22}}>Your activity level</AppText>
                <Pressable hitSlop={10} onPress={() => handleChange('activity_level', "1.2")} style={{flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%', flexWrap: 'wrap'}}>
                    <Radio selected={editedUser.activity_level == "1.2"}></Radio>
                    <AppText style={{fontSize: 18, fontFamily: Fonts.bold, color: Colors.darkGray}}>Sedentary</AppText>
                    <AppText style={{width: '100%', paddingLeft: 40, marginTop: -20}}>
                        Mostly sitting, little exercise
                    </AppText>
                </Pressable>
                <Pressable hitSlop={10} onPress={() => handleChange('activity_level', "1.375")} style={{flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%', flexWrap: 'wrap', marginTop: 10}}>
                    <Radio selected={editedUser.activity_level == "1.375"}></Radio>
                    <AppText style={{fontSize: 18, fontFamily: Fonts.bold, color: Colors.darkGray}}>Lightly active</AppText>
                    <AppText style={{width: '100%', paddingLeft: 40, marginTop: -20}}>
                        Light exercise 1–3 days/week
                    </AppText>
                </Pressable>
                <Pressable hitSlop={10} onPress={() => handleChange('activity_level', "1.55")} style={{flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%', flexWrap: 'wrap', marginTop: 10}}>
                    <Radio selected={editedUser.activity_level == "1.55"}></Radio>
                    <AppText style={{fontSize: 18, fontFamily: Fonts.bold, color: Colors.darkGray}}>Moderately active</AppText>
                    <AppText style={{width: '100%', paddingLeft: 40, marginTop: -20}}>
                        Moderate exercise 3–5 days/week
                    </AppText>
                </Pressable>
                <Pressable hitSlop={10} onPress={() => handleChange('activity_level', "1.725")} style={{flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%', flexWrap: 'wrap', marginTop: 10}}>
                    <Radio selected={editedUser.activity_level == "1.725"}></Radio>
                    <AppText style={{fontSize: 18, fontFamily: Fonts.bold, color: Colors.darkGray}}>Very active</AppText>
                    <AppText style={{width: '100%', paddingLeft: 40, marginTop: -20}}>
                        Hard exercise 6–7 days/week
                    </AppText>
                </Pressable>
                <Pressable hitSlop={10} onPress={() => handleChange('activity_level', "1.9")} style={{flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%', flexWrap: 'wrap', marginTop: 10}}>
                    <Radio selected={editedUser.activity_level == "1.9"}></Radio>
                    <AppText style={{fontSize: 18, fontFamily: Fonts.bold, color: Colors.darkGray}}>Extra active</AppText>
                    <AppText style={{width: '100%', paddingLeft: 40, marginTop: -20}}>
                        Intense training or physical job
                    </AppText>
                </Pressable>
                <Pressable onPress={handleSaveUser} style={{height: 60, backgroundColor: Colors.darkPrim, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 20, width: '48%'}}>
                    <AppText style={{fontFamily: Fonts.bold, color: 'white'}}>Save</AppText>
                </Pressable>
                <Pressable onPress={handleDeleteAlert} style={{height: 60, backgroundColor: Colors.red, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 20, width: '48%'}}>
                    <AppText style={{fontFamily: Fonts.bold, color: 'white'}}>Delete profile</AppText>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
        
    )
}

