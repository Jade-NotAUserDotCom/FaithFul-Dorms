import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

export default function BottomNav({ user }) {
  const navigation = useNavigation();
  const route = useRoute();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => navigation.navigate("Menu", { user })}
        style={styles.icon}
      >
        <Ionicons
          name="home"
          size={32}
          color={route.name === "Menu" ? "#007bff" : "#ccc"}
        />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate("Calendar", { user })}
        style={styles.icon}
      >
        <Ionicons
          name="calendar"
          size={32}
          color={route.name === "Calendar" ? "#007bff" : "#ccc"}
        />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate("Profile", { user })}
        style={styles.icon}
      >
        <Ionicons
          name="person-circle"
          size={32}
          color={route.name === "Profile" ? "#007bff" : "#ccc"}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    backgroundColor: "#fff",
    position: "absolute",
    bottom: 0,
    width: "100%",
  },
  icon: {
    alignItems: "center",
  },
});
