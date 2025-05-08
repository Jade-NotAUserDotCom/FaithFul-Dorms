import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BottomNav from "../components/BottomNav";

export default function CalendarScreen({ navigation }) {
  const currentYear = 2025;
  const years = [
    currentYear,
    currentYear + 1,
    currentYear + 2,
    currentYear + 3,
  ];
  const formattedYears = years.map(
    (year) => `${year}-${(year + 1).toString().slice(-2)}`
  );

  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await AsyncStorage.getItem("loggedInUser");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    };
    loadUser();
  }, []);

  const handleYearPress = (year) => {
    navigation.navigate("Menu", {
      selectedYear: parseInt(year),
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Image source={require("../assets/Logo.png")} style={styles.logo} />
        <Text style={styles.headerTitle}>Calendar</Text>
      </View>

      <FlatList
        data={formattedYears}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.menuList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => handleYearPress(item.split("-")[0])}
          >
            <Text style={styles.itemName}>{item}</Text>
          </TouchableOpacity>
        )}
      />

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
  menuList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  menuItem: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  itemName: {
    fontSize: 20,
    fontWeight: "bold",
  },
});
