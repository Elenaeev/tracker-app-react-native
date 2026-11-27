
import React, { useState, useEffect } from 'react';
import {
    Modal,
    View,
    TextInput,
    Pressable,
    StyleSheet,
} from 'react-native';

import AppText from './AppText';
import { Colors, Fonts } from '../constants/theme';
import NamedInput from './NamedInput';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import DateTimePicker from '@react-native-community/datetimepicker';
import { checkFloat } from '../utils/checkNumericInput';


export default function WeightModal({
    visible,
    onClose,
    onSave,
    initialWeight = '',
}) {
    const [weight, setWeight] = useState(String(initialWeight));
    const [showPicker, setShowPicker] = useState(false);
    const [date, setDate] = useState(new Date());

    useEffect(() => {
        if (visible) {
            setWeight(String(initialWeight));
        }
    }, [visible, initialWeight]);

    const inputWeight = (value) => {
        if(!checkFloat(value)) return;
        if(value > 1000) {
            return;
        }
        setWeight(value);
    }

    const handleSave = () => {
        const value = Number(weight.replace(',', '.'));
        if(value > 1000) {
            return;
        }

        if (!weight.trim() || !Number.isFinite(value) || value <= 0) {
            return;
        }

        onSave(
            {
                weight: weight,
                date: [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-'),        
            }
        );
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modal}>
                    <View style={styles.header}>
                        <AppText style={styles.title}>
                            Add weigh-in
                        </AppText>

                        <Pressable onPress={onClose}>
                            <AppText style={styles.close}>✕</AppText>
                        </Pressable>
                    </View>

                    <Pressable onPress={() => setShowPicker(true)} style={{height: 55, width: '100%', backgroundColor: Colors.secondary, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap:15}}>
                        <AppText style={{fontFamily: Fonts.semiBold, fontSize: 18, color: 'white'}}>{date.toLocaleDateString('cs-CZ')}</AppText>
                        <FontAwesomeIcon icon="calendar" color='white' size='22'/>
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

                    <NamedInput
                        maxLength={6}
                        name="Weight (kg)"
                        value={weight}
                        onChangeText={(inputWeight)}
                        keyboardType="decimal-pad"
                        placeholder="e.g. 75.5"
                        placeholderTextColor="#888"
                    />

                    <View style={styles.buttons}>
                        <Pressable
                            style={styles.cancelButton}
                            onPress={onClose}
                        >
                            <AppText>Cancel</AppText>
                        </Pressable>

                        <Pressable
                            style={styles.saveButton}
                            onPress={handleSave}
                        >
                            <AppText style={styles.saveText}>
                                Save
                            </AppText>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25,
    },
    modal: {
        width: '100%',
        maxWidth: 380,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        gap: 20
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontFamily: Fonts.bold,
        fontSize: 20,
    },
    close: {
        fontSize: 20,
    },
    label: {
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: Colors.darkElements,
        borderRadius: 12,
        padding: 14,
        color: Colors.text,
        fontSize: 18,
        marginBottom: 25,
    },
    buttons: {
        flexDirection: 'row',
        gap: 10,
    },
    cancelButton: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.darkElements,
    },
    saveButton: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        backgroundColor: Colors.darkPrim,
    },
    saveText: {
        color: '#FFFFFF',
        fontFamily: Fonts.bold,
    },
});
