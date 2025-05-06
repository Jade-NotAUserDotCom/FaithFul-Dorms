import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import rooms from "../rooms"; // ✅ Imported from external file
import { currentUser } from "../sampleAccounts"; // Assume current user is set here

export default function MenuScreen({ route, navigation }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedYear, setSelectedYear] = useState(2025);

  useEffect(() => {
    if (route.params?.selectedYear) {
      setSelectedYear(route.params.selectedYear);
    }
  }, [route.params?.selectedYear]);

  const showModal = (room) => {
    setSelectedRoom(room);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedRoom(null);
  };

  const formatYear = (year) => `${year}-${(year + 1).toString().slice(-2)}`;

  const handleRentRoom = () => {
    const yearStr = selectedYear.toString();
    if (!selectedRoom.rented[yearStr]) {
      selectedRoom.rented[yearStr] = currentUser.email;
      alert(`${selectedRoom.name} has been rented by ${currentUser.name}!`);
      closeModal();
    }
  };

  const getRentButtonLabel = () => {
    const yearStr = selectedYear.toString();
    const renter = selectedRoom.rented[yearStr];
    if (renter === currentUser.email) {
      return "You have rented this room";
    } else if (renter) {
      return `${renter} rented this room`;
    }
    return "Rent";
  };

  const isRentButtonDisabled = () => {
    const yearStr = selectedYear.toString();
    const renter = selectedRoom.rented[yearStr];
    return !!renter && renter !== currentUser.email;
  };

  const { user } = route.params || {};

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Image source={require("../assets/Logo.png")} style={styles.logo} />
          <Text style={styles.headerTitle}>
            Showing year: {formatYear(selectedYear)}
          </Text>
        </View>

        <FlatList
          data={rooms}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.menuList}
          renderItem={({ item }) => {
            const isRented = item.rented[selectedYear];
            const rentedBy = isRented ? item.rented[selectedYear] : null;
            const isCurrentUser = rentedBy === currentUser.email;
            return (
              <View style={styles.menuItem}>
                <Image source={{ uri: item.image }} style={styles.itemImage} />
                <View>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                  <Text
                    style={[
                      styles.itemAvailability,
                      { color: rentedBy ? "red" : "green" },
                    ]}
                  >
                    {rentedBy
                      ? `Rented by ${isCurrentUser ? "you" : rentedBy}`
                      : "Available"}
                  </Text>
                  <TouchableOpacity
                    style={styles.button}
                    onPress={() => showModal(item)}
                  >
                    <Text style={styles.buttonText}>More</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />

        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={closeModal}
        >
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>{selectedRoom?.name}</Text>
              <Text style={styles.modalDetails}>{selectedRoom?.details}</Text>

              <View style={styles.modalButtonsRow}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.blackButton]}
                  onPress={closeModal}
                >
                  <Text style={styles.modalButtonText}>Close</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalButton,
                    isRentButtonDisabled() && styles.rentButtonDisabled,
                  ]}
                  onPress={handleRentRoom}
                  disabled={isRentButtonDisabled()}
                >
                  <Text style={styles.modalButtonText}>
                    {getRentButtonLabel()}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.navItem}>
            <Ionicons name="home" size={24} color="#333" />
            <Text style={styles.navLabel}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigation.navigate("Calendar")}
          >
            <Ionicons name="calendar" size={24} color="#333" />
            <Text style={styles.navLabel}>Calendar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Ionicons name="person" size={24} color="#333" />
            <Text style={styles.navLabel}>Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#e6f0ff" },
  container: { flex: 1 },
  header: { alignItems: "center", paddingVertical: 20 },
  logo: { width: 120, height: 120, borderRadius: 60 },
  headerTitle: { fontSize: 20, fontWeight: "bold", marginTop: 10 },
  menuList: { paddingHorizontal: 20, paddingBottom: 100 },
  menuItem: {
    flexDirection: "row",
    marginBottom: 15,
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  itemImage: { width: 80, height: 80, marginRight: 15, borderRadius: 10 },
  itemName: { fontSize: 18, fontWeight: "bold" },
  itemPrice: { fontSize: 16, color: "#666" },
  itemAvailability: { fontSize: 14, marginTop: 5 },
  button: {
    backgroundColor: "#000",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 10,
  },
  buttonText: { color: "#fff", textAlign: "center" },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    backgroundColor: "#fff",
    padding: 30,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  modalDetails: {
    fontSize: 16,
    color: "#666",
    marginBottom: 20,
    textAlign: "center",
  },
  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignSelf: "stretch",
    marginTop: 10,
  },
  modalButton: {
    backgroundColor: "#008000",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginLeft: 10,
    flex: 1,
  },
  rentButtonDisabled: { backgroundColor: "#ccc" },
  blackButton: { backgroundColor: "#000" },
  modalButtonText: { color: "#fff", textAlign: "center", fontSize: 14 },
  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  navItem: { alignItems: "center" },
  navLabel: { fontSize: 12, color: "#333", marginTop: 2 },
});
