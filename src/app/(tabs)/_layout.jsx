import { View, Text, StyleSheet, TouchableOpacity, Pressable, Alert } from 'react-native'
import React, { useCallback, useState } from 'react'
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faHouse } from '@fortawesome/free-solid-svg-icons/faHouse'
import { Label, Icon, Tabs, Color, useFocusEffect } from 'expo-router'
import { NativeTabs } from 'expo-router/build/native-tabs/NativeTabs.js'
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts } from '../../constants/theme';
import AppText from '../../components/AppText';
import BarcodeScanner from '@/components/BarcodeScanner';
import { getFoodByBarcode } from '../../repositories/foodRepository';
import { useUsdaDatabase } from '../../context/UsdaDatabaseContext';
import { useOpenFoodFactsDatabase } from '../../context/OpenFoodFactsDatabaseContext';

function CustomTabBar({ state, descriptors, navigation }) {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [showScanner, setShowScanner] = useState(false);

    const [menuOpened, setMenuOpened] = useState(false);

    const closeMenu = () => {
        setMenuOpened(false);
    }

    const toggleMenu = () => {
        console.log(menuOpened)
        setMenuOpened(!menuOpened)
    }

    const icons = {
        index: "house",
        foodList: "bowl-food",
        progress: "chart-simple",
        profile: "user",
    };

    const openFoodFactsDb = useOpenFoodFactsDatabase();

    const handleBarcodeScanned = async (barcode, type) => {
        setShowScanner(false);

        console.log('Barcode:', barcode);
        console.log('Type:', type);

        try {
            const food = await getFoodByBarcode(barcode, openFoodFactsDb);
            if(food && food.id) {
                router.push({ pathname: "/foodDetails", params: {source: food.source, id: food.id }});
            } else{
                Alert.alert(
                    'Barcode scanning failed',
                    'No food with such barcode found.',
                    [
                        {text: 'OK', onPress: () => console.log('OK Pressed')},
                        {text: 'Create food with this barcode', onPress: () => router.push({ pathname: '/addFood', params: {scanned: barcode}})}
                    ]
                )
                setMenuOpened(false);
            }
        } catch(e) {
            console.error(e);
        }

    };


    if (showScanner) {
        return (
            <BarcodeScanner
                onScanned={handleBarcodeScanned}
                onClose={() => setShowScanner(false)}
            />
        );
    }

    return (
        <>
            {menuOpened && 
            <>
                <Pressable
                onPress={closeMenu}
                style={{position: 'absolute', opacity: 0.7, top: 0, bottom: 0, right: 0, left: 0, zIndex: 10}}
                >

                </Pressable>
                <View style={{backgroundColor: 'white', position: 'absolute', bottom: 65 + Math.max(insets.bottom, 8) + 20, right: '50%', transform: [{translateX: '50%'}], zIndex: 50, paddingHorizontal: 10, borderRadius: 15, borderWidth: 1, borderColor: Colors.darkElements}}>
                    <Pressable onPress={() => {setMenuOpened(false); setShowScanner(true)}} style={{padding: 15, flexDirection: 'row', alignItems: 'center', gap: 10}}>
                        <FontAwesomeIcon icon="barcode" size={18} color={Colors.darkGray}></FontAwesomeIcon>
                        <AppText style={{fontFamily: Fonts.bold, color: Colors.darkGray, fontSize: 16}}>Scan barcode</AppText>
                    </Pressable>
                    <View style={{height: 1, flex: 1, backgroundColor: Colors.darkElements, marginHorizontal: 10}}></View>
                    <Pressable onPress={() => {setMenuOpened(false); router.push('/foodSelectList')}} style={{padding: 15, flexDirection: 'row', alignItems: 'center', gap: 10}}>
                        <FontAwesomeIcon icon="utensils" size={18} color={Colors.darkGray}></FontAwesomeIcon>
                        <AppText style={{fontFamily: Fonts.bold, color: Colors.darkGray, fontSize: 16}}>Log meal</AppText>
                    </Pressable>
                    <View style={{height: 1, flex: 1, backgroundColor: Colors.darkElements, marginHorizontal: 10}}></View>
                    <Pressable onPress={()=>{setMenuOpened(false); router.push("/addFood")}} style={{padding: 15, flexDirection: 'row', alignItems: 'center', gap: 10}}>
                        <FontAwesomeIcon icon="bowl-food" size={18} color={Colors.darkGray}></FontAwesomeIcon>
                        <AppText style={{fontFamily: Fonts.bold, color: Colors.darkGray, fontSize: 16}}>Create new food</AppText>
                    </Pressable>
                </View>
            </>
            }
        
            <View style={[
                styles.tabBar,
                {
                    paddingBottom: Math.max(insets.bottom, 8),
                    height: 65 + Math.max(insets.bottom, 8),
                    zIndex: 11
                }
            ]}>
            
            {state.routes.map((route) => {
            const focused = state.routes[state.index]?.key === route.key;

            return (
                <React.Fragment key={route.key}>
                {route.name === 'progress' && (
                    <View style={[styles.tab]}>
                    <TouchableOpacity
                        style={[styles.plusButton]}
                        // onPress={() => router.push('/foodSelectList')}
                        onPress={toggleMenu}
                        accessibilityLabel="Add food"
                    >
                        <FontAwesomeIcon icon="plus" color="#fff" size={24} />
                    </TouchableOpacity>
                    </View>
                )}

                <TouchableOpacity
                    style={styles.tab}
                    onPress={() => router.navigate(
                    route.name === 'index'
                        ? '/(tabs)'
                        : `/(tabs)/${route.name}`
                    )}
                    accessibilityRole="button"
                    accessibilityState={{ selected: focused }}
                >
                    <FontAwesomeIcon
                    icon={icons[route.name]}
                    color={focused ? Colors.secondary : '#888'}
                    size={22}
                    />
                </TouchableOpacity>
                </React.Fragment>
            );
            })}

            </View>
        </>
    );
}

export default function TabLayout() {
    const insets = useSafeAreaInsets();

    return (
        <>
                   
            <Tabs
            tabBar={(props) => <CustomTabBar {...props} />}
            screenOptions={{
                tabBarShowLabel: false,
                headerShadowVisible: false,
                headerTitleStyle: {
                    fontFamily: Fonts.bold,
                    fontSize: 24,
                    marginLeft: 10
                }
            }}
            >
            <Tabs.Screen name="index" options={{title: 'Home', headerStyle: {backgroundColor: Colors.primary }}}/>
            <Tabs.Screen name="foodList" options={{title: 'Food'}} />
            <Tabs.Screen name="progress" options={{title: 'Progress'}}/>
            <Tabs.Screen name="profile" options={{title: 'Profile'}}/>
            </Tabs>
        </>
    );
}


const styles = StyleSheet.create({
    tabBar: {
        flexDirection: 'row',
        height: 75,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingBottom: 8,
        
        // Shadow on iOS
        shadowColor: '#000',
        shadowOffset: {
        width: 0,
        height: -3,
        },
        shadowOpacity: 0.08,
        shadowRadius: 8,

        // Shadow on Android
        elevation: 10,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%'
    },
    plusButton: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: Colors.darkPrim,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -28,
        elevation: 5,
    },
});