import { View, Text, StyleSheet, Image, ScrollView, Pressable, Alert, TouchableOpacity } from 'react-native'
import React, { useEffect, useState, useRef, useCallback } from 'react'
import { Color, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { getFoodById, deleteFood, isFoodFavorite, makeFavourite, deleteFavourite } from '../repositories/foodRepository';
import { Colors, Fonts } from '../constants/theme';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import AppText from '../components/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useUsdaDatabase } from '../context/UsdaDatabaseContext';
import { useOpenFoodFactsDatabase } from '../context/OpenFoodFactsDatabaseContext';
import ImageView from 'react-native-image-viewing';
import { useFoodSearchDatabase } from '../context/FoodSearchDatabaseProvider';
import { addFavToSearchFoods, deleteFavFromSearchFoods, deleteFoodFromFoodSearch } from '../database/foodSearch';

export default function foodDetails() {
    const { source, id } = useLocalSearchParams();
    const [food, setFood] = useState();
    const [menuOpened, setMenuOpened] = useState(false);
    const [imageViewed, setImageViewed] = useState(false);
    const [isFavorite, setIsfavorite] = useState(false);

    const usdaDb = useUsdaDatabase();
    const openfoodfactsDb = useOpenFoodFactsDatabase();
    const { db: searchDb, isReady, reset, setReset } = useFoodSearchDatabase();

    const router = useRouter();


    const handleGetFood = async () => {
        try {
            console.log(id, source);
            const result = await getFoodById(id, openfoodfactsDb, usdaDb, source);
            console.log(result);
            setFood(result);
        } catch (e) {
            console.error(e);
        }
    }

    useFocusEffect(
        useCallback(() => {
            setMenuOpened(false);
            if(id) {
                console.log(id);
                handleGetFood();
            } else {
                console.log("id is null :(")
            }
        }, [id])
    );

    const isItFavorite = async (id) => {
        const res = await isFoodFavorite(id);
        console.log(res);
        setIsfavorite(res);
    }

    useFocusEffect(
        useCallback(() => {
            if(food) {
                isItFavorite(food.id);
            }
        }, [food])
    );
    
    const handleMenu = () => {
        console.log('Menu pressed');
        setMenuOpened(!menuOpened);
    };

    const closeMenu = () => {
        setMenuOpened(false);
    }

    const handledeleteFood = async () => {
       console.log('deleting food');
        try {
            await deleteFood(food.local_id);
            await deleteFoodFromFoodSearch(searchDb, food.id, food.source);
            setReset(true);
            console.log("successful");
            router.back();
        } catch (e) {
            console.error(e);
        }
    }

    const toggleFavorite = async () => {
        try {
            if(isFavorite) {
                await deleteFavourite(food.id);
                await deleteFavFromSearchFoods(searchDb, food.id, food.source);
                setReset(true);
            } else {
                await makeFavourite(food.id, food.source);
                await addFavToSearchFoods(searchDb, food.id, food.source);
                setReset(true);
            }
            
            await isItFavorite(food.id);
        } catch (e) {
            console.error(e);
        }
    }

    const handleDeleteAlert = () => {
        Alert.alert('Delete food', 'Are you sure you want to delete this food?', [
            { text: 'No', style: 'cancel' },
            { text: 'Yes', onPress: handledeleteFood },
        ]);
    }

    if(!food) {
        return(
            <Text>Loading...</Text>
        )
    }

    return (
        <>
        {source == 'custom' && 
            <Stack.Screen
                options={{
                    headerRight: () => (
                        <Pressable onPress={handleMenu} hitSlop={30} style={{paddingHorizontal: 20, paddingVertical: 10}}>
                            <FontAwesomeIcon icon="ellipsis-vertical" size={20}/>
                        </Pressable>
                    ),
                }}
            />
        }

        <ImageView
            images={[{ uri: food.image_url }]}
            imageIndex={0}
            visible={imageViewed}
            onRequestClose={() => setImageViewed(false)}
        />

        {menuOpened && 
            <>
                <Pressable
                onPressIn={closeMenu}
                style={{position: 'absolute', opacity: 0, top: 0, bottom: 0, right: 0, left: 0, zIndex: 25}}
                >

                </Pressable>
                <View style={{backgroundColor: 'white', position: 'absolute', top: 0, right: 30, zIndex: 50, paddingHorizontal: 10, borderRadius: 15, borderWidth: 1, borderColor: Colors.darkElements}}>
                    <Pressable onPress={() => router.push({pathname: "/editFood", params: {id : food.local_id}})} style={{padding: 15, flexDirection: 'row', alignItems: 'center', gap: 10}}>
                        <FontAwesomeIcon icon="pen-to-square" size={18}></FontAwesomeIcon>
                        <AppText style={{fontFamily: Fonts.bold, color: Colors.darkGray, fontSize: 16}}>Edit food</AppText>
                    </Pressable>
                    <View style={{height: 1, flex: 1, backgroundColor: Colors.darkElements, marginHorizontal: 10}}></View>
                    <Pressable onPress={handleDeleteAlert} style={{padding: 15, flexDirection: 'row', alignItems: 'center', gap: 10}}>
                        <FontAwesomeIcon icon="trash-can" size={18} color={Colors.darkRed}></FontAwesomeIcon>
                        <AppText style={{fontFamily: Fonts.bold, color: Colors.darkRed, fontSize: 16}}>Delete food</AppText>
                    </Pressable>
                </View>
            </>
        }


        <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }} edges={['bottom']}>
            <ScrollView 
                style={{ flex: 1 }} 
                contentContainerStyle={style.page}
                showsVerticalScrollIndicator={false}
                bounces={false}
                overScrollMode='never'
            >
                {
                    food.image_url ?
                    <Pressable onPress={()=>setImageViewed(true)} style={{backgroundColor: Colors.lightPrim, width: '100%', borderRadius: 25, height: 240, overflow: 'hidden'}}>
                        <Image source={{uri : food.image_url}} style={{ width: '100%', height: '100%'}} resizeMode="cover"></Image>
                        <TouchableOpacity onPress={toggleFavorite} style={{position: 'absolute', height: 60, width: 60, top: 10, right: 10, borderRadius: '100%', backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', elevation: 5}}>
                            <FontAwesomeIcon
                                icon={isFavorite ? ['fas', 'star'] : ['far', 'star']}
                                size={22}
                                color={isFavorite ? 'gold' : Colors.darkElements}
                            />
                        </TouchableOpacity>
                    </Pressable> :
                    <View style={{backgroundColor: '#efe7e7', width: '100%', borderRadius: 25, height: 120, overflow: 'hidden', position: 'relative'}}>
                        <View style={{height: 120, width: 120, borderRadius: '100%', backgroundColor: Colors.secondary, position: 'absolute', top: -50, right: -20}}></View>
                        <View style={{height: 100, width: 100, borderRadius: '100%', backgroundColor: Colors.lightsecondary, position: 'absolute', left: -10, top: 10}}></View>
                        <View style={{height: 80, width: 80, borderRadius: '100%', backgroundColor: Colors.darkPrim, position: 'absolute', left: 80, bottom: -40}}></View>
                        <TouchableOpacity onPress={toggleFavorite} style={{position: 'absolute', height: 60, width: 60, top: 10, right: 10, borderRadius: '100%', backgroundColor: 'white', justifyContent: 'center', alignItems: 'center'}}>
                            <FontAwesomeIcon
                                icon={isFavorite ? ['fas', 'star'] : ['far', 'star']}
                                size={22}
                                color={isFavorite ? 'gold' : Colors.darkElements}
                            />
                        </TouchableOpacity>
                    </View>
                }
                <View>
                    <AppText style={{fontSize: 30, fontFamily: Fonts.bold}}>{food.name}</AppText>
                    {food.default_serving_name && <AppText style={{color: Colors.darkGray}}>Default serving · {food.default_serving_weight_grams} g</AppText>}
                    <View style={{height: 40, marginTop: 5, paddingHorizontal: 20, backgroundColor: Colors.elements, flexDirection: 'row', borderRadius: 18, alignItems: 'center', gap: 10, alignSelf: 'flex-start'}}>
                        <FontAwesomeIcon icon="barcode" color={Colors.darkGray}/>
                        <AppText style={{color: Colors.darkGray}}>{food.barcode ?? "Barcode not added"}</AppText>
                    </View>
                    <View style={{backgroundColor: Colors.lightPrim, borderRadius: 25, width: '100%', flexDirection: 'row', padding: 15, marginVertical: 30, alignItems: 'center'}}>
                        <View style={{flex: 1, flexDirection: 'column'}}>
                            <AppText style={{fontFamily: Fonts.bold, color: Colors.darkGray, marginLeft: 5}}>ENERGY</AppText>
                            <AppText style={{fontFamily: Fonts.bold, fontSize: 45, margin: 0, padding: 0}}>{food.calories.toFixed(0)}</AppText>
                            <AppText style={{color: Colors.darkGray, marginTop: -10, marginLeft: 5}}>kcal per 100 g</AppText>

                        </View>
                        <View style={{height: 70, width: 70, borderRadius: '100%', backgroundColor: 'white', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                            <FontAwesomeIcon icon="fire" size={30} color={Colors.secondary}/>
                        </View>
                    </View>
                    <AppText style={{fontFamily: Fonts.bold, fontSize: 24}}>Macronutrients</AppText>
                    <AppText style={{color: Colors.darkGray}}>Nutritional breakdown per 100 g</AppText>
                    <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10}}>
                        <View style={style.nutri}>
                            <View style={{flexDirection: 'row', gap: 10, alignItems: 'center'}}>
                                <View style={{height: 10, width: 10, borderRadius: '100%', backgroundColor: Colors.secondary}}></View>
                                <AppText>Carbs</AppText>
                            </View>
                            <AppText style={{fontSize: 24, marginTop: -10, fontFamily: Fonts.bold}}>{food.carbohydrates.toFixed(2)} g</AppText>
                        </View>
                        <View style={style.nutri}>
                            <View style={{flexDirection: 'row', gap: 10, alignItems: 'center'}}>
                                <View style={{height: 10, width: 10, borderRadius: '100%', backgroundColor: Colors.darkPrim}}></View>
                                <AppText>Protein</AppText>
                            </View>
                            <AppText style={{fontSize: 24, marginTop: -10, fontFamily: Fonts.bold}}>{food.protein.toFixed(2)} g</AppText>
                        </View>
                        <View style={style.nutri}>
                            <View style={{flexDirection: 'row', gap: 10, alignItems: 'center'}}>
                                <View style={{height: 10, width: 10, borderRadius: '100%', backgroundColor: Colors.lightPrim}}></View>
                                <AppText>Fat</AppText>
                            </View>
                            <AppText style={{fontSize: 24, marginTop: -10, fontFamily: Fonts.bold}}>{food.fat.toFixed(2)} g</AppText>
                        </View>
                    </View>
                    <Pressable onPress={() => {router.push({pathname: "/logFood", params: { source: source, id: food.id}})}} style={{width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: 20, height: 60, marginTop: 10}}>
                        <AppText style={{fontFamily: Fonts.bold, color:  'white'}}>Add to food diary</AppText>
                    </Pressable>
                </View>
            </ScrollView>
        </SafeAreaView>
        </>
    );
}
const style = StyleSheet.create({
    page : {
        padding: 20,
        backgroundColor: 'white',
        flexDirection: 'column',
        gap: 20
    },
    divider : {
        height: 1, 
        backgroundColor: Colors.darkElements,
        width: '100%'
    },
    nutri: {
        borderRadius: 22,
        backgroundColor: Colors.elements,
        width: '48%',
        flexDirection: 'column',
        gap: 10,
        paddingHorizontal: 15,
        paddingVertical: 15
    }
});
