import {createContext, ReactNode, useContext, useEffect, useState} from 'react';
import {useLazyGetMeQuery, useLogOutMutation, useSignInMutation} from "@/api";
import {api, storage} from '@/api/api';
import {IAuthPostBody} from "oneentry/dist/auth-provider/authProvidersInterfaces";
import {IUserEntity} from "oneentry/dist/users/usersInterfaces";
import {Alert} from "react-native";
import {useSyncUserState} from "@/hooks/useSyncUserState";
import {useAppDispatch} from "@/state/hooks";
import {initializeUserState, resetUserState} from "@/state/reducers/userStateSlice";
import {router} from 'expo-router';
import {IError} from 'oneentry/dist/base/utils';
import useNotifications from '@/hooks/useNotifications';
import {FormDataType} from 'oneentry/dist/formsData/formsDataInterfaces';

type AuthContextType = {
    signIn: (body: IAuthPostBody) => void;
    logOut: () => void;
    user?: IUserEntity;
    userData?: Record<string, FormDataType>;
    isLoading?: boolean;
    refetch: () => void;
    removeUser: () => void;
}

const AuthContext = createContext<AuthContextType>({
    signIn: () => {},
    logOut: () => {},
    refetch: () => {},
    removeUser: () => {},
});

const updatePushToken = async (token: string) => {
    try {
        const res = await api.Users.addFCMToken(token);
        if ((res as IError)?.statusCode > 400) {
            throw new Error((res as IError)?.message);
        }
    } catch (e) {
        console.error(e);
    }
};

const refresh = storage.getString('refresh');

const AuthProvider = ({children}: {children: ReactNode}) => {
    const [refetch, setRefetch] = useState<boolean>(false);
    const [isTokenSet, setIsTokenSet] = useState<boolean>(false);
    const [userData, setUserData] = useState<Record<string, FormDataType>>();
    const [getUser, {data: user, reset, isLoading: userLoading, error: userError}] = useLazyGetMeQuery({
        pollingInterval: 20000
    });
    const [signInMutation, {data: signInData, isLoading: signInLoading, error: signInError, reset: resetSignIn}] = useSignInMutation();
    const [logOutMutation, {data: logOutData, isLoading: logOutLoading, error: logOutError}] = useLogOutMutation();
    const dispatch = useAppDispatch();

    const {token} = useNotifications();
    useSyncUserState();

    const signIn = async (body: IAuthPostBody) => {
        if (!body) return;

        signInMutation({
            method: 'email',
            body
        });
    }

    const signUp = async (body: IAuthPostBody) => {
        if (!body) return;

        signInMutation({
            method: 'email',
            body
        });
    }

    const logOut = async () => {
        logOutMutation();
    };

    const removeUser = () => {
        storage.delete('refresh');
        dispatch(resetUserState());
        setUserData(undefined);
        reset();
    }

    /**
     * Effect to update the FCM token when the user or token changes.
     */
    useEffect(() => {
        if (token && !isTokenSet && user) {
            updatePushToken(token).then(() => setIsTokenSet(true));
        }
    }, [user, token]);

    useEffect(() => {
        if (signInData?.refreshToken) {
            storage.set('refresh', signInData.refreshToken);
            getUser();
        }
    }, [signInData]);

    useEffect(() => {
        if (refresh) getUser();
    }, [refetch]);

    useEffect(() => {
        if (!user) return;

        dispatch(initializeUserState(user.state));
    }, [user]);

    useEffect(() => {
        if (!logOutData) return;

        removeUser();
    }, [logOutData]);

    useEffect(() => {
        if (user) {
            const reducedFields = user?.formData?.reduce((acc: Record<string, FormDataType>, field) => {
                if (userData?.[field.marker] !== field.value) {
                    acc[field.marker] = field.value;
                }
                return acc;
            }, {});

            if (Object.keys(reducedFields).length > 0) {
                setUserData({...userData, ...reducedFields});
            }
        }
    }, [user]);

    useEffect(() => {
        if (signInError) {
            Alert.alert(signInError?.toString());
            if ((signInError as string)?.includes('User is not activated')) {
                router.navigate('/(auth)/otp_screen?event=activate&method=email');
            }
            resetSignIn();
        }

        if (userError) {
            // Alert.alert(userError?.toString());
        }

        if (logOutError) {
            Alert.alert(logOutError?.toString());
        }
    }, [signInError, userError, logOutError]);

    const value = {
        logOut,
        signIn,
        refetch: () => setRefetch(!refetch),
        removeUser,
        isLoading: signInLoading || userLoading || logOutLoading,
        user,
        userData
    }

    return (
        <AuthContext value={value}>
            {children}
        </AuthContext>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
}

export default AuthProvider;
