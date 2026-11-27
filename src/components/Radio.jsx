import { View, Text, StyleSheet } from 'react-native'
import React from 'react'
import { Colors } from '../constants/theme'

export default function Radio({ selected }) {
    return (
        <View style={selected ? styles.outerSelected : styles.outerUnselected}>
            <View style={styles.mid}>
                <View style={selected? styles.inner : {opacity: 0}}></View>
            </View>
        </View>
    )
}

const outer = {
    height: 30,
    width: 30,
    borderRadius: '100%',
    justifyContent: 'center',
    alignItems: 'center'
}

const styles = StyleSheet.create({
    outerUnselected : {
        ...outer,
        backgroundColor: Colors.elements,
    },
    outerSelected: {
        ...outer,
        backgroundColor: Colors.secondary,
    },
    mid : {
        height: 23,
        width: 23,
        backgroundColor: 'white',
        borderRadius: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    },
    inner : {
        height: 15,
        width: 15,
        backgroundColor: Colors.secondary,
        borderRadius: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    }
})