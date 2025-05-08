import React from "react";
import { View, Text, Image, StyleSheet, SafeAreaView } from "react-native";
import BottomNav from "../components/BottomNav";

export default function ProfileScreen({ route }) {
  const { user } = route.params || {};

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Image source={require("../assets/Logo.png")} style={styles.logo} />
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <View style={styles.profileSection}>
        <Image
          source={require("../assets/Profile.png")}
          style={styles.profileImage}
        />
        <Text style={styles.userName}>{user ? user.name : "Guest"}</Text>
      </View>

      <BottomNav user={user} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#e6f0ff",
  },
  header: {
    alignItems: "center",
    paddingVertical: 20,
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: "cover",
    borderRadius: 50,
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  profileSection: {
    alignItems: "center",
    marginTop: 30,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
  },
  userName: {
    fontSize: 20,
    fontWeight: "600",
  },
});
