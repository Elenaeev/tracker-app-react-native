import { View, StyleSheet, Image, TextInput, Pressable, ScrollView, Text } from 'react-native'
import ImageInput from '../components/ImageInput';
import { useEffect, useState } from 'react';
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { Colors, Fonts } from '../constants/theme';
import api from '../api/client'
import BarcodeScanner from '@/components/BarcodeScanner';
import { createFood, getFoodById, updateFood } from '../repositories/foodRepository';
import { router, useLocalSearchParams } from 'expo-router';
import AppText from '../components/AppText';
import NamedInput from '../components/NamedInput';
import { SafeAreaView } from 'react-native-safe-area-context';
import {useUser} from '../context/UserContext'
import { useOpenFoodFactsDatabase } from '../context/OpenFoodFactsDatabaseContext';
import { updateFoodInFoodSearch } from '../database/foodSearch';
import { useFoodSearchDatabase } from '../context/FoodSearchDatabaseProvider';
import { checkFloat } from '../utils/checkNumericInput';
import { checkInt } from '../utils/checkNumericInput';


export default function editFood() {

    const { id } = useLocalSearchParams();

    const [loading, setLoading] = useState(false);
    const [image, setImage] = useState(null);
    const [nutriImg, setNutriImg] = useState(null);
    const [food, setFood] = useState();
    const [showScanner, setShowScanner] = useState(false);
    const [barcode, setBarcode] = useState();

    const [nameError, setNameError] = useState(false);

    const {user} = useUser();
    const openfoodfactsDb = useOpenFoodFactsDatabase();
    const {db: searchDb, setReset} = useFoodSearchDatabase();


    async function scanNutrition(imageUri) {
        setLoading(true);
        try {
            const tokenResponse = await api.get('/antiforgery/token');
            const token = tokenResponse.data.token;

            const formData = new FormData();

            formData.append('file', {
            uri: imageUri,
            name: 'food-photo.jpg',
            type: 'image/jpeg',
            });

            const response = await api.post('/nutrition/scan', formData, {
            headers: {
                'X-CSRF-TOKEN': token,
            },
            });

            console.log(response.data);

            setFood(prev => ({
            ...prev,
            calories: response.data.nutrition.energyKcal ?? '',
            carbohydrates: response.data.nutrition.carbohydrates ?? '',
            protein: response.data.nutrition.protein ?? '',
            fat: response.data.nutrition.fat ?? '',
            }));
        } catch (e) {
            console.error(
            'Nutrition scan failed:',
            e.response?.data ?? e.message
            );
        }
        setLoading(false);
    }

    const handleBarcodeScanned = (barcode, type) => {
        setShowScanner(false);

        console.log('Barcode:', barcode);
        console.log('Type:', type);

        setBarcode(barcode);
        setFood(prev => ({
            ...prev,
            barcode: barcode
        }))
    };

    const handleChange = (name, value) => {
        if(["calories", "defaultServingWeightGrams"].includes(name)) {
            if(!checkInt(value)) return;
        }

        if(["carbohydrates", "protein", "fat"].includes(name)) {
            if(!checkFloat(value)) return;
        }
        setFood((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const checkName = () => {
        if(!food.name || food.name == "") {
            setNameError(true);
            return false;
        }
        return true;
    }

    const handleSaveFood = async () => {
        if(!checkName()) {
            return;
        }

        try {
            const fToSave = {...food, image_url: image};
            console.log(fToSave);
            const savedFood = await updateFood(openfoodfactsDb, fToSave);
            await updateFoodInFoodSearch(searchDb, savedFood);
            console.log('Saved locally:', savedFood);
            setReset(true);
            router.back();
        } catch (error) {
            console.error('Failed to save food:', error);
        }
    };

    const getFood = async () => {
        try {
            const f = await getFoodById(id);
            setFood(f);
            setImage(f.image_url);
        } catch (e) {
            console.error(e);
        }
    }


    useEffect(() => {
        if(nutriImg) {
            console.log(nutriImg);
            scanNutrition(nutriImg);
        }
    }, [nutriImg]) 

    useEffect(() => {
        if(id && !food) {
            getFood();
        }
    }, [id])

    useEffect(() => {
        if(image) {
            setFood(prev => ({
                ...prev, 
                image_url: image
            }))
        }
    }, [image])

    if(!food) {
        return(
            <Text>Loading</Text>
        )
    }

    if (showScanner) {
        return (
        <BarcodeScanner
            onScanned={handleBarcodeScanned}
            onClose={() => setShowScanner(false)}
        />
        );
    }

    return (
        
        loading? 
        <AppText>loading...</AppText> :
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }} edges={['bottom']}>
            <ScrollView 
            contentContainerStyle={styles.page} 
            style={{flex: 1}}
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode='never'
            >
                {
                    image? <>
                        <Image
                        source={{ uri: image }}
                        style={{ width: '100%', height: 240, borderRadius: 25 }}
                        />
                        <View style={{flexDirection: 'row', gap: 5}}>
                            <Pressable onPress={() => setImage(null)} style={{flex: 1, borderWidth: 2, borderRadius: 20, height: 40, borderColor: Colors.red, paddingHorizontal: 10, flexDirection: 'row', gap: 10, alignItems: 'center'}}>
                                <FontAwesomeIcon icon="xmark" color={Colors.red}/>
                                <AppText style={{color: Colors.red}}>Remove photo</AppText>
                            </Pressable>
                            <ImageInput setImage={setImage} style={{flex: 1, borderWidth: 2, borderRadius: 20, height: 40, borderColor: Colors.darkPrim, paddingHorizontal: 10, flexDirection: 'row', gap: 10, alignItems: 'center'}}>
                                <FontAwesomeIcon icon="plus" color={Colors.darkPrim}/>
                                <AppText style={{color: Colors.darkPrim}}>Choose another photo</AppText>
                            </ImageInput>
                        </View>
                    </> :
                    <ImageInput  setImage={setImage}>
                        <View style={{height: 100, borderRadius: 20, width: '100%', backgroundColor: Colors.lightPrim, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 20}}>
                            <View style={{height: 60, width: 60, borderRadius: '100%', backgroundColor: 'white', flexDirection: 'row', alignItems: "center", justifyContent: 'center'}}>
                                <FontAwesomeIcon icon="plus" color={Colors.darkPrim} size={24}/>
                                
                            </View>
                            <AppText style={{fontSize: 20, fontFamily: Fonts.bold, color: Colors.darkPrim}}>Add food photo</AppText>
                        </View>
                    </ImageInput>
                }
                
                <NamedInput name="FOOD NAME" maxLength={100} placeholder="e.g. Milk" value={food.name} onChangeText={(value) => handleChange('name', value)} containerStyle={{width: '100%'}} inputStyle={nameError && styles.errorName}></NamedInput>
                {nameError && <AppText style={{color: Colors.red, marginTop: -10}}>Name cannot be empty</AppText>}

                <Pressable onPress={() => setShowScanner(true)} style={{borderWidth: 2, borderColor: Colors.secondary, borderRadius: 12, height: 55, width: '100%', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 20}}>
                    <FontAwesomeIcon icon='barcode' size={24} color={Colors.secondary}/>
                    {
                        barcode? <AppText>{barcode}</AppText> : <AppText>Add barcode</AppText>
                    }
                </Pressable>
                <ImageInput setImage={setNutriImg} style={{width: '100%'}}>
                    <View style={{borderWidth: 2, borderColor: Colors.secondary, borderRadius: 12, height: 55, width: '100%', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 20}}>
                        <FontAwesomeIcon icon='plate-wheat' size={24} color={Colors.secondary}/>
                        <AppText>Scan nutrient tble from a photo</AppText>
                    </View>
                </ImageInput>
                
                <AppText style={{fontFamily: Fonts.bold, fontSize: 24, marginTop: 15}}>Nutrition per 100 g</AppText>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: '100%', gap: 5 }}>
                    <NamedInput placeholder='0' maxLength={5} value={food.calories} onChangeText={(value) => handleChange('calories', value)} keyboardType='numeric' containerStyle={{width: '48%'}} name="Calories (kcal)"></NamedInput>
                    <NamedInput placeholder='0' maxLength={7} value={food.carbohydrates} onChangeText={(value) => handleChange('carbohydrates', value)} keyboardType='numeric' containerStyle={{width: '48%'}} name="Carbs (g)"></NamedInput>
                    <NamedInput placeholder='0' maxLength={7} value={food.protein} onChangeText={(value) => handleChange('protein', value)} containerStyle={{width: '48%'}} keyboardType='numeric' name="Protein (g)"></NamedInput>
                    <NamedInput placeholder='0' maxLength={7} value={food.fat} onChangeText={(value) => handleChange('fat', value)} containerStyle={{width: '48%'}} keyboardType='numeric' name="Fat (g)"></NamedInput>
                </View>
                <View style={styles.divider}></View>
                <AppText>Default serving (optional):</AppText>
                <NamedInput maxLength={15} value={food.default_serving_name} onChangeText={(value) => handleChange('default_serving_name', value)} placeholder='e.g. cup' name="SERVING NAME"></NamedInput>
                <NamedInput placeholder='0' maxLength={6} value={food.default_serving_weight_grams} onChangeText={(value) => handleChange('default_serving_weight_grams', value)} keyboardType='numeric' name="SERVING WEIGHT (GRAMS)"></NamedInput>
                <Pressable onPress={() => {handleSaveFood()}} style={{backgroundColor: Colors.secondary, height: 60, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%'}}>
                    <AppText style={{color: 'white'}}>Save</AppText>
                </Pressable>

            </ScrollView>
        </SafeAreaView>
    )
}
const styles = StyleSheet.create({
    page : {
        backgroundColor: 'white',
        padding: 15,
        flexDirection: 'row',
        gap: 10,
        flexDirection: 'column',
    },
    input : {
        backgroundColor: Colors.elements,
        paddingHorizontal: 20,
        height: 60,
        width: '100%',
        borderRadius: 30,
        fontFamily: Fonts.regular
    }, 
    divider : {
        height: 1, 
        backgroundColor: Colors.darkElements,
        width: '100%'
    },
    errorName : {
        borderWidth: 2,
        borderColor: Colors.red
    }
});