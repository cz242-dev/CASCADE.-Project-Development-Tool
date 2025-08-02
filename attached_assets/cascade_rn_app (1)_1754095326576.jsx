import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TextInput, Button, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const levels = [
  '1. User → Problem', '2. Project → Goal', '3. ProjectData → Plan', '4. Structure → Program',
  '5. Module → Package', '6. Unit → Container', '7. Service → Provision', '8. Epic → Collection',
  '9. Story → Subject', '10. Function → Implementation', '11. Task → Resolvent',
  '12. Object → Update', '13. Changes → Result', '14. Issue → Resolution', '15. Bug → Fix'
];

export default function App() {
  const [entries, setEntries] = useState([]);
  const [newEntry, setNewEntry] = useState({ level: '', name: '' });
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Simulate initialize function call
    const initialize = async () => {
      try {
        // Replace this with actual wasm or service init later
        setInitialized(true);
      } catch (e) {
        Alert.alert('Initialization failed', e.message);
      }
    };
    initialize();
  }, []);

  const handleAdd = () => {
    if (!initialized) return Alert.alert('Error', 'You need to initialize before adding');
    if (!newEntry.level || !newEntry.name) return Alert.alert('Validation', 'Please fill out both fields');
    setEntries([...entries, { id: Date.now().toString(), ...newEntry }]);
    setNewEntry({ level: '', name: '' });
  };

  const handleDelete = (id) => {
    setEntries(entries.filter(e => e.id !== id));
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>📘 Cascade Tracker</Text>

      <View style={styles.inputGroup}>
        <TextInput
          placeholder="Level (e.g. 1. User → Problem)"
          value={newEntry.level}
          onChangeText={(text) => setNewEntry({ ...newEntry, level: text })}
          style={styles.input}
        />
        <TextInput
          placeholder="Name"
          value={newEntry.name}
          onChangeText={(text) => setNewEntry({ ...newEntry, name: text })}
          style={styles.input}
        />
        <Button title="Add Entry" onPress={handleAdd} color="#4CAF50" />
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardSubtitle}>{item.level}</Text>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
              <Ionicons name="trash" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9FC', padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  inputGroup: { marginBottom: 24 },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderColor: '#ddd',
    borderWidth: 1,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative'
  },
  cardTitle: { fontSize: 16, fontWeight: 'bold' },
  cardSubtitle: { fontSize: 14, color: '#777', marginTop: 4 },
  deleteBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#e63946',
    padding: 6,
    borderRadius: 20,
  },
});
