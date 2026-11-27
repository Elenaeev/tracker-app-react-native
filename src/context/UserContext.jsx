import { View, Text } from 'react-native'
import React, { createContext, useContext, useEffect, useState } from 'react'
import { getUser } from '../repositories/userRepository'
import { useRouter } from 'expo-router';

export const UserContext = createContext(null);

export function UserProvider({ children }) {

    const [user, setUser] = useState();
    const router = useRouter();

    const tryGetUser = async () => {
        try {
            const u = await getUser();
            if(u) {
                setUser(u);
                router.replace("/(tabs)");
                // router.replace("/editUser");
            } else {
                // router.replace("/loginUser");
                router.replace("/createUserForm");
            }
        } catch(e) {
            console.error(e);
        }
    }

    useEffect(() => {
        if(!user) {
            tryGetUser();
        }
    }, [user])
    
    const state = {
        user, setUser
    }

    return (
        <UserContext.Provider value={state}>
            { children }
        </UserContext.Provider>
    )
}

export function useUser() {
    return useContext(UserContext);
}