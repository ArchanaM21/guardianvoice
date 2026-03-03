import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  Linking,
} from "react-native";
import * as Location from "expo-location";
import { Audio } from "expo-av";
import * as Speech from "expo-speech";

export default function App() {
  const [location, setLocation] = useState(null);
  const [recording, setRecording] = useState(null);
  const [audioUri, setAudioUri] = useState(null);

  // 📞 Open Police Dialer
  const callPolice = () => {
    Linking.openURL("tel:100"); // India Police Emergency
  };

  // 🔊 Speak Emergency Message
  const speakEmergency = (lat, long) => {
    const message = `
      This is Indra Bani.
      I am in danger.
      Someone has harassed me.
      Please help me immediately.
      My location is latitude ${lat} and longitude ${long}.
    `;

    Speech.speak(message, {
      rate: 0.9,
      pitch: 1.0,
    });
  };

  const startSOS = async () => {
    try {
      // 1️⃣ Ask Location Permission
      const { status: locStatus } =
        await Location.requestForegroundPermissionsAsync();

      if (locStatus !== "granted") {
        Alert.alert("Location permission denied");
        return;
      }

      // 2️⃣ Get Location
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);

      // 3️⃣ Speak Emergency + Open Dialer
      speakEmergency(loc.coords.latitude, loc.coords.longitude);
      callPolice();

      // 4️⃣ Ask Microphone Permission
      const permission = await Audio.requestPermissionsAsync();

      if (!permission.granted) {
        Alert.alert("Microphone permission denied");
        return;
      }

      // 5️⃣ Start Recording
      const newRecording = new Audio.Recording();

      await newRecording.prepareToRecordAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      await newRecording.startAsync();
      setRecording(newRecording);

      Alert.alert("SOS Activated", "Recording Started");

      // 6️⃣ Auto Stop After 20 Seconds
      setTimeout(async () => {
        try {
          await newRecording.stopAndUnloadAsync();
          const uri = newRecording.getURI();
          setAudioUri(uri);
          setRecording(null);

          Alert.alert("Recording Saved");
          console.log("Audio saved at:", uri);
        } catch (err) {
          console.log("Stop error:", err);
        }
      }, 20000);
    } catch (error) {
      console.log("Error:", error);
      Alert.alert("Something went wrong");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Women Safety SOS</Text>

      <TouchableOpacity style={styles.button} onPress={startSOS}>
        <Text style={styles.buttonText}>PRESS SOS</Text>
      </TouchableOpacity>

      {location && (
        <View style={styles.locationBox}>
          <Text>Latitude: {location.latitude}</Text>
          <Text>Longitude: {location.longitude}</Text>
          <Text>
            Map: https://www.google.com/maps?q=
            {location.latitude},{location.longitude}
          </Text>
        </View>
      )}

      {audioUri && (
        <View style={{ marginTop: 20 }}>
          <Text>Audio Saved At:</Text>
          <Text style={{ fontSize: 12 }}>{audioUri}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 30,
  },
  button: {
    backgroundColor: "red",
    padding: 20,
    borderRadius: 100,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  locationBox: {
    marginTop: 30,
    padding: 10,
    alignItems: "center",
  },
});