import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";
import { useTriage } from "../src/context/TriageContext";
import { uploadImage } from "../src/api/client";
import {
  Card,
  LargeTitle,
  PrimaryButton,
  Screen,
  SecondaryButton,
  StepPill,
  Subtitle,
} from "../src/components/ui";
import { COLORS } from "../src/constants";

export default function PhotoScreen() {
  const { sessionId, photoUri, setPhoto, setImageMetadata } = useTriage();

  async function pickImage(useCamera: boolean) {
    const perm = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setPhoto(asset.uri, asset.mimeType ?? "image/jpeg");
    }
  }

  async function continueNext() {
    if (photoUri && sessionId && !sessionId.startsWith("local-")) {
      try {
        const meta = await uploadImage(sessionId, photoUri, "image/jpeg");
        setImageMetadata(meta as unknown as Record<string, unknown>);
      } catch {
        setImageMetadata(null);
      }
    }
    router.push("/review");
  }

  function skip() {
    setPhoto(null);
    setImageMetadata(null);
    router.push("/review");
  }

  return (
    <Screen style={{ paddingTop: 56 }}>
      <StepPill current={3} total={4} />
      <LargeTitle>Photo</LargeTitle>
      <Subtitle>
        You may add a photo for your records. In the MVP, images are not used for diagnosis or
        injury detection.
      </Subtitle>
      <Card>
        <Text style={styles.note}>
          Image classifier is not enabled. Uploaded images are not analyzed for medical conditions.
        </Text>
      </Card>
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.preview} accessibilityLabel="Selected photo preview" />
      ) : null}
      <PrimaryButton label="Take photo" onPress={() => pickImage(true)} />
      <PrimaryButton label="Choose from library" onPress={() => pickImage(false)} />
      <SecondaryButton label="Skip" onPress={skip} />
      {photoUri && <PrimaryButton label="Continue" onPress={continueNext} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 14, color: COLORS.muted, lineHeight: 20 },
  preview: { width: "100%", height: 200, borderRadius: 12, marginBottom: 16 },
});
