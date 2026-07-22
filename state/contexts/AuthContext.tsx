import {createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState} from 'react';
import {useLogOutMutation} from "@/api";
import {api, clearUserTokens, setUserTokens, storage} from '@/api/api';
import {IAuthPostBody} from "oneentry/dist/auth-provider/authProvidersInterfaces";
import {IUserEntity} from "oneentry/dist/users/usersInterfaces";
import {clearCachedUserState, disableUserStateSync, enableUserStateSync, fetchServerUserState, readCachedUserState, useSyncUserState} from "@/hooks/useSyncUserState";
import {useAppDispatch} from "@/state/hooks";
import {initializeUserState, resetUserState} from "@/state/reducers/userStateSlice";
import {router} from 'expo-router';
import useNotifications from '@/hooks/useNotifications';
import {FormDataType} from 'oneentry/dist/forms-data/formsDataInterfaces';
import {isError} from '@/api/utils/isError';

type AuthContextType = {
    signIn: (body: IAuthPostBody) => Promise<void>;
    logOut: () => void;
    user?: IUserEntity;
    userData?: Record<string, FormDataType>;
    isLoading?: boolean;
    signInLoading?: boolean;
    refetch: () => void;
    removeUser: () => void;
}

const AuthContext = createContext<AuthContextType>({
    signIn: async () => {},
    logOut: () => {},
    refetch: () => {},
    removeUser: () => {},
});

const removePushToken = async (token: string) => {
    try {
        await api.Users.deleteFCMToken(token);
    } catch (e) {
        console.warn('deleteFCMToken failed', e);
    }
};

// Normalise the /me response — raw payload has `formData: {en_US: [...]}`,
// SDK-normalised has a flat array. Handle both.
const normaliseUser = (raw: any): IUserEntity | undefined => {
    if (!raw || typeof raw.id !== 'number') return undefined;
    let formData: any = raw.formData;
    if (formData && typeof formData === 'object' && !Array.isArray(formData)) {
        formData = formData.en_US ?? formData[Object.keys(formData)[0]] ?? [];
    }
    return {...raw, formData} as IUserEntity;
};

// Fetch the current user + server cart/wishlist. Returns undefined when the
// session is dead — the caller then clears tokens.
const fetchUser = async (): Promise<{user: IUserEntity; cartFavorites: {cart: any[]; favorites: number[]}} | undefined> => {
    const sdkResult: any = await api.Users.getUser().catch(e => e);
    if (isError(sdkResult)) {
        if (sdkResult?.statusCode === 401 || sdkResult?.statusCode === 403) return undefined;
        // Non-auth error: don't clobber the session, just bail.
        return undefined;
    }
    const realUser = normaliseUser(sdkResult);
    if (!realUser) return undefined;

    const server = await fetchServerUserState();
    const cached = readCachedUserState();
    if (server.cart !== undefined && server.favorites !== undefined) {
        // Seed the sync baseline with the exact server state so the very
        // first push only sends the diff (guest-added items merged from
        // local Redux) rather than re-adding items the server already has.
        enableUserStateSync({favorites: server.favorites, cart: server.cart as any});
    } else {
        disableUserStateSync();
    }

    const cartFavorites = {
        cart: (server.cart ?? cached?.cart ?? []) as any[],
        favorites: (server.favorites ?? cached?.favorites ?? []) as number[],
    };

    return {
        user: {
            ...realUser,
            state: {
                ...(realUser as any).state,
                ...cartFavorites,
                viewed: (cached?.viewed as Record<string, boolean>) ?? {},
            },
        } as IUserEntity,
        cartFavorites,
    };
};

const IDENTIFIER_CACHE_KEY = 'user_identifier';

