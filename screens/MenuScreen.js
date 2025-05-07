import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Button,
  Modal,
  Image,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import roomsData from "../data/rooms";
import BottomNav from "../components/BottomNav";

const CURRENT_YEAR = new Date().getFullYear();

export default function MenuScreen({ navigation, route }) {
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    const loadUser = async () => {
      const userData = await AsyncStorage.getItem("currentUser");
      if (userData) setCurrentUser(JSON.parse(userData));
    };

    loadUser();
    setRooms(roomsData);
  }, []);

  useEffect(() => {
    if (route.params?.year) {
      setSelectedYear(route.params.year);
    }
  }, [route.params?.year]);

  const handleRent = (roomId) => {
    const updatedRooms = rooms.map((room) => {
      if (room.id === roomId) {
        return {
          ...room,
          rented: {
            ...room.rented,
            [selectedYear]: currentUser.email,
          },
        };
      }
      return room;
    });

    setRooms(updatedRooms);
    setModalVisible(false);
  };

  const isRoomRentedByUser = () => {
    return rooms.some(
      (room) => room.rented[selectedYear] === currentUser?.email
    );
  };

  const renderRoom = ({ item }) => {
    const isRented = item.rented[selectedYear];
    const userHasRented = isRoomRentedByUser();
    const isRentedByUser = isRented === currentUser?.email;

    let rentButtonText = "Rent";
    if (isRented && !isRentedByUser)
      rentButtonText = "Someone has rented this room";
    if (!isRented && userHasRented && !isRentedByUser)
      rentButtonText = "You have a room rented already";
    if (isRentedByUser) rentButtonText = "You rented this room";

    return (
      <View style={styles.roomCard}>
        <Text style={styles.roomTitle}>{item.name}</Text>
        <Text style={styles.roomPrice}>${item.price} / night</Text>
        <Button
          title="More"
          onPress={() => {
            setSelectedRoom({ ...item, rentButtonText });
            setModalVisible(true);
          }}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.yearText}>Rooms for {selectedYear}</Text>
      <FlatList
        data={rooms}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderRoom}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {selectedRoom && (
        <Modal visible={modalVisible} animationType="slide" transparent>
          <View style={styles.modalView}>
            <Image
              source={{ uri: selectedRoom.image }}
              style={styles.modalImage}
            />
            <Text style={styles.modalTitle}>{selectedRoom.name}</Text>
            <Text style={styles.modalDetails}>{selectedRoom.details}</Text>
            <Text style={styles.modalPrice}>${selectedRoom.price} / night</Text>

            {selectedRoom.rentButtonText === "Rent" ? (
              <Button
                title="Rent"
                onPress={() => handleRent(selectedRoom.id)}
              />
            ) : (
              <Text style={styles.disabledText}>
                {selectedRoom.rentButtonText}
              </Text>
            )}

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </Modal>
      )}

      <BottomNav navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  yearText: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  roomCard: {
    backgroundColor: "#eee",
    padding: 16,
    marginBottom: 10,
    borderRadius: 10,
  },
  roomTitle: { fontSize: 18, fontWeight: "bold" },
  roomPrice: { fontSize: 16, color: "green", marginBottom: 8 },
  modalView: {
    backgroundColor: "white",
    margin: 20,
    padding: 20,
    borderRadius: 15,
    elevation: 5,
    alignItems: "center",
    flex: 1,
    marginTop: 100,
    marginBottom: 100,
  },
  modalTitle: { fontSize: 22, fontWeight: "bold", marginVertical: 10 },
  modalDetails: { fontSize: 16, marginVertical: 10, textAlign: "center" },
  modalPrice: { fontSize: 18, color: "green", marginVertical: 5 },
  modalImage: { width: "100%", height: 200, borderRadius: 10 },
  disabledText: {
    marginTop: 10,
    fontSize: 16,
    color: "gray",
    fontStyle: "italic",
  },
  closeButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#222",
    borderRadius: 10,
  },
  closeButtonText: { color: "white" },
});
