import { View, Text, Pressable, StyleSheet, TouchableOpacity, TouchableHighlight } from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Colors, Fonts } from '../constants/theme'
import AppText from '../components/AppText'
import NamedInput from '../components/NamedInput'
import { useRouter } from 'expo-router'
import ProgressBar from '../components/ProgressBar'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { addWeighIn, createUser, getUser } from '../repositories/userRepository'
import { useUser } from '../context/UserContext'
import { checkFloat } from '../utils/checkNumericInput'

export default function createUserForm() {

    const router = useRouter();
    const { setUser } = useUser();

    const [userForm, setUserForm] = useState({
        name: "",
        age: "",
        weight: "",
        height: "",
        gender: "",
        activityLevel: "",
        goal: null
    })


    const activityLevels = [
        {
            name: "Sedentary",
            desc: "Mostly sitting, little exercise",
            mult: 1.2
        },
        {
            name: "Lightly active",
            desc: "Light exercise 1–3 days/week",
            mult: 1.375
        },
        {
            name: "Moderately active",
            desc: "Moderate exercise 3–5 days/week",
            mult: 1.55
        },
        {
            name: "Very active",
            desc: "Hard exercise 6–7 days/week",
            mult: 1.725
        },
        {
            name: "Extra active",
            desc: "Intense training or physical job",
            mult: 1.9
        },
    ];

    const goals = [
        {
            name: "Lose weight",
            value: -0.2,
            icon: "weight-scale"
        },
        {
            name: "Maintain",
            value: 0.0,
            icon: "scale-balanced"
        },
        {
            name: "Grow muscles",
            value: 0.2,
            icon: "dumbbell"
        }
    ]

    const [stage, setStage] = useState(1);
    const canGoBack = stage > 1;
    const stages = 5;

    const [error, setError] = useState();

    const inputCheck = () => {
        setError();
        let eCount = 0;
        if(stage == 1) {
            if(userForm.name == "") {
                setError("Please fill the name.")
                eCount += 1;
            }
        } else if(stage == 2) {
            if(userForm.age == "" || userForm.weight == "" || userForm.height == "") {
                setError("Please fill all fields.")
                eCount += 1;
            }
        } else if(stage==3) {
            if(userForm.sex == "") {
                setError("Please fill all fields.")
                eCount += 1;
            }
        } else if(stage==4) {
            if(userForm.activityLevel == "") {
                setError("Please fill all fields.")
                eCount += 1;
            }
        } else if(stage==5) {
            if(userForm.goal == null) {
                setError("Please fill all fields.")
                eCount += 1;
            }
        }

        return eCount;
    }

    const goToNextStage = () => {
        if(inputCheck() == 0) {
            setStage(stage + 1);
        }  
    }

    const goToPrevStage = () => {
        if(canGoBack) {
            setStage(stage - 1);
        }
    }

    const handleChange = (name, value) => {
        if(name == "name") {
            if (/[^a-zA-Z]/g.test(value)) return;
        }


        if (['age', 'weight', 'height'].includes(name)) {
            if (!checkFloat(value)) return;
            if(value > 1000) return;
        }

        setUserForm(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const saveUser = async () => {
        if(inputCheck() == 0) {
            console.log(userForm);
            try {
                const user = await createUser(userForm);
                console.log(user);
                const u = await getUser();
                setUser(u);
                const date = new Date();
                await addWeighIn({weight: u.weight, date: [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')});
                router.replace("/(tabs)");
            } catch (e) {
                console.error(e);
            }
        }
    }

    useEffect(() => {
        if(error) {
            console.log(error);
        }
    }, [error])
    

    return (
        <SafeAreaView style={{flex: 1, backgroundColor: Colors.grayPink, position: 'relative', padding: 20, justifyContent: 'center',}} edges={['bottom', 'top']}>
            <View style={{height: 250, width: 250, borderRadius: '100%', backgroundColor: Colors.secondary, position: 'absolute', top: -30, right: -20}}></View>
            <View style={{height: 200, width: 200, borderRadius: '100%', backgroundColor: Colors.lightsecondary, position: 'absolute', left: -50, bottom: 200}}></View>
            <View style={{height: 150, width: 150, borderRadius: '100%', backgroundColor: Colors.darkPrim, position: 'absolute', right: -30, bottom: 100}}></View>
            <View style={{backgroundColor: 'white', borderRadius: 30, width: '100%', height: 700, padding: 25, alignItems: 'center'}}>
                <View style={{width: '100%', flexDirection: 'row', gap: 15, alignItems: 'center'}}>
                    <Pressable hitSlop={20} onPress={goToPrevStage}>
                        <FontAwesomeIcon icon="arrow-left" size={20}></FontAwesomeIcon>
                    </Pressable>
                    <ProgressBar value={stage} maxValue={stages} backgroundColor={Colors.elements} outerStyle={{flex: 1}}></ProgressBar>
                </View>
                
                <View style={{flexDirection: 'column', flex: 1, justifyContent: 'center', width: '100%', alignItems: 'stretch'}}>

                    {
                        stage == 1 &&
                        <View style={{gap:30}}>
                            <AppText style={{color: Colors.darkGray, textAlign: 'center', fontFamily: Fonts.bold, fontSize: 22}}>Tell us about yourself</AppText>
                            <NamedInput value={userForm.name} onChangeText={(value) => handleChange('name', value)} name="Name" placeholder="Your name"></NamedInput>
                        </View>
                    }

                    {
                        stage == 2 && 
                        <View style={{gap: 15}}>
                            <NamedInput maxLength={3} name="Age" placeholder="Your age" value={userForm.age} onChangeText={(value) => handleChange('age', value)} keyboardType="numeric"></NamedInput>
                            <NamedInput maxLength={3} name="Height" placeholder="Your height in cm" value={userForm.height} onChangeText={(value) => handleChange('height', value)} keyboardType="numeric"></NamedInput>
                            <NamedInput maxLength={3} name="Weight" placeholder="Your weight in kg" value={userForm.weight} onChangeText={(value) => handleChange('weight', value)} keyboardType="numeric"></NamedInput>
                        </View>
                    }

                    {
                        stage == 3 &&
                        <View>
                            <AppText style={{color: Colors.darkGray, textAlign: 'center', fontFamily: Fonts.bold, fontSize: 22}}>Your sex:</AppText>
                            <View style={{flexDirection: 'row', flex: 1, justifyContent: 'center', gap: 5, marginVertical: 30}}>
                                <TouchableOpacity onPress={() => handleChange("gender", "Female")} style={userForm.gender == "Female" ? styles.sexInputSelected : styles.sexInput}>
                                    <FontAwesomeIcon icon="venus" size={22} color={userForm.gender == "Female" ? Colors.darkPrim : Colors.darkGray}/>
                                    <AppText style={userForm.gender == "Female"? {fontFamily: Fonts.bold, color: Colors.darkPrim} : {fontFamily: Fonts.bold, color: Colors.darkGray}}>Female</AppText>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => handleChange("gender", "Male")} style={userForm.gender == "Male" ? styles.sexInputSelected : styles.sexInput}>
                                    <FontAwesomeIcon icon="mars" size={22} color={userForm.gender == "Male" ? Colors.darkPrim : Colors.darkGray}/>
                                    <AppText style={userForm.gender == "Male"? {fontFamily: Fonts.bold, color: Colors.darkPrim} : {fontFamily: Fonts.bold, color: Colors.darkGray}}>Male</AppText>
                                </TouchableOpacity>

                            </View>
                            

                        </View>
                    }

                    {
                        stage == 4 &&
                        <View style={{gap: 20}}>
                            <AppText style={{color: Colors.darkGray, textAlign: 'center', fontFamily: Fonts.bold, fontSize: 22}}>Activity level</AppText>
                            <AppText style={{color: Colors.darkGray, textAlign: 'center'}}>Choose how active you are on a typical day.</AppText>
                            <View style={{gap: 5}}>
                                {
                                    activityLevels.map((level, index) => (
                                        <TouchableOpacity onPress={() => handleChange('activityLevel', level.mult)} key={index} style={userForm.activityLevel == level.mult ? styles.activityGoalInputSelected : styles.activityGoalInput}>
                                            <AppText style={{fontFamily: Fonts.bold, fontSize: 16, color: userForm.activityLevel == level.mult ? Colors.darkPrim : Colors.darkGray}}>{level.name}</AppText>
                                            <AppText style={{color: Colors.darkGray}}>{level.desc}</AppText>

                                        </TouchableOpacity>
                                    ))
                                }
                            </View>
                            
                        </View>
                    }

                    {
                        stage == 5 &&
                        <View style={{gap: 20}}>
                            <AppText style={{color: Colors.darkGray, textAlign: 'center', fontFamily: Fonts.bold, fontSize: 22}}>Your goal</AppText>
                            <AppText style={{color: Colors.darkGray, textAlign: 'center'}}>Select your goal.</AppText>
                            <View style={{gap: 5}}>
                                {
                                    goals.map((goal, index) => (
                                        <TouchableOpacity onPress={() => handleChange('goal', goal.value)} key={index} style={[userForm.goal == goal.value ? styles.activityGoalInputSelected : styles.activityGoalInput, {flexDirection: 'row'}]}>
                                            <AppText style={{fontFamily: Fonts.bold, fontSize: 16, flex: 1, color: userForm.goal == goal.value ? Colors.darkPrim : Colors.darkGray}}>{goal.name}</AppText>
                                            <FontAwesomeIcon icon={goal.icon} color={userForm.goal == goal.value ? Colors.darkPrim : Colors.darkGray} size={22}/>
                                        </TouchableOpacity>
                                    ))
                                }
                            </View>
                            
                        </View>
                    }

                    
                    {
                        error && <AppText style={{position: 'absolute', bottom: 15, left: '50%', transform: [{translateX: '-50%'}], fontFamily: Fonts.semiBold, color: Colors.darkRed}}>{error}</AppText>
                    }

                </View>

                {
                    stage < stages && 
                    <TouchableOpacity onPress={goToNextStage} style={[styles.button, {backgroundColor: Colors.secondary}]}>
                        <AppText style={{fontFamily: Fonts.bold, color: 'white'}}>Next</AppText>
                    </TouchableOpacity>        
                }

                {
                    stage == stages && 
                    <TouchableOpacity onPress={saveUser} style={[styles.button, {backgroundColor: Colors.secondary}]}>
                        <AppText style={{fontFamily: Fonts.bold, color: 'white'}}>Save</AppText>
                    </TouchableOpacity>        
                }
            </View>
        </SafeAreaView>
    )
}

const sexInputStyle = {
    height: 120, 
    width: 130,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
}

const activityGoalInputStyle = {
    padding: 15,
    width: '100%',
    borderRadius: 15,
}

const styles = StyleSheet.create({
    button: {
        height: 50,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 15
    },
    sexInput : {
        ...sexInputStyle,
        backgroundColor: Colors.elements,
    },
    sexInputSelected: {
        ...sexInputStyle,
        backgroundColor: Colors.veryLightPrim,
        outlineWidth: 1,
        outlineColor: Colors.darkPrim,
    },
    activityGoalInput: {
        ...activityGoalInputStyle,
        backgroundColor: Colors.elements,
    },
    activityGoalInputSelected: {
        ...activityGoalInputStyle,
        backgroundColor: Colors.veryLightPrim,
        outlineWidth: 1,
        outlineColor: Colors.darkPrim,
    }

});