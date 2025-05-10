// screens/MenuScreen.js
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
import { rooms as roomsData } from "../data/rooms";
import BottomNav from "../components/BottomNav";

const getImageSource = (imageName) => {
  if (imageName === "DormPic.jpeg") {
    // Ensure the case matches the filename exactly
    return require("../assets/Dormpic.jpeg"); // Correct image path
  }
  return null;
};

export default function MenuScreen({ navigation, route }) {
  const selectedYear = route.params?.selectedYear || 2025;
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [user, setUser] = useState(null);
  const [userEmail, setUserEmail] = useState(null);
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    const fetchUserAndRooms = async () => {
      const storedUser = await AsyncStorage.getItem("loggedInUser");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setUserEmail(parsedUser.email);
      }

      // Clear old rooms data if it exists
      await AsyncStorage.removeItem("roomsData"); // Remove old rooms data

      const storedRooms = await AsyncStorage.getItem("roomsData");
      if (storedRooms) {
        setRooms(JSON.parse(storedRooms));
      } else {
        await AsyncStorage.setItem("roomsData", JSON.stringify(roomsData)); // Update with your actual rooms data
        setRooms(roomsData);
      }
    };
    fetchUserAndRooms();
  }, [route.params?.selectedYear]);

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

  const handleCancelRent = async () => {
    const updatedRooms = rooms.map((room) => {
      if (room.id === selectedRoom.id) {
        const updatedRented = { ...room.rented };
        delete updatedRented[selectedYear];
        return { ...room, rented: updatedRented };
      }
      return room;
    });
    setRooms(updatedRooms);
    await AsyncStorage.setItem("roomsData", JSON.stringify(updatedRooms));
    setModalVisible(false);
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
        <Image source={require("../assets/Logo.jpg")} style={styles.logo} />
        <Text style={styles.headerTitle}>
          Rooms ({selectedYear}–{selectedYear + 1})
        </Text>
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
                source={getImageSource(selectedRoom.image)}
                style={{
                  width: "100%",
                  height: 180,
                  borderRadius: 10,
                  marginBottom: 15,
                }}
              />

              <Text style={styles.modalTitle}>{selectedRoom.name}</Text>

              {selectedRoom.rented[selectedYear] === userEmail ? (
                <Text style={styles.modalUnavailable}>
                  You have already rented this room.
                </Text>
              ) : selectedRoom.rented[selectedYear] ? (
                <Text style={styles.modalUnavailable}>
                  This room is not available.
                </Text>
              ) : (
                <Text style={styles.modalAvailable}>
                  This room is available.
                </Text>
              )}

              <Text style={styles.modalDetail}>{selectedRoom.details}</Text>

              <View
                style={{
                  flexDirection: "row",
                  marginTop: 30,
                  alignSelf: "flex-end",
                }}
              >
                <TouchableOpacity
                  style={[
                    styles.modalButton,
                    { backgroundColor: "#000", marginRight: 10 },
                  ]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.modalButtonText}>Close</Text>
                </TouchableOpacity>

                {selectedRoom.rented[selectedYear] === userEmail ? (
                  <TouchableOpacity
                    style={[styles.modalButton, { backgroundColor: "#dc3545" }]}
                    onPress={handleCancelRent}
                  >
                    <Text style={styles.modalButtonText}>Cancel</Text>
                  </TouchableOpacity>
                ) : selectedRoom.rented[selectedYear] ? (
                  <TouchableOpacity
                    style={[styles.modalButton, styles.disabledButton]}
                    disabled={true}
                  >
                    <Text style={styles.modalButtonText}>
                      This room is not available
                    </Text>
                  </TouchableOpacity>
                ) : hasUserRentedAnyRoom() ? (
                  <TouchableOpacity
                    style={[styles.modalButton, styles.disabledButton]}
                    disabled={true}
                  >
                    <Text style={styles.modalButtonText}>
                      Already rented a room
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.modalButton, { backgroundColor: "#28a745" }]}
                    onPress={handleRent}
                  >
                    <Text style={styles.modalButtonText}>Rent</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </Modal>
      )}

      <BottomNav user={user} />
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
  unavailable: { color: "red", fontStyle: "italic", marginTop: 5 },
  userRented: { color: "red", fontStyle: "italic", marginTop: 5 },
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
    alignItems: "flex-start",
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  modalDetail: { fontSize: 16 },
  modalAvailable: { color: "green", fontStyle: "italic", marginBottom: 10 },
  modalUnavailable: { color: "red", fontStyle: "italic", marginBottom: 10 },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  modalButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  disabledButton: {
    backgroundColor: "#888",
  },
});
