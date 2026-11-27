import { View, Text, StyleSheet, TextInput } from 'react-native'
import React from 'react'
import { Colors, Fonts } from '../constants/theme'
import AppText from './AppText'
import { Color } from 'expo-router'

export default function NamedInput({name, keyboardType, style, containerStyle,  placeholder, value, onChangeText, maxLength, inputStyle, secureTextEntry}) {
  return (
    <View style={containerStyle}>
        <AppText style={[styles.name, style]}>{name}</AppText>
        <TextInput
            placeholder={placeholder}
            placeholderTextColor={Color.darkElements}
            style={[styles.container, inputStyle]}
            value={String(value ?? '')}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
            maxLength={maxLength}
            secureTextEntry={secureTextEntry}
        />
    </View>
  )
}

const styles = StyleSheet.create({
    container: {
        height: 55,
        width: '100%',
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: Colors.darkElements,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        borderRadius: 12
    },
    name : {
        color: Colors.darkGray,
        fontFamily: Fonts.semiBold,
        marginLeft: 0
    }
})