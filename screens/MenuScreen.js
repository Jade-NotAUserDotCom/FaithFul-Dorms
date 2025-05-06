import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Button,
  Modal,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import BottomNav from "../components/BottomNav";

const MenuScreen = ({ navigation }) => {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const storedRooms = await AsyncStorage.getItem("rooms");
      const storedUser = await AsyncStorage.getItem("loggedInUser");
      const storedYear = await AsyncStorage.getItem("selectedYear");
      if (storedRooms) setRooms(JSON.parse(storedRooms));
      if (storedUser) setLoggedInUser(JSON.parse(storedUser));
      if (storedYear) setSelectedYear(parseInt(storedYear));
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const handleRent = async () => {
    if (!selectedRoom || !loggedInUser) return;

    const updatedRooms = rooms.map((room) => {
      if (room.id === selectedRoom.id) {
        const updatedRented = {
          ...(room.rented || {}),
          [selectedYear]: {
            by: loggedInUser.email,
            name: loggedInUser.name,
          },
        };
        return { ...room, rented: updatedRented };
      }
      return room;
    });

    await AsyncStorage.setItem("rooms", JSON.stringify(updatedRooms));
    setRooms(updatedRooms);
    setModalVisible(false);
  };

  const openModal = (room) => {
    setSelectedRoom(room);
    setModalVisible(true);
  };

  const getRentStatus = (room) => {
    const yearData = room.rented?.[selectedYear];
    if (yearData?.by === loggedInUser?.email) {
      return "You have rented this room";
    } else if (yearData?.by) {
      return `Someone has rented this room (${yearData.name})`;
    } else if (
      rooms.some((r) => r.rented?.[selectedYear]?.by === loggedInUser?.email)
    ) {
      return "You have a room rented already";
    }
    return "Rent";
  };

  const isRentButtonDisabled = (room) => {
    const currentYearData = room.rented?.[selectedYear];
    const isRoomRented = currentYearData?.by;
    const userAlreadyRented = rooms.some(
      (r) => r.rented?.[selectedYear]?.by === loggedInUser?.email
    );

    if (!isRoomRented && !userAlreadyRented) return false;
    if (isRoomRented && isRoomRented === loggedInUser?.email) return false;
    return true;
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.roomName}>{item.name}</Text>
      <Button
        title={getRentStatus(item)}
        onPress={() => openModal(item)}
        disabled={isRentButtonDisabled(item)}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Available Rooms for {selectedYear}</Text>
      <FlatList
        data={rooms}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
      />
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text>Confirm rental of {selectedRoom?.name}?</Text>
            <View style={styles.modalButtons}>
              <Button title="Cancel" onPress={() => setModalVisible(false)} />
              <Button title="Confirm" onPress={handleRent} />
            </View>
          </View>
        </View>
      </Modal>
      <BottomNav navigation={navigation} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  card: {
    marginBottom: 12,
    padding: 16,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
  },
  roomName: { fontSize: 16, fontWeight: "bold", marginBottom: 8 },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: "80%",
    padding: 20,
    backgroundColor: "white",
    borderRadius: 8,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
});

export default MenuScreen;
