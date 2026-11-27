import { View, Text, Pressable, StyleSheet } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Colors, Fonts } from '../constants/theme'
import AppText from '../components/AppText'
import { height } from '@fortawesome/free-solid-svg-icons/faHouse'
import NamedInput from '../components/NamedInput'
import { useRouter } from 'expo-router'

export default function loginUser() {

    const router = useRouter();

    return (
        <SafeAreaView style={{flex: 1, backgroundColor: Colors.grayPink, position: 'relative', padding: 20, justifyContent: 'center',}} edges={['bottom', 'top']}>
            <View style={{height: 250, width: 250, borderRadius: '100%', backgroundColor: Colors.secondary, position: 'absolute', top: -30, right: -20}}></View>
            <View style={{height: 200, width: 200, borderRadius: '100%', backgroundColor: Colors.lightsecondary, position: 'absolute', left: -50, bottom: 200}}></View>
            <View style={{height: 150, width: 150, borderRadius: '100%', backgroundColor: Colors.darkPrim, position: 'absolute', right: -30, bottom: 100}}></View>
            <View style={{backgroundColor: 'white', borderRadius: 30, width: '100%', height: 700, padding: 25, justifyContent: 'center', alignItems: 'center', gap: 15}}>
                <AppText style={{fontSize: 32, fontFamily: Fonts.bold}}>Welcome</AppText>
                <AppText style={{color: Colors.darkGray, textAlign: 'center'}}>Log in to keep your foods and nutrition history in sync, or explore the app as a guest.</AppText>
                <View style={{flexDirection: 'column', width: '100%', gap: 15, marginVertical: 35}}>
                    <NamedInput name="Email address" placeholder="you@example.com" keyboardType="email-address" inputStyle={{height: 50, borderRadius: 15}}></NamedInput>
                    <NamedInput secureTextEntry={true} name="Password" placeholder="password" inputStyle={{height: 50, borderRadius: 15}}></NamedInput>
                    <Pressable style={[styles.button, {backgroundColor: Colors.secondary}]}>
                        <AppText style={{fontFamily: Fonts.bold, color: 'white'}}>Log in</AppText>
                    </Pressable>
                    <View style={{flexDirection: 'row', gap: 20, alignItems: 'center'}}>
                        <View style={{height: 1, backgroundColor: Colors.darkElements, flex: 1, opacity: 0.5}}></View>
                        <AppText style={{fontFamily: Fonts.bold, color: Colors.darkElements}}>or</AppText>
                        <View style={{height: 1, backgroundColor: Colors.darkElements, flex: 1, opacity: 0.5}}></View>
                    </View>
                    <Pressable onPress={() => router.push("/createUserForm")} style={[styles.button, {backgroundColor: Colors.lightPrim, borderWidth: 1, borderColor: Colors.darkElements}]}>
                        <AppText style={{fontFamily: Fonts.bold, color: Colors.darkGray}}>Continue as guest</AppText>
                    </Pressable>
                    <AppText style={{color: Colors.darkGray, textAlign: 'center'}}>You can create an account later to save your progress across devices.</AppText>
                    
                </View>
               <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5}}>
                    <AppText style={{color: Colors.darkGray, textAlign: 'center'}}>New here?</AppText>
                    <AppText style={{color: Colors.darkGray, textAlign: 'center', fontFamily: Fonts.bold}}>Create an account</AppText>

                </View>
            </View>
        </SafeAreaView>
        
    )
}

const styles = StyleSheet.create({
    button: {
        height: 50,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 15
    }

});