const AuthProvider = ({children}: {children: ReactNode}) => {
    const [user, setUser] = useState<IUserEntity | undefined>(undefined);
    const [signInLoading, setSignInLoading] = useState<boolean>(false);
    const [userData, setUserData] = useState<Record<string, FormDataType>>();
    const [logOutMutation, {data: logOutData, error: logOutError}] = useLogOutMutation();
    const dispatch = useAppDispatch();
    const inFlightRef = useRef<boolean>(false);

    const {token} = useNotifications();
    useSyncUserState();

    const loadUser = useCallback(async () => {
        if (inFlightRef.current) return;
        inFlightRef.current = true;
        try {
            const result = await fetchUser();
            if (!result) {
                // Session dead — clear tokens so we don't retry on every render.
                clearUserTokens();
                setUser(undefined);
                return;
            }
            setUser(result.user);
            if (result.user.identifier) storage.set(IDENTIFIER_CACHE_KEY, result.user.identifier);
        } finally {
            inFlightRef.current = false;
        }
    }, []);

    const signIn = async (body: IAuthPostBody) => {
        if (!body) return;
        setSignInLoading(true);
        try {
            const res: any = await api.AuthProvider.auth('email', body);
            if (!res || isError(res)) {
                const msg = res?.message || 'Login failed';
                if (msg.includes('User is not activated')) {
                    // Carry the identifier + password so the OTP screen can call
                    // `activateUser` and then auto-log-in without asking again.
                    const identifier = body.authData?.find(f => f.marker === 'email')?.value as string | undefined;
                    const password = body.authData?.find(f => f.marker === 'password')?.value as string | undefined;
                    const qs = new URLSearchParams({
                        event: 'activate',
                        method: 'email',
                        ...(identifier ? {identifier: String(identifier)} : {}),
                        ...(password ? {password: String(password)} : {}),
                    }).toString();
                    router.navigate(`/(auth)/otp_screen?${qs}` as any);
                }
                throw new Error(msg);
            }
            // AuthProvider.auth() already put the tokens in SDK state and
            // called saveFunction (persists refresh to MMKV). setUserTokens
            // here just mirrors accessToken to MMKV so cold-start can seed
            // the SDK without waiting for proactive refresh.
            setUserTokens(res.accessToken, res.refreshToken);
            await loadUser();
        } finally {
            setSignInLoading(false);
        }
    };

    const logOut = async () => {
        // Best-effort push-token cleanup + server logout, but the local
        // session must be terminated even if the server call fails (e.g.
        // token already expired → 401 Unauthorized — happens all the time).
        try {
            if (token) await removePushToken(token);
        } catch {}
        try {
            await (logOutMutation() as any)?.unwrap?.();
        } catch {
            // Server said no — user is effectively logged out anyway.
        }
        removeUser();
    };

    const removeUser = () => {
        clearUserTokens();
        storage.remove('user_address_cache');
        storage.remove('user_profile_cache');
        storage.remove(IDENTIFIER_CACHE_KEY);
        clearCachedUserState();
        disableUserStateSync();
        dispatch((resetUserState as any)());
        setUserData(undefined);
        setUser(undefined);
    };

    useEffect(() => {
        // SDK was constructed with the persisted refreshToken (see api.ts), so
        // the first /me request will proactive-refresh. We just need to trigger it.
        const refresh = storage.getString('refresh');
        const access = storage.getString('access');
        if (refresh || access) {
            setUserTokens(access, refresh);
            loadUser();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!user) return;
        dispatch(initializeUserState(user.state));
    }, [user, dispatch]);

    useEffect(() => {
        if (!logOutData) return;
        removeUser();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [logOutData]);

    useEffect(() => {
        if (!user) return;
        const reducedFields = user?.formData?.reduce((acc: Record<string, FormDataType>, field) => {
            const marker = (field as {marker: string}).marker;
            const value = (field as {value: unknown}).value;
            if (userData?.[marker] !== value) acc[marker] = value as FormDataType;
            return acc;
        }, {});
        if (reducedFields && Object.keys(reducedFields).length > 0) {
            setUserData({...userData, ...reducedFields});
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    useEffect(() => {
        // Silent — logOut always cleans up locally (see logOut above).
        // Surfacing "Unauthorized" from an expired-token logout would just
        // confuse the user.
        if (logOutError) console.warn('logOut server call failed', logOutError);
    }, [logOutError]);

    const value = {
        logOut,
        signIn,
        refetch: () => loadUser(),
        removeUser,
        isLoading: signInLoading,
        signInLoading,
        user,
        userData,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};

export default AuthProvider;
