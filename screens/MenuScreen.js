import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { rooms as initialRooms } from "../data/rooms";
import BottomNav from "../components/BottomNav";

export default function MenuScreen({ navigation, route }) {
  const selectedYear = route.params?.selectedYear || 2025;
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [userEmail, setUserEmail] = useState(null);
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    const fetchUserAndRooms = async () => {
      const user = await AsyncStorage.getItem("loggedInUser");
      if (user) setUserEmail(JSON.parse(user).email);

      try {
        const storedRooms = await AsyncStorage.getItem("roomsData");
        if (storedRooms && storedRooms !== "undefined") {
          const parsedRooms = JSON.parse(storedRooms);
          setRooms(parsedRooms);
        } else {
          await AsyncStorage.setItem("roomsData", JSON.stringify(initialRooms));
          setRooms(initialRooms);
        }
      } catch (error) {
        console.error("Failed to load rooms:", error);
        await AsyncStorage.setItem("roomsData", JSON.stringify(initialRooms));
        setRooms(initialRooms);
      }
    };

    fetchUserAndRooms();
  }, []);

  const handleRent = async () => {
    const updatedRooms = rooms.map((room) => {
      if (room.id === selectedRoom.id) {
        const updatedRented = { ...room.rented, [selectedYear]: userEmail };
        return { ...room, rented: updatedRented };
      }
      return room;
    });

    setRooms(updatedRooms);
    await AsyncStorage.setItem("roomsData", JSON.stringify(updatedRooms));
    setModalVisible(false);
  };

  const hasUserRentedAnyRoom = () => {
    return rooms.some((room) => room.rented[selectedYear] === userEmail);
  };

  const renderRoom = ({ item }) => {
    const rentedEmail = item.rented[selectedYear];
    let statusText = "Available";
    let statusStyle = styles.available;

    if (rentedEmail && rentedEmail !== userEmail) {
      statusText = "This room is unavailable";
      statusStyle = styles.unavailable;
    } else if (rentedEmail === userEmail) {
      statusText = "You have already rented this room";
      statusStyle = styles.userRented;
    }

    return (
      <View style={styles.roomCard}>
        <Text style={styles.roomName}>{item.name}</Text>
        <Text style={styles.roomPrice}>${item.price}.00</Text>
        <Text style={statusStyle}>{statusText}</Text>
        <TouchableOpacity
          style={styles.moreButton}
          onPress={() => {
            setSelectedRoom(item);
            setModalVisible(true);
          }}
        >
          <Text style={styles.moreButtonText}>More</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Image source={require("../assets/Logo.png")} style={styles.logo} />
        <Text style={styles.headerTitle}>Rooms</Text>
      </View>

      <FlatList
        data={rooms}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.roomList}
        renderItem={renderRoom}
      />

      {selectedRoom && (
        <Modal animationType="slide" transparent={true} visible={modalVisible}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Image
                source={{ uri: selectedRoom.image }}
                style={{ width: 250, height: 150, marginBottom: 10 }}
              />
              <Text style={styles.modalTitle}>{selectedRoom.name}</Text>
              <Text style={styles.modalDetail}>${selectedRoom.price}.00</Text>
              <Text style={styles.modalDetail}>{selectedRoom.details}</Text>

              {selectedRoom.rented[selectedYear] === userEmail ? (
                <Text style={styles.userRented}>
                  You have already rented this room
                </Text>
              ) : selectedRoom.rented[selectedYear] ? (
                <Text style={styles.unavailable}>This room is unavailable</Text>
              ) : hasUserRentedAnyRoom() ? (
                <Text style={styles.userRented}>
                  You already rented another room
                </Text>
              ) : (
                <TouchableOpacity
                  style={styles.rentButton}
                  onPress={handleRent}
                >
                  <Text style={styles.rentButtonText}>Rent</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={{ color: "blue", marginTop: 20 }}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      <BottomNav navigation={navigation} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#e6f0ff" },
  header: { alignItems: "center", paddingVertical: 20 },
  logo: { width: 100, height: 100, borderRadius: 50, marginBottom: 10 },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  roomList: { paddingHorizontal: 20, paddingBottom: 100 },
  roomCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  roomName: { fontSize: 16, fontWeight: "bold" },
  roomPrice: { fontSize: 14, color: "#555" },
  available: { color: "green", fontStyle: "italic", marginTop: 5 },
  unavailable: { color: "green", fontStyle: "italic", marginTop: 5 },
  userRented: { color: "green", fontStyle: "italic", marginTop: 5 },
  moreButton: {
    marginTop: 10,
    backgroundColor: "#000",
    padding: 10,
    borderRadius: 5,
    alignSelf: "flex-start",
  },
  moreButtonText: { color: "#fff" },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    margin: 20,
    padding: 30,
    borderRadius: 10,
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  modalDetail: { fontSize: 16, marginBottom: 10, textAlign: "center" },
  rentButton: {
    marginTop: 20,
    backgroundColor: "#28a745",
    padding: 10,
    borderRadius: 5,
  },
  rentButtonText: { color: "#fff" },
});
