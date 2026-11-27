import { View, Text, StyleSheet } from 'react-native'
import React from 'react'
import { Colors } from '../constants/theme';

export default function ProgressBar({value, maxValue, backgroundColor, outerStyle}) {

    const width = value / maxValue * 100;

    return (
        <View style={[style.outer, {backgroundColor: backgroundColor ?? 'white'}, outerStyle]}>
            <View style={[style.inner, {width: `${width < 100 ? width : 100}%`}]}>
                
            </View>
        </View>
    )
}

const style = StyleSheet.create({
    outer : {
        height: 7,
        flex: 1,
        borderRadius: 4
    },
    inner : {
        height: 7,
        backgroundColor: Colors.darkPrim,
        borderRadius: 4
    },

})