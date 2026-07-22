// src/components/GlobalModalPortal.tsx
import React, {useRef, useState, ReactNode, useCallback} from 'react';
import {View, StyleSheet} from 'react-native';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import {useAppDispatch} from '@/state/hooks';
import {changeBottomSheetSnap} from '@/state/reducers/menuSlice';
import {useFocusEffect} from 'expo-router';

// реф для управления из любого места
export const globalModalRef = React.createRef<BottomSheet>();

// утилиты для открытия/закрытия
export function showModal(content: ReactNode) {
  setModalContent?.(content);
  globalModalRef.current?.expand();
}
export function hideModal() {
  globalModalRef.current?.close();
}

// локальный стейт для контента
let setModalContent: (c: ReactNode) => void;
export default function GlobalModalPortal() {
  const [modalContent, _setModalContent] = useState<ReactNode>(null);
  setModalContent = _setModalContent;
  const dispatch = useAppDispatch();

  const handleSheetChanges = useCallback((_from: number, index: number) => {
    dispatch(changeBottomSheetSnap(index));
  }, []);

  useFocusEffect(
    useCallback(() => {
      // Reset modal content when the screen comes into focus
      return () => {
        // This will be called when the screen loses focus
        setModalContent?.(null);
        dispatch(changeBottomSheetSnap(-1));

        hideModal();
      };
    }, [])
  );

  return (
    <BottomSheet
      ref={globalModalRef}
      index={-1}
      snapPoints={['40%', '60%', '80%']}
      style={styles.background}
      backgroundStyle={{backgroundColor: 'transparent'}}
      handleIndicatorStyle={styles.handle}
      onAnimate={handleSheetChanges}
      enableDynamicSizing={false}
      enableContentPanningGesture={false}
      enablePanDownToClose
      backdropComponent={props => {
        return (
          <BottomSheetBackdrop
            {...props}
            disappearsOnIndex={-1}
            appearsOnIndex={0}
            pressBehavior="close"
          />
        );
      }}>
      <BottomSheetScrollView
        scrollEnabled={true}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={styles.content}>
        {modalContent}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    backgroundColor: 'rgba(106, 108, 122, 0.9)',
    overflow: 'hidden', // важно для корректного скругления :contentReference[oaicite:2]{index=2}
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CCC',
    marginVertical: 8,
  },
  content: {
    padding: 16,
  },
});
