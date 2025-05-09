import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BottomNav from "../components/BottomNav";
import { sampleAccounts } from "../data/sampleAccounts";
import { rooms } from "../data/rooms";

export default function ProfileScreen({ route, navigation }) {
  const { user } = route.params || {};
  const [userData, setUserData] = useState(user);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState("");
  const [currentInput, setCurrentInput] = useState("");
  const [newInput, setNewInput] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await AsyncStorage.getItem("loggedInUser");
      if (!storedUser) {
        navigation.replace("Login");
      }
    };
    loadUser();
  }, []);

  const openModal = (type) => {
    setModalType(type);
    setModalVisible(true);
    setCurrentInput("");
    setNewInput("");
  };

  const closeModal = () => {
    setModalVisible(false);
  };

  const updateAccount = async () => {
    const storedAccounts = await AsyncStorage.getItem("sampleAccounts");
    let accounts = storedAccounts ? JSON.parse(storedAccounts) : sampleAccounts;

    const accountIndex = accounts.findIndex(
      (acc) => acc.email === userData.email
    );
    if (accountIndex === -1) return;

    const field = modalType === "name" ? "name" : "password";
    if (accounts[accountIndex][field] !== currentInput) {
      Alert.alert("Error", `Current ${field} is incorrect`);
      return;
    }

    accounts[accountIndex][field] = newInput;
    await AsyncStorage.setItem("sampleAccounts", JSON.stringify(accounts));
    await AsyncStorage.setItem(
      "loggedInUser",
      JSON.stringify(accounts[accountIndex])
    );
    setUserData(accounts[accountIndex]); // Update state to reflect new info

    closeModal();
    Alert.alert(
      "Success",
      `${field === "name" ? "Name" : "Password"} changed successfully`
    );
  };

  const deleteAccount = async () => {
    const storedAccounts = await AsyncStorage.getItem("sampleAccounts");
    let accounts = storedAccounts ? JSON.parse(storedAccounts) : sampleAccounts;
    accounts = accounts.filter((acc) => acc.email !== userData.email);
    await AsyncStorage.setItem("sampleAccounts", JSON.stringify(accounts));

    const storedRooms = await AsyncStorage.getItem("roomsData");
    let updatedRooms = storedRooms ? JSON.parse(storedRooms) : rooms;
    updatedRooms = updatedRooms.map((room) => {
      const updatedRented = Object.fromEntries(
        Object.entries(room.rented).filter(
          ([_, email]) => email !== userData.email
        )
      );
      return { ...room, rented: updatedRented };
    });
    await AsyncStorage.setItem("roomsData", JSON.stringify(updatedRooms));

    await AsyncStorage.removeItem("loggedInUser");
    navigation.replace("Login");
  };

  const logOut = async () => {
    await AsyncStorage.removeItem("loggedInUser");
    navigation.replace("Login");
  };

  const renderModalContent = () => {
    const isChange = modalType === "name" || modalType === "password";
    const isDelete = modalType === "delete";
    const isLogout = modalType === "logout";

    return (
      <View style={styles.modalView}>
        <Text style={styles.modalTitle}>
          {isChange
            ? `Change ${modalType === "name" ? "Name" : "Password"}`
            : isDelete
            ? "Delete Account"
            : "Log Out"}
        </Text>

        {isChange ? (
          <>
            <TextInput
              placeholder={`Current ${
                modalType === "name" ? "Name" : "Password"
              }`}
              style={styles.input}
              value={currentInput}
              onChangeText={setCurrentInput}
              secureTextEntry={modalType === "password"}
            />
            <TextInput
              placeholder={`New ${modalType === "name" ? "Name" : "Password"}`}
              style={styles.input}
              value={newInput}
              onChangeText={setNewInput}
              secureTextEntry={modalType === "password"}
            />
          </>
        ) : (
          <Text style={{ marginBottom: 20, fontSize: 16 }}>
            Are you sure you want to{" "}
            {modalType === "delete" ? "delete your account" : "log out"}?
          </Text>
        )}

        <View style={styles.modalButtonRow}>
          <TouchableOpacity style={styles.cancelButton} onPress={closeModal}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.confirmButton,
              modalType === "delete" || modalType === "logout"
                ? styles.dangerButton
                : styles.successButton,
            ]}
            onPress={
              modalType === "delete"
                ? deleteAccount
                : modalType === "logout"
                ? logOut
                : updateAccount
            }
          >
            <Text style={styles.confirmText}>
              {isChange ? "Change" : "Confirm"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Image source={require("../assets/Logo.jpg")} style={styles.logo} />
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <View style={styles.profileSection}>
        <Image
          source={require("../assets/Profile.png")}
          style={styles.profileImage}
        />
        <Text style={styles.userName}>
          {userData ? userData.name : "Guest"}
        </Text>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => openModal("name")}
        >
          <Text style={styles.itemName}>Change Name</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => openModal("password")}
        >
          <Text style={styles.itemName}>Change Password</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => openModal("delete")}
        >
          <Text style={styles.itemName}>Delete Account</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => openModal("logout")}
        >
          <Text style={styles.itemName}>Log Out</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackground}>{renderModalContent()}</View>
      </Modal>

      <BottomNav user={userData} />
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
    paddingBottom: 100,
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
    marginBottom: 20,
  },
  menuItem: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    marginBottom: 10,
    width: "80%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  itemName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalView: {
    backgroundColor: "white",
    padding: 25,
    borderRadius: 10,
    width: "80%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  cancelButton: {
    backgroundColor: "#ccc",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 5,
  },
  cancelText: {
    color: "#000",
  },
  confirmButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 5,
  },
  confirmText: {
    color: "#fff",
    fontWeight: "bold",
  },
  successButton: {
    backgroundColor: "#28a745",
  },
  dangerButton: {
    backgroundColor: "#dc3545",
  },
});
