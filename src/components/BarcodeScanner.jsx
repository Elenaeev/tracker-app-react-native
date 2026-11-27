
import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Colors } from '../constants/theme';
import AppText from './AppText';

export default function BarcodeScanner({ onScanned, onClose }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <Modal>
        <View style={styles.center}>
          <Text>Camera permission is required to scan barcodes.</Text>
          <Pressable style={styles.button} onPress={requestPermission}>
            <Text style={styles.buttonText}>Allow camera</Text>
          </Pressable>
        </View>
      </Modal>

    );
  }

  return (
    <Modal style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: [
            'ean13',
            'ean8',
            'upc_a',
            'upc_e',
            'qr',
            'code128',
            ],
        }}
        onBarcodeScanned={
          scanned
            ? undefined
            : ({ data, type }) => {
                setScanned(true);
                onScanned(data, type);
              }
        }
      />

      <View style={styles.overlay}>
        <AppText style={styles.title}>Scan food barcode</AppText>
        <View style={styles.scanFrame} />
        <AppText style={styles.hint}>
          Align the barcode within the frame
        </AppText>

        <Pressable style={styles.button} onPress={onClose}>
          <AppText style={styles.buttonAppText}>Cancel</AppText>
        </Pressable>

        {scanned && (
          <Pressable
            style={styles.button}
            onPress={() => setScanned(false)}
          >
            <AppText style={styles.buttonText}>Scan again</AppText>
          </Pressable>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    flex: 1,
    backgroundColor: '#000',
    
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 20,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  scanFrame: {
    width: '90%',
    height: 150,
    borderWidth: 3,
    borderColor: Colors.secondary,
    borderRadius: 12,
  },
  hint: {
    color: '#fff',
    textAlign: 'center',
  },
  button: {
    backgroundColor: Colors.secondary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
