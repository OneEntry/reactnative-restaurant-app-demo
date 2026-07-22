import React, {useMemo, useRef} from 'react';
import {Alert, Keyboard, View} from 'react-native';
import CustomInput from '@/components/shared/CustomInput';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAuth} from '@/state/contexts/AuthContext';
import {OsmAutocomplete} from '@/components/shared/OsmAutocomplete';
import {Formik, FormikProps, FormikValues} from 'formik';
import AppButton from '@/components/shared/AppButton';
import {api, storage} from '@/api/api';
import {IError} from 'oneentry/dist/base/utils';
import {parseUserAddress, serializeUserAddress} from '@/utils/userAddress';

// Local mirror of the last-saved address. /me is currently broken from RN
// (returns HTML from a proxy), so we cache locally to survive re-opens.
const ADDRESS_CACHE_KEY = 'user_address_cache';

type Props = {

}

const AddressForm: React.FC<Props> = ({}) => {
  const {userData, user, refetch} = useAuth();
  const ref = useRef<FormikProps<FormikValues>>(null);

  const initial = useMemo(() => {
    // Preferred source: userData from server. Fallback: local MMKV cache.
    const fromServer = parseUserAddress(userData?.user_address);
    if (fromServer.address || fromServer.flat || fromServer.floor) return fromServer;
    return parseUserAddress(storage.getString(ADDRESS_CACHE_KEY));
  }, [userData?.user_address]);

  const onSubmit = async (values: any) => {
    const formIdentifier = user?.formIdentifier || 'user';
    const serialized = serializeUserAddress({
      address: values.user_address ?? '',
      flat: values.user_flat ?? '',
      floor: values.user_floor ?? '',
    });

    // Cache locally FIRST — regardless of server response, the UI will remember
    // what the user entered even if /me responds with HTML on next open.
    storage.set(ADDRESS_CACHE_KEY, serialized);
    Keyboard.dismiss();
    ref?.current?.resetForm({
      values: {
        user_address: values.user_address ?? '',
        user_flat: values.user_flat ?? '',
        user_floor: values.user_floor ?? '',
      },
    });

    // Try the SDK first — it works for updateUser in most cases.
    try {
      const res: any = await api.Users.updateUser({
        formIdentifier,
        formData: [{marker: 'user_address', type: 'json', value: serialized}],
      });
      if (res && (res as IError).statusCode && (res as IError).statusCode >= 400) {
        throw new Error((res as IError).message || 'Server rejected update');
      }
      refetch();
      Alert.alert('Saved', 'Your address has been updated.');
      return;
    } catch (sdkErr) {
      // SDK path failed — try raw PUT so we have a chance even when SDK's
      // JSON parse chokes on the response.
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
            formData: [{marker: 'user_address', type: 'json', value: serialized}],
          }),
        });
        if (rawResp.status >= 400) {
          throw new Error(`Server ${rawResp.status}`);
        }
        refetch();
        Alert.alert('Saved', 'Your address has been updated (local + server).');
      } catch (rawErr: any) {
        Alert.alert(
          'Saved locally',
          'The address is cached on the device but could not be sent to the server right now.',
        );
      }
    }
  };

  return (
    <Formik
      enableReinitialize
      initialValues={{
        user_address: initial.address,
        user_flat: initial.flat,
        user_floor: initial.floor,
      }}
      innerRef={ref}
      onSubmit={onSubmit}>
      {({values, handleSubmit, handleChange, setFieldValue}) => (
        <View className={'gap-5'}>
          <View className={'items-start gap-2'}>
            <OsmAutocomplete
              showTitle={false}
              initialValue={values?.user_address}
              onChangeText={text => setFieldValue('user_address', text)}
              onSelect={place => setFieldValue('user_address', place.display_name)}
            />
          </View>
          <View className={'flex-row items-center'}>
            <View className={'items-start gap-2 flex-1'}>
              <Paragraph className={'w-[110px]'}>Floor</Paragraph>
              <CustomInput
                style={{width: 60, height: 32, fontSize: 14}}
                value={values?.user_floor}
                onChangeText={handleChange('user_floor')}
                type={'compact'}
              />
            </View>
            <View className={'items-start gap-2 flex-1'}>
              <Paragraph className={'w-[110px]'}>Flat</Paragraph>
              <CustomInput
                style={{width: 60, height: 32, fontSize: 14}}
                value={values?.user_flat}
                onChangeText={handleChange('user_flat')}
                type={'compact'}
              />
            </View>
          </View>
          <AppButton
            onPress={() => handleSubmit()}
            style={{width: 82}}
            title={'Save'}
            isInline
            type={'sm'}
          />
        </View>
      )}
    </Formik>
  );
};

export default AddressForm;
