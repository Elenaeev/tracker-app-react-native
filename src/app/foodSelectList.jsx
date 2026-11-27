import { View, Text, StyleSheet, TextInput, Pressable, Image, ScrollView, FlatList, ActivityIndicator } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import { Colors, Fonts } from '../constants/theme'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { Color, useRouter, useFocusEffect } from 'expo-router'
import { createFood, getFoods } from '../repositories/foodRepository'
import AppText from '../components/AppText'
import { useSQLiteContext } from 'expo-sqlite'
import { getAllFoods, searchFoods } from '../database/foodSearch'
import { useUsdaDatabase } from '../context/UsdaDatabaseContext'
import { useOpenFoodFactsDatabase } from '../context/OpenFoodFactsDatabaseContext'
import { useFoodSearchDatabase } from '../context/FoodSearchDatabaseProvider'



export default function foodSelectList() {

    const router = useRouter();
    const [foods, setFoods] = useState([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [searchText, setSearchText] = useState();

    const PAGE_SIZE = 20;

    const { db: searchDb, isReady, reset, setReset } = useFoodSearchDatabase();

    const handleSearch = (text) => {
        setSearchText(text);
        setFoods([]);
        setPage(1);
        setHasMore(true);

        loadFoods(1, text);
    };

    const loadFoods = async (pageNumber = 1, search = searchText) => {
        if (loading) return;
        console.log('here');
        setLoading(true);

        try {
            console.log(search);
            const results = await searchFoods(searchDb, search, pageNumber, PAGE_SIZE);

            setFoods(prev =>
                pageNumber === 1 ? results : [...prev, ...results]
            );

            setPage(pageNumber);
            setHasMore(results.length >= PAGE_SIZE);
        } catch (error) {
            console.log('Error loading foods:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            if(hasMore && page == 1 && PAGE_SIZE && !loading && foods && foods.length == 0) {
                console.log("here1");
                loadFoods(page);
            }
            
        }, [hasMore, page, PAGE_SIZE, loading, foods])
    )

    if(!foods || !isReady) {
        return (
            <Text>Loading...</Text>
        )
    }

    return (
        <View style={style.page}>
            <View style={{flexDirection: 'row', gap: 5, width: '100%'}}>
                <View style={style.search}>
                    <TextInput
                    value={searchText}
                    onChangeText={(value) => handleSearch(value)}
                    placeholder='Search...'
                    placeholderTextColor={Colors.darkElements}
                    style={{
                        fontSize: 18,
                        fontFamily: Fonts.regular,
                        flex: 1
                    }}
                    />
                    <Pressable onPress={() => handleSearch("")} style={{width: 50, height: '100%', alignItems: 'center', justifyContent: 'center'}}>
                        <FontAwesomeIcon icon="xmark" size={22} color={Colors.darkElements}/>
                    </Pressable>
                </View>
            </View>
            <FlatList
                showsVerticalScrollIndicator={false}
                bounces={false}
                overScrollMode='never'
                contentContainerStyle={{
                    gap: 5,
                }}
                data={foods ?? []}
                renderItem={({ item, index }) => (
                <Pressable key={index} style={style.foodItem} onPress={() => router.push({ pathname: "/logFood", params: { source: item.source, id: item.food_id }})}>
                    {item.image_url ? 
                    <Image
                        source={{ uri: item.image_url }}
                        style={{ width: 80, height: 80, marginRight: 12, borderRadius: 10 }}
                        resizeMode='cover'
                    /> :
                    <View style={{ width: 80, height: 80, marginRight: 12, backgroundColor: Colors.elements, borderRadius: 10, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.darkElements }} >
                        <FontAwesomeIcon icon='bowl-food' color={Colors.darkElements}></FontAwesomeIcon>
                    </View>
                    }

                    <AppText style={{flex: 1, fontFamily: Fonts.semiBold, fontSize: 16}}>{item.name}</AppText>
                    <AppText>{item.calories.toFixed(0)} kcal</AppText>
                    {
                        item.is_favorite === 1 && <FontAwesomeIcon style={{marginLeft: 10}} icon={['fas', 'star']} color='gold' size={18}></FontAwesomeIcon>
                    }
                </Pressable>
                )}
                onEndReached={() => {
                    if (hasMore && !loading) {
                        loadFoods(page + 1);
                    }
                }}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    loading ? <ActivityIndicator /> : null
                }
            />
            
        </View>
    )
}

const style = StyleSheet.create({
    page : {
        backgroundColor: 'white',
        flex: 1,
        padding: 15,
        flexDirection: 'column',
        gap: 20
    },
    search : {
        backgroundColor: Colors.elements,
        height: 50, 
        flex: 1,
        borderRadius: 25,
        borderColor: Colors.darkElements,
        borderWidth: 1,
        paddingLeft: 20,
        fontSize: 18,
        fontFamily: Fonts.regular,
        flexDirection: 'row',
        alignItems: 'center'
    },
    addButton : {
        backgroundColor: Colors.secondary,
        height: 50, 
        width: 50, 
        borderRadius: 25,
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center'
    },
    foodItem: {
        flexDirection: 'row',
        gap: 5,
        alignItems: 'center',
        borderTopColor: Colors.elements,
        borderTopWidth: 1,
        paddingVertical: 10
    }
})