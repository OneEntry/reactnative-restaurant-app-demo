import React, {useMemo} from 'react';
import {Alert, Keyboard, Pressable, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import CustomInput from '@/components/shared/CustomInput';
import {useAuth} from '@/state/contexts/AuthContext';
import AppButton from '@/components/shared/AppButton';
import {hideModal} from '@/components/shared/GlobalModalPortal';
import {Formik, FormikProps, FormikValues} from 'formik';
import {api, storage} from '@/api/api';
import {IAttributes, IError} from 'oneentry/dist/base/utils';
import {useGetFormByMarkerQuery} from '@/api';
import {useFormConfig} from '@/hooks/useFormConfig';

type Props = {};

const EDITABLE_MARKERS = ['phone', 'username', 'surname'] as const;

// Local mirror of profile fields. GET /me is currently broken from RN
// (proxy returns HTML), so we cache locally to survive re-opens even when
// the server never responds with a valid user body.
const PROFILE_CACHE_KEY = 'user_profile_cache';

type CachedProfile = {
  phone?: string;
  username?: string;
  surname?: string;
  email_notifications?: string;
};

const readProfileCache = (): CachedProfile => {
  try {
    const raw = storage.getString(PROFILE_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed as CachedProfile;
  } catch {}
  return {};
};

const writeProfileCache = (data: CachedProfile) => {
  try {
    storage.set(PROFILE_CACHE_KEY, JSON.stringify(data));
  } catch {}
};

const ProfileForm: React.FC<Props> = ({}) => {
  const {userData, user, logOut, removeUser, refetch} = useAuth();
  const innerRef = React.useRef<FormikProps<FormikValues>>(null);
  const {data: form} = useGetFormByMarkerQuery({marker: 'user'});
  const {fields} = useFormConfig(form?.attributes as unknown as IAttributes[]);

  // MMKV fallback — read once per mount; enableReinitialize on Formik picks up
  // changes if userData arrives later.
  const cached = useMemo(readProfileCache, []);

  const pickField = (marker: keyof CachedProfile): string => {
    const fromServer = userData?.[marker] as unknown;
    if (typeof fromServer === 'string' && fromServer.length > 0) return fromServer;
    return cached[marker] ?? '';
  };

  const emailNotificationsEnabled = useMemo(() => {
    const serverVal = userData?.email_notifications as unknown;
    if (typeof serverVal === 'string' && serverVal.length > 0) return true;
    const cachedVal = cached.email_notifications;
    return typeof cachedVal === 'string' && cachedVal.length > 0;
  }, [userData?.email_notifications, cached.email_notifications]);

  const onLogout = () => {
    logOut();
    hideModal();
  };

  const onDelete = async () => {
    try {
      const res = await api.Users.deleteUser();
      if ((res as IError)?.statusCode >= 400) {
        throw new Error((res as IError)?.message);
      }
      removeUser();
      hideModal();
    } catch (e: any) {
      Alert.alert(e?.message ?? 'Failed to delete account');
    }
  };

  const onSubmit = async (values: FormikValues) => {
    const formIdentifier = user?.formIdentifier || 'user';
    const emailNotifValue = values.email_notifications ? 'on' : '';

    // Persist locally FIRST so the UI remembers user input even if the server
    // path silently fails (broken /me on next open leaves userData empty).
    writeProfileCache({
      phone: (values.phone as string) ?? '',
      username: (values.username as string) ?? '',
      surname: (values.surname as string) ?? '',
      email_notifications: emailNotifValue,
    });

    Keyboard.dismiss();
    innerRef?.current?.resetForm({values});

    const formData: Array<{marker: string; value: string; type: string}> = [
      ...EDITABLE_MARKERS.map(marker => ({
        marker: marker as string,
        value: (values[marker] ?? '') as string,
        type: fields[marker]?.type ?? 'string',
      })),
      {
        marker: 'email_notifications',
        value: emailNotifValue,
        type: 'string',
      },
    ];

    // Try SDK updateUser first.
    try {
      const res: any = await api.Users.updateUser({formIdentifier, formData});
      if (res && (res as IError).statusCode && (res as IError).statusCode >= 400) {
        throw new Error((res as IError).message || 'Server rejected update');
      }
      refetch();
      Alert.alert('Saved', 'Your profile has been updated.');
      return;
    } catch (sdkErr) {
      // SDK path failed — try a raw PUT to /api/content/users/me. Matches the
      // AddressForm workaround; verified to work when the SDK's JSON parse
      // chokes on the response.
      try {
        const stateAny = (api as any).AuthProvider?.state ?? (api as any).state;
        const baseUrl = stateAny?.url;
        const appToken = stateAny?.token;
        const accessToken = stateAny?.accessToken;
        const rawResp = await fetch(`${baseUrl}/api/content/users/me?langCode=en_US`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-app-token': appToken ?? '',
            ...(accessToken ? {Authorization: `Bearer ${accessToken}`} : {}),
          },
          body: JSON.stringify({
            langCode: 'en_US',
            formIdentifier,
            formData,
          }),
        });
        if (rawResp.status >= 400) {
          throw new Error(`Server ${rawResp.status}`);
        }
        refetch();
        Alert.alert('Saved', 'Your profile has been updated (local + server).');
      } catch (rawErr: any) {
        Alert.alert(
          'Saved locally',
          'Profile is cached on the device but could not be sent to the server right now.',
        );
      }
    }
  };

  const email = (userData?.email as unknown as string) || user?.identifier || '';

  return (
    <View className={'gap-3.5'}>
      <Formik
        innerRef={innerRef}
        enableReinitialize
        initialValues={{
          phone: pickField('phone'),
          username: pickField('username'),
          surname: pickField('surname'),
          email_notifications: emailNotificationsEnabled,
        }}
        onSubmit={onSubmit}>
        {({values, setFieldValue, dirty, handleSubmit}) => (
          <>
            <View className={'flex-row items-center gap-2'}>
              <Paragraph className={'w-[110px]'}>{fields?.email?.title || 'Email'}</Paragraph>
              <Paragraph size={14} color={'light'} style={{flex: 1}}>{email}</Paragraph>
            </View>
            <View className={'flex-row items-center gap-2'}>
              <Paragraph className={'w-[110px]'}>{fields?.phone?.title || 'Phone'}</Paragraph>
              <CustomInput
                style={{width: 171, height: 32, fontSize: 14}}
                value={(values.phone as string) || ''}
                onChangeText={value => setFieldValue('phone', value)}
                placeholder={fields?.phone?.placeholder}
                type={'compact'}
              />
            </View>
            <View className={'flex-row items-center gap-2'}>
              <Paragraph className={'w-[110px]'}>{fields?.username?.title || 'Username'}</Paragraph>
              <CustomInput
                style={{width: 171, height: 32, fontSize: 14}}
                value={(values.username as string) || ''}
                onChangeText={value => setFieldValue('username', value)}
                placeholder={fields?.username?.placeholder}
                type={'compact'}
              />
            </View>
            <View className={'flex-row items-center gap-2'}>
              <Paragraph className={'w-[110px]'}>{fields?.surname?.title || 'Surname'}</Paragraph>
              <CustomInput
                style={{width: 171, height: 32, fontSize: 14}}
                value={(values.surname as string) || ''}
                onChangeText={value => setFieldValue('surname', value)}
                placeholder={fields?.surname?.placeholder}
                type={'compact'}
              />
            </View>
            <Pressable
              onPress={() => setFieldValue('email_notifications', !values.email_notifications)}
              className={'flex-row items-center gap-2'}>
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderWidth: 1,
                  borderColor: '#DFE9F9',
                  backgroundColor: values.email_notifications ? '#EC722B' : 'transparent',
                  borderRadius: 3,
                }}
              />
              <Paragraph size={14}>Email notifications</Paragraph>
            </Pressable>
            <View className={'flex-row gap-5'}>
              <AppButton
                onPress={() => handleSubmit()}
                disabled={!dirty}
                style={{width: 82}}
                title={dirty ? 'Save' : 'Edit'}
                isInline
                type={'sm'}
              />
              <AppButton onPress={onLogout} title={'Log Out'} isInline type={'sm'} color={'red'} />
              <AppButton onPress={onDelete} title={'Delete Account'} isInline type={'sm'} color={'red'} />
            </View>
          </>
        )}
      </Formik>
    </View>
  );
};

export default ProfileForm;